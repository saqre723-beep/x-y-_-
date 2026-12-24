import { useRef, useState } from "react";
import { formatNum } from "@/data/adhkar";
import { buzz, playClick, playDone } from "@/lib/audio";
import {
  saveTasbeeh,
  type Phrase,
  type Settings,
  type TasbeehState,
} from "@/lib/store";
import { CenterDiamond, IconPlus, IconReset, IconTrash, ProgressRing, StarDivider } from "./Ornaments";

interface Props {
  state: TasbeehState;
  settings: Settings;
  onChange: (next: TasbeehState) => void;
}

const TARGETS: { label: string; value: number }[] = [
  { label: "33", value: 33 },
  { label: "99", value: 99 },
  { label: "100", value: 100 },
  { label: "∞", value: 0 },
];

export default function Tasbeeh({ state, settings, onChange }: Props) {
  const [draft, setDraft] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const confirmTimer = useRef<number | null>(null);

  const active = state.phrases.find((p) => p.id === state.activeId) ?? state.phrases[0];
  const target = state.target;
  const isInf = target <= 0;
  const progress = isInf ? (active.count % 100) / 100 : Math.min(1, active.count / target);
  const reached = !isInf && active.count >= target;

  const commit = (next: TasbeehState) => {
    onChange(next);
    saveTasbeeh(next);
  };

  const bump = () => {
    const phrases = state.phrases.map((p) => {
      if (p.id !== active.id) return p;
      const startNew = !isInf && p.count >= target;
      const count = startNew ? 1 : p.count + 1;
      return { ...p, count, lifetime: p.lifetime + 1 };
    });
    commit({ ...state, phrases });

    const nowCount = (() => {
      const p = phrases.find((x) => x.id === active.id)!;
      return p.count;
    })();
    const doneRound = !isInf && nowCount >= target;
    buzz(doneRound ? [30, 40, 30] : 16, settings.haptics);
    if (settings.clickSound) {
      if (doneRound) playDone();
      else playClick(700 + (nowCount % 5) * 55);
    }
  };

  const selectPhrase = (id: string) => commit({ ...state, activeId: id });

  const removePhrase = (id: string) => {
    const phrases = state.phrases.filter((p) => p.id !== id);
    if (phrases.length === 0) return;
    const activeId = id === state.activeId ? phrases[0].id : state.activeId;
    commit({ ...state, phrases, activeId });
  };

  const addPhrase = () => {
    const label = draft.trim();
    if (!label) return;
    const p: Phrase = {
      id: `c-${Date.now().toString(36)}`,
      label,
      count: 0,
      lifetime: 0,
    };
    commit({ ...state, phrases: [...state.phrases, p], activeId: p.id });
    setDraft("");
  };

  const resetCount = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (confirmTimer.current) window.clearTimeout(confirmTimer.current);
      confirmTimer.current = window.setTimeout(() => setConfirmReset(false), 3200);
      return;
    }
    commit({
      ...state,
      phrases: state.phrases.map((p) => (p.id === active.id ? { ...p, count: 0 } : p)),
    });
    setConfirmReset(false);
    buzz(24, settings.haptics);
  };

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="rise mb-4 text-center">
        <span className="microlabel">العدّاد اليومي</span>
        <h1 className="mt-1 text-[1.35rem] font-bold" style={{ color: "var(--text)" }}>
          المسبحة
        </h1>
        <CenterDiamond className="mx-auto mt-3 h-3.5 w-28" style={{ color: "var(--accent)" }} />
      </header>

      {/* الزر الدائري مع حلقة التقدم */}
      <div className="rise relative mx-auto mt-2 h-[15rem] w-[15rem]">
        <ProgressRing
          progress={progress}
          className="absolute inset-0 h-full w-full"
          stroke={9}
          style={{ color: "var(--accent)" }}
        />
        <button
          onClick={bump}
          aria-label={`تسبيح ${active.label}`}
          className="absolute inset-[1.35rem] grid place-items-center rounded-full transition active:scale-95"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            boxShadow: "0 18px 40px -26px var(--shadow)",
            color: "var(--text)",
          }}
        >
          <span className="flex flex-col items-center px-6 text-center">
            <span className="microlabel mb-2">اضغط للتسبيح</span>
            <span
              className="tabular font-bold leading-none"
              style={{ fontSize: "3.4rem", color: "var(--accent)" }}
            >
              {formatNum(active.count)}
            </span>
            <span className="mt-2 text-[0.75rem]" style={{ color: "var(--muted)" }}>
              {isInf ? "بلا هدف" : `الهدف ${formatNum(target)}`}
            </span>
            {reached && (
              <span
                className="mt-1 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold"
                style={{
                  background: "color-mix(in srgb, var(--primary) 25%, transparent)",
                  color: "var(--primary)",
                }}
              >
                تمّ ✓ — اضغط للمتابعة
              </span>
            )}
          </span>
        </button>
      </div>

      <p className="rise mt-4 text-center text-[0.8125rem]" style={{ color: "var(--muted)" }}>
        {active.label} — المجموع التراكمي{" "}
        <span className="tabular font-bold" style={{ color: "var(--accent)" }}>
          {formatNum(active.lifetime)}
        </span>
      </p>

      {/* اختيار الهدف */}
      <div className="rise mt-5" style={{ animationDelay: "60ms" }}>
        <p className="microlabel mb-2">الهدف</p>
        <div className="flex gap-2">
          {TARGETS.map((t) => {
            const on = state.target === t.value;
            return (
              <button
                key={t.label}
                onClick={() => commit({ ...state, target: t.value })}
                className="tabular flex-1 rounded-full py-2.5 text-[0.9375rem] font-bold transition active:scale-95"
                style={{
                  background: on ? "var(--accent)" : "var(--surface)",
                  color: on ? "#20180a" : "var(--text)",
                  border: `1px solid ${on ? "var(--accent)" : "var(--border)"}`,
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* العبارات */}
      <div className="rise mt-5" style={{ animationDelay: "120ms" }}>
        <p className="microlabel mb-2">العبارات</p>
        <div className="flex flex-wrap gap-2">
          {state.phrases.map((p) => {
            const on = p.id === state.activeId;
            const custom = p.id.startsWith("c-");
            return (
              <span key={p.id} className="relative">
                <button
                  onClick={() => selectPhrase(p.id)}
                  className="rounded-full py-2 pl-9 pr-4 text-[0.875rem] font-semibold transition active:scale-95"
                  style={{
                    background: on ? "color-mix(in srgb, var(--primary) 20%, transparent)" : "var(--surface)",
                    color: on ? "var(--primary)" : "var(--text)",
                    border: `1px solid ${on ? "var(--primary)" : "var(--border)"}`,
                  }}
                >
                  {p.label}
                </button>
                {custom && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removePhrase(p.id);
                    }}
                    aria-label={`حذف ${p.label}`}
                    className="absolute left-1.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full"
                    style={{ color: "var(--muted)" }}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* إضافة عبارة */}
      <div className="rise mt-3 flex gap-2" style={{ animationDelay: "160ms" }}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addPhrase();
          }}
          maxLength={48}
          placeholder="أضف عبارة خاصة بك…"
          className="min-w-0 flex-1 rounded-full px-4 py-3 text-[0.9375rem] outline-none"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
        />
        <button
          onClick={addPhrase}
          disabled={!draft.trim()}
          aria-label="إضافة العبارة"
          className="grid h-[3.1rem] w-[3.1rem] shrink-0 place-items-center rounded-full transition active:scale-95 disabled:opacity-40"
          style={{ background: "var(--accent)", color: "#20180a" }}
        >
          <IconPlus className="h-5 w-5" />
        </button>
      </div>

      {/* التصفير */}
      <button
        onClick={resetCount}
        className="rise mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[0.9375rem] font-bold transition active:scale-[0.98]"
        style={{
          animationDelay: "200ms",
          background: confirmReset ? "color-mix(in srgb, #c0453a 22%, transparent)" : "var(--surface)",
          border: `1px solid ${confirmReset ? "#c0453a" : "var(--border)"}`,
          color: confirmReset ? "#e07a6f" : "var(--text)",
        }}
      >
        <IconReset className="h-4.5 w-4.5" />
        {confirmReset ? "اضغط مرة أخرى لتصفير العدّاد" : "تصفير العدّاد الحالي"}
      </button>

      <StarDivider className="mx-auto mt-6 h-6 w-32" style={{ color: "var(--accent)" }} />
      <p className="mt-2 text-center text-[0.75rem] leading-loose" style={{ color: "var(--muted)" }}>
        يُحفظ العدد الحالي والمجموع التراكمي لكل عبارة على جهازك.
      </p>
    </div>
  );
}
