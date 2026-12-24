import { useEffect, useMemo, useState } from "react";
import type { CategoryId } from "@/data/adhkar";
import Categories from "@/components/Categories";
import Home from "@/components/Home";
import Reader from "@/components/Reader";
import Settings from "@/components/Settings";
import Tasbeeh from "@/components/Tasbeeh";
import { IconBeads, IconBook, IconGear, IconHome } from "@/components/Ornaments";
import {
  bumpStreak,
  dayKey,
  isCategoryComplete,
  loadProgress,
  loadSettings,
  loadStreak,
  loadTasbeeh,
  saveProgress,
  saveSettings,
  saveStreak,
  type Counts,
  type Settings as SettingsType,
  type Streak,
  type TasbeehState,
} from "@/lib/store";

type Tab = "home" | "categories" | "tasbeeh" | "settings";

const TABS: { id: Tab; label: string; Icon: typeof IconHome }[] = [
  { id: "home", label: "الرئيسية", Icon: IconHome },
  { id: "categories", label: "الأذكار", Icon: IconBook },
  { id: "tasbeeh", label: "المسبحة", Icon: IconBeads },
  { id: "settings", label: "الإعدادات", Icon: IconGear },
];

const THEME_COLOR: Record<string, string> = {
  dark: "#0b1613",
  light: "#f6f4ef",
  sepia: "#f4ecd8",
};

export default function App() {
  const [settings, setSettings] = useState<SettingsType>(() => loadSettings());
  const [progress, setProgress] = useState(() => loadProgress());
  const [streak, setStreak] = useState<Streak>(() => loadStreak());
  const [tasbeeh, setTasbeeh] = useState<TasbeehState>(() => loadTasbeeh());
  const [tab, setTab] = useState<Tab>("home");
  const [reader, setReader] = useState<CategoryId | null>(null);

  const counts: Counts = useMemo(() => progress.counts, [progress.counts]);

  /* تطبيق المظهر وحجم الخط على جذر المستند */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.style.setProperty("--fs", String(settings.fontSize));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLOR[settings.theme] ?? "#0b1613");
  }, [settings.theme, settings.fontSize]);

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveProgress(progress), [progress]);
  useEffect(() => saveStreak(streak), [streak]);

  /* تغيّر اليوم أثناء فتح التطبيق: نبدأ دفتر اليوم الجديد تلقائيًا */
  useEffect(() => {
    const t = window.setInterval(() => {
      if (progress.date !== dayKey()) setProgress(loadProgress());
    }, 30_000);
    return () => window.clearInterval(t);
  }, [progress.date]);

  /* السلسلة اليومية عند إتمام الصباح أو المساء */
  useEffect(() => {
    if (streak.last === dayKey()) return;
    const done =
      isCategoryComplete(progress.counts, "morning") ||
      isCategoryComplete(progress.counts, "evening");
    if (done) setStreak(bumpStreak(streak));
  }, [progress.counts, streak]);

  const handleCount = (id: CategoryId, index: number, value: number) => {
    setProgress((p) => {
      const arr = [...(p.counts[id] ?? [])];
      arr[index] = value;
      return { ...p, date: dayKey(), counts: { ...p.counts, [id]: arr } };
    });
  };

  const handleResetCategory = (id: CategoryId) => {
    setProgress((p) => {
      const len = p.counts[id]?.length ?? 0;
      return { ...p, counts: { ...p.counts, [id]: Array(len).fill(0) } };
    });
  };

  const handleWipe = () => {
    setProgress(loadProgress());
    setStreak({ count: 0, last: "" });
    setTasbeeh(loadTasbeeh());
    setTab("home");
    setReader(null);
  };

  const openReader = (id: CategoryId) => setReader(id);

  if (reader) {
    return (
      <div
        className="geo mx-auto w-full max-w-[430px] sm:border-x"
        style={{ background: "var(--bg)", borderColor: "var(--border)" }}
      >
        <Reader
          categoryId={reader}
          counts={counts}
          settings={settings}
          onCount={handleCount}
          onReset={handleResetCategory}
          onBack={() => setReader(null)}
          onHome={() => {
            setReader(null);
            setTab("home");
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="geo mx-auto flex h-dvh w-full max-w-[430px] flex-col sm:border-x"
      style={{ background: "var(--bg)", borderColor: "var(--border)" }}
    >
      <main
        key={tab}
        className="fade min-h-0 flex-1 overflow-y-auto"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {tab === "home" && <Home counts={counts} streak={streak} onOpen={openReader} />}
        {tab === "categories" && <Categories counts={counts} onOpen={openReader} />}
        {tab === "tasbeeh" && (
          <Tasbeeh state={tasbeeh} settings={settings} onChange={setTasbeeh} />
        )}
        {tab === "settings" && (
          <Settings settings={settings} onChange={setSettings} onWipe={handleWipe} />
        )}
      </main>

      <nav
        className="shrink-0"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom) + 0.4rem)",
          paddingTop: "0.4rem",
          background: "var(--surface)",
          borderTop: "1px solid var(--border)",
          boxShadow: "0 -12px 30px -26px var(--shadow)",
        }}
      >
        <ul className="flex">
          {TABS.map(({ id, label, Icon }) => {
            const on = tab === id;
            return (
              <li key={id} className="flex-1">
                <button
                  onClick={() => setTab(id)}
                  aria-current={on ? "page" : undefined}
                  className="flex w-full flex-col items-center gap-1 rounded-lg py-1.5 transition active:scale-95"
                  style={{ color: on ? "var(--accent)" : "var(--muted)" }}
                >
                  <span
                    className="grid h-7 w-12 place-items-center rounded-full transition"
                    style={{
                      background: on ? "color-mix(in srgb, var(--accent) 16%, transparent)" : "transparent",
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[0.6875rem] font-semibold leading-none">{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}


