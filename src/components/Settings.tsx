import { useState } from "react";
import {
  DEFAULT_SETTINGS,
  THEME_LABELS,
  wipeEverything,
  type Settings as SettingsType,
  type ThemeId,
} from "@/lib/store";
import { CenterDiamond, IconReset, StarDivider } from "./Ornaments";

interface Props {
  settings: SettingsType;
  onChange: (s: SettingsType) => void;
  onWipe: () => void;
}

const THEMES: { id: ThemeId; bg: string; surface: string; accent: string; text: string }[] = [
  { id: "dark", bg: "#0b1613", surface: "#132620", accent: "#d4af57", text: "#e8f1ed" },
  { id: "light", bg: "#f6f4ef", surface: "#ffffff", accent: "#1d5c46", text: "#1c2622" },
  { id: "sepia", bg: "#f4ecd8", surface: "#fbf6ea", accent: "#7a5528", text: "#34281b" },
];

const TOGGLES: { key: keyof SettingsType; label: string; hint: string }[] = [
  { key: "autoAdvance", label: "الانتقال التلقائي للذكر التالي", hint: "بعد إتمام العدّ ينتقل تلقائيًا بعد لحظة" },
  { key: "showVirtue", label: "إظهار الفضل والمصدر", hint: "يعرض فضل الذكر ومرجعه من حصن المسلم" },
  { key: "haptics", label: "الاهتزاز عند التسبيح", hint: "نبضة خفيفة مع كل ضغطة، ونبضة أقوى عند الإتمام" },
  { key: "clickSound", label: "صوت نقرة خفيف", hint: "نغمة مُركّبة داخل التطبيق — بلا ملفات صوتية" },
];

function Toggle({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className="relative h-[1.9rem] w-[3.35rem] shrink-0 rounded-full transition"
      style={{
          background: on ? "var(--primary)" : "var(--border)",
          border: "1px solid " + (on ? "var(--primary)" : "var(--border)"),
        }}
      >
        <span
          className="absolute top-1/2 h-[1.4rem] w-[1.4rem] -translate-y-1/2 rounded-full transition-all"
          style={{
            background: on ? "var(--on-primary)" : "var(--surface)",
            right: on ? "calc(100% - 1.55rem)" : "0.15rem",
          boxShadow: "0 1px 4px rgba(0,0,0,.3)",
        }}
      />
    </button>
  );
}

export default function Settings({ settings, onChange, onWipe }: Props) {
  const [confirmWipe, setConfirmWipe] = useState(false);

  const set = <K extends keyof SettingsType>(key: K, value: SettingsType[K]) =>
    onChange({ ...settings, [key]: value });

  const wipe = () => {
    if (!confirmWipe) {
      setConfirmWipe(true);
      window.setTimeout(() => setConfirmWipe(false), 4000);
      return;
    }
    wipeEverything();
    onWipe();
    setConfirmWipe(false);
  };

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="rise mb-4">
        <h1 className="text-[1.35rem] font-bold leading-tight" style={{ color: "var(--text)" }}>
          الإعدادات
        </h1>
        <p className="text-[0.8125rem]" style={{ color: "var(--muted)" }}>
          يُحفظ كل شيء على جهازك — لا حساب ولا إنترنت
        </p>
        <CenterDiamond className="mt-3 h-3.5 w-28" style={{ color: "var(--accent)" }} />
      </header>

      {/* المظهر */}
      <section className="rise" style={{ animationDelay: "60ms" }}>
        <p className="microlabel mb-2">المظهر</p>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => {
            const on = settings.theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => set("theme", t.id)}
                aria-pressed={on}
                className="rounded-lg p-2.5 text-right transition active:scale-95"
                style={{
                  background: t.bg,
                  border: `2px solid ${on ? "var(--accent)" : "var(--border)"}`,
                }}
              >
                <span
                  className="mb-2 block h-8 rounded"
                  style={{ background: t.surface, border: `1px solid ${t.accent}` }}
                />
                <span
                  className="block text-[0.75rem] font-bold leading-tight"
                  style={{ color: t.text }}
                >
                  {THEME_LABELS[t.id]}
                </span>
                <span
                  className="mt-1 block h-1.5 w-full rounded-full"
                  style={{ background: t.accent }}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* حجم الخط */}
      <section className="rise mt-5" style={{ animationDelay: "100ms" }}>
        <div className="mb-2 flex items-baseline justify-between">
          <p className="microlabel">حجم الخط</p>
          <span className="tabular text-[0.8125rem] font-bold" style={{ color: "var(--accent)" }}>
            {Math.round(settings.fontSize * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0.9}
          max={1.3}
          step={0.05}
          value={settings.fontSize}
          onChange={(e) => set("fontSize", Number(e.target.value))}
          className="slider"
          aria-label="حجم الخط"
        />
        <div
          className="leaf mt-3 px-4 py-3 text-center"
          style={{ background: "var(--surface-2)" }}
        >
          <p className="microlabel mb-1">معاينة</p>
          <p style={{ lineHeight: 2.1, color: "var(--text)" }}>
            إِنَّ مَعَ الْعُسْرِ يُسْرًا
          </p>
        </div>
      </section>

      {/* الخيارات */}
      <section className="rise mt-5" style={{ animationDelay: "140ms" }}>
        <p className="microlabel mb-2">الخيارات</p>
        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {TOGGLES.map((t) => (
            <div
              key={t.key}
              className="flex items-center gap-3 py-3.5"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="min-w-0 flex-1">
                <p className="text-[0.9375rem] font-semibold" style={{ color: "var(--text)" }}>
                  {t.label}
                </p>
                <p className="text-[0.75rem] leading-relaxed" style={{ color: "var(--muted)" }}>
                  {t.hint}
                </p>
              </div>
              <Toggle
                on={Boolean(settings[t.key])}
                label={t.label}
                onToggle={() => set(t.key, !settings[t.key])}
              />
            </div>
          ))}
        </div>
      </section>

      {/* إعادة الضبط */}
      <section className="rise mt-6" style={{ animationDelay: "180ms" }}>
        <p className="microlabel mb-2">البيانات المحفوظة</p>
        <button
          onClick={wipe}
          className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[0.9375rem] font-bold transition active:scale-[0.98]"
          style={{
            background: confirmWipe ? "color-mix(in srgb, #c0453a 22%, transparent)" : "var(--surface)",
            border: `1px solid ${confirmWipe ? "#c0453a" : "var(--border)"}`,
            color: confirmWipe ? "#e07a6f" : "var(--text)",
          }}
        >
          <IconReset className="h-4.5 w-4.5" />
          {confirmWipe ? "اضغط مرة أخرى للتأكيد — لا يمكن التراجع" : "مسح كل التقدّم والعبارات المخصّصة"}
        </button>

        <div className="mt-3 flex gap-2">
          <button
            onClick={() => onChange({ ...DEFAULT_SETTINGS, theme: settings.theme })}
            className="w-full rounded-full py-3 text-[0.875rem] font-semibold transition active:scale-95"
            style={{ border: "1px solid var(--border)", color: "var(--text)" }}
          >
            استعادة الإعدادات الافتراضية
          </button>
        </div>
      </section>

      <StarDivider className="mx-auto mt-6 h-6 w-32" style={{ color: "var(--accent)" }} />
      <p className="mt-2 text-center text-[0.75rem] leading-loose" style={{ color: "var(--muted)" }}>
        أذكار المسلم · إصدار 1.0
        <br />
        النصوص من حصن المسلم · يعمل بالكامل دون اتصال
      </p>
    </div>
  );
}
