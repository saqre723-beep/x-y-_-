import type { CategoryId } from "@/data/adhkar";
import { CATEGORIES } from "@/data/adhkar";

/* ============================================================
   طبقة التخزين المحلي — كل شيء يعمل دون اتصال
   ============================================================ */

export type ThemeId = "dark" | "light" | "sepia";

export interface Settings {
  theme: ThemeId;
  fontSize: number; // 0.9 … 1.3
  autoAdvance: boolean;
  showVirtue: boolean;
  haptics: boolean;
  clickSound: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  fontSize: 1,
  autoAdvance: true,
  showVirtue: true,
  haptics: true,
  clickSound: false,
};

export const THEME_LABELS: Record<ThemeId, string> = {
  dark: "ليلي هادئ",
  light: "فاتح نقي",
  sepia: "ورقي دافئ",
};

const K = {
  settings: "athkar.settings.v1",
  progress: "athkar.progress.v1",
  streak: "athkar.streak.v1",
  tasbeeh: "athkar.tasbeeh.v1",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as T) };
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين ممتلئ أو محظور — نتجاهل بأمان */
  }
}

/* ---------------- التاريخ ---------------- */

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

export function arabicGregorian(d: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }
}

/* ---------------- الإعدادات ---------------- */

export function loadSettings(): Settings {
  const s = read<Settings>(K.settings, DEFAULT_SETTINGS);
  return {
    ...s,
    fontSize: Math.min(1.3, Math.max(0.9, Number(s.fontSize) || 1)),
  };
}
export const saveSettings = (s: Settings) => write(K.settings, s);

/* ---------------- تقدم الأذكار ---------------- */

export type Counts = Record<CategoryId, number[]>;

export interface DayProgress {
  date: string;
  counts: Counts;
}

function emptyCounts(): Counts {
  const out = {} as Counts;
  for (const c of CATEGORIES) out[c.id] = c.items.map(() => 0);
  return out;
}

export function loadProgress(): DayProgress {
  const fallback: DayProgress = { date: dayKey(), counts: emptyCounts() };
  let stored: DayProgress;
  try {
    const raw = localStorage.getItem(K.progress);
    stored = raw ? (JSON.parse(raw) as DayProgress) : fallback;
  } catch {
    stored = fallback;
  }
  if (stored.date !== dayKey()) return fallback;
  // مطابقة أطوال المصفوفات مع البيانات الحالية
  const counts = emptyCounts();
  for (const c of CATEGORIES) {
    const arr = stored.counts?.[c.id];
    if (Array.isArray(arr)) {
      for (let i = 0; i < c.items.length; i++) {
        const v = Number(arr[i]);
        counts[c.id][i] = Number.isFinite(v) ? Math.min(Math.max(v, 0), c.items[i].count) : 0;
      }
    }
  }
  return { date: dayKey(), counts };
}

export const saveProgress = (p: DayProgress) => write(K.progress, p);
export const resetProgress = () => saveProgress({ date: dayKey(), counts: emptyCounts() });

export function categoryProgress(counts: Counts, id: CategoryId): { done: number; total: number } {
  const cat = CATEGORIES.find((c) => c.id === id)!;
  const arr = counts[id] ?? [];
  let done = 0;
  let total = 0;
  cat.items.forEach((it, i) => {
    total += it.count;
    done += Math.min(arr[i] ?? 0, it.count);
  });
  return { done, total };
}

export function isCategoryComplete(counts: Counts, id: CategoryId): boolean {
  const { done, total } = categoryProgress(counts, id);
  return total > 0 && done >= total;
}

/* ---------------- السلسلة اليومية ---------------- */

export interface Streak {
  count: number;
  last: string; // آخر يوم أُنجزت فيه الصباح أو المساء
}

export const loadStreak = (): Streak => read<Streak>(K.streak, { count: 0, last: "" });
export const saveStreak = (s: Streak) => write(K.streak, s);

/** يُستدعى عند اكتمال أذكار الصباح أو المساء */
export function bumpStreak(prev: Streak): Streak {
  const t = dayKey();
  if (prev.last === t) return prev;
  const count = prev.last === yesterdayKey() ? prev.count + 1 : 1;
  const next = { count, last: t };
  saveStreak(next);
  return next;
}

/* ---------------- المسبحة ---------------- */

export interface Phrase {
  id: string;
  label: string;
  count: number; // العدد الحالي نحو الهدف
  lifetime: number; // المجموع التراكمي عبر الأيام
}

export interface TasbeehState {
  activeId: string;
  target: number; // 0 يعني ∞
  phrases: Phrase[];
}

const DEFAULT_PHRASES: Phrase[] = [
  { id: "p-subhan", label: "سُبْحَانَ اللَّهِ", count: 0, lifetime: 0 },
  { id: "p-hamd", label: "الْحَمْدُ لِلَّهِ", count: 0, lifetime: 0 },
  { id: "p-akbar", label: "اللَّهُ أَكْبَرُ", count: 0, lifetime: 0 },
  { id: "p-tawhid", label: "لَا إِلَهَ إِلَّا اللَّهُ", count: 0, lifetime: 0 },
  { id: "p-istighfar", label: "أَسْتَغْفِرُ اللَّهَ", count: 0, lifetime: 0 },
  { id: "p-lahawla", label: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", count: 0, lifetime: 0 },
  { id: "p-salawat", label: "الصَّلَاةُ عَلَى النَّبِيِّ", count: 0, lifetime: 0 },
];

export const DEFAULT_TASBEEH: TasbeehState = {
  activeId: "p-subhan",
  target: 33,
  phrases: DEFAULT_PHRASES,
};

export function loadTasbeeh(): TasbeehState {
  const s = read<TasbeehState>(K.tasbeeh, DEFAULT_TASBEEH);
  if (!Array.isArray(s.phrases) || s.phrases.length === 0) return DEFAULT_TASBEEH;
  const active = s.phrases.some((p) => p.id === s.activeId) ? s.activeId : s.phrases[0].id;
  return { activeId: active, target: Number(s.target) || 0, phrases: s.phrases };
}

export const saveTasbeeh = (s: TasbeehState) => write(K.tasbeeh, s);

export function wipeEverything(): void {
  try {
    Object.values(K).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* تجاهل */
  }
}
