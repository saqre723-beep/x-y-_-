import { useEffect, useRef, useState } from "react";
import { formatNum, getCategory, type CategoryId } from "@/data/adhkar";
import { buzz, playClick, playDone } from "@/lib/audio";
import { categoryProgress, type Counts, type Settings } from "@/lib/store";
import {
  CenterDiamond,
  CornerFiligree,
  IconBack,
  IconCard,
  IconCheck,
  IconList,
  IconReset,
  StarDivider,
} from "./Ornaments";

interface Props {
  categoryId: CategoryId;
  counts: Counts;
  settings: Settings;
  onCount: (id: CategoryId, index: number, value: number) => void;
  onReset: (id: CategoryId) => void;
  onBack: () => void;
  onHome: () => void;
}

type View = "card" | "list";

export default function Reader({
  categoryId,
  counts,
  settings,
  onCount,
  onReset,
  onBack,
  onHome,
}: Props) {
  const cat = getCategory(categoryId);
  const arr = counts[categoryId] ?? cat.items.map(() => 0);
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<View>("card");
  const [virtueOpen, setVirtueOpen] = useState(true);
  const [ripple, setRipple] = useState(0);
  const [flash, setFlash] = useState(false);

  const timer = useRef<number | null>(null);
  const flashTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, []);

  const i = Math.min(index, cat.items.length - 1);
  const item = cat.items[i];
  const current = arr[i] ?? 0;
  const remaining = Math.max(0, item.count - current);
  const { done, total } = categoryProgress(counts, categoryId);
  const allDone = total > 0 && done >= total;
  const pct = total > 0 ? (done / total) * 100 : 0;

  const goNext = () => setIndex((v) => Math.min(cat.items.length - 1, v + 1));
  const goPrev = () => setIndex((v) => Math.max(0, v - 1));

  const tap = (targetIndex: number) => {
    const it = cat.items[targetIndex];
    const cur = arr[targetIndex] ?? 0;
    if (cur >= it.count) return;
    const next = cur + 1;
    onCount(categoryId, targetIndex, next);

    const finishedDhikr = next >= it.count;
    buzz(finishedDhikr ? [30, 40, 30] : 16, settings.haptics);
    if (settings.clickSound) {
      if (finishedDhikr) playDone();
      else playClick(720 + (next % 4) * 60);
    }

    if (targetIndex === i) {
      setRipple((r) => r + 1);
      if (finishedDhikr) {
        setFlash(true);
        if (flashTimer.current) window.clearTimeout(flashTimer.current);
        flashTimer.current = window.setTimeout(() => setFlash(false), 420);

        if (settings.autoAdvance && targetIndex < cat.items.length - 1) {
          if (timer.current) window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setIndex((v) => (v === targetIndex ? v + 1 : v)), 350);
        }
      }
    }
  };

  const resetSession = () => {
    onReset(categoryId);
    setIndex(0);
    if (timer.current) window.clearTimeout(timer.current);
  };

  const remainingLabel = remaining > 0 ? formatNum(remaining) : "تم";

  /* ------------------------------ الترويسة ------------------------------ */
  const header = (
    <header
      className="sticky top-0 z-30 shrink-0"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        background: "color-mix(in srgb, var(--bg) 92%, transparent)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-2 px-3 pt-2 pb-2">
        <button
          onClick={onBack}
          aria-label="رجوع"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition active:scale-95"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
        >
          <IconBack className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[1.05rem] font-bold leading-tight" style={{ color: "var(--text)" }}>
            {cat.title}
          </h1>
          <p className="tabular truncate text-[0.6875rem]" style={{ color: "var(--muted)" }}>
            {allDone ? "اكتمل اليوم ✓" : `الذكر ${formatNum(i + 1)} من ${formatNum(cat.items.length)}`}
          </p>
        </div>

        <button
          onClick={resetSession}
          aria-label="إعادة تعيين الجلسة"
          title="إعادة تعيين الجلسة"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition active:scale-95"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--muted)" }}
        >
          <IconReset className="h-5 w-5" />
        </button>
      </div>

      {/* مبدّل العرض — نصّي واضح */}
      <div className="flex items-center gap-2 px-3 pb-2">
        <div
          className="flex flex-1 rounded-full p-0.5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          role="group"
          aria-label="طريقة العرض"
        >
          {([
            { v: "card" as View, label: "بطاقة واحدة" },
            { v: "list" as View, label: "قائمة كاملة" },
          ]).map(({ v, label }) => {
            const active = view === v;
            return (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={active}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-[0.8125rem] font-semibold transition"
                style={{
                  background: active ? "color-mix(in srgb, var(--accent) 22%, transparent)" : "transparent",
                  color: active ? "var(--accent)" : "var(--muted)",
                }}
              >
                {v === "card" ? <IconCard className="h-4 w-4" /> : <IconList className="h-4 w-4" />}
                {label}
              </button>
            );
          })}
        </div>
        <span
          className="tabular shrink-0 rounded-full px-2.5 py-1 text-[0.75rem] font-bold"
          style={{
            background: "color-mix(in srgb, var(--primary) 18%, transparent)",
            color: "var(--primary)",
          }}
        >
          {formatNum(done)}/{formatNum(total)}
        </span>
      </div>

      <div className="h-[3px] w-full" style={{ background: "var(--border)" }}>
        <div
          className="bar-fill h-full"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, var(--primary), var(--accent))",
          }}
        />
      </div>
    </header>
  );

  /* ------------------------------ بطاقة الإتمام ------------------------------ */
  if (allDone && view === "card") {
    return (
      <div className="flex h-dvh flex-col" style={{ background: "var(--bg)" }}>
        {header}
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="rise leaf w-full max-w-sm px-6 py-10">
            <CornerFiligree
              className="absolute left-2 top-2 h-8 w-8 opacity-70"
              style={{ color: "var(--accent)" }}
            />
            <CornerFiligree
              className="absolute bottom-2 right-2 h-8 w-8 rotate-180 opacity-70"
              style={{ color: "var(--accent)" }}
            />
            <StarDivider className="mx-auto mb-4 h-7 w-32" style={{ color: "var(--accent)" }} />
            <span
              className="mx-auto grid h-16 w-16 place-items-center rounded-full"
              style={{
                background: "color-mix(in srgb, var(--primary) 22%, transparent)",
                color: "var(--primary)",
              }}
            >
              <IconCheck className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-[1.5rem] font-bold" style={{ color: "var(--text)" }}>
              تقبّل الله طاعتك
            </h2>
            <p className="mt-1 text-[0.9375rem] leading-loose" style={{ color: "var(--muted)" }}>
              أتممت {formatNum(cat.items.length)} ذكرًا من {cat.title} اليوم.
            </p>
            <div className="rule my-5" />
            <p className="tabular text-[0.8125rem]" style={{ color: "var(--accent)" }}>
              {formatNum(done)} / {formatNum(total)} تكرارًا
            </p>
          </div>

          <div className="mt-6 flex w-full max-w-sm flex-col gap-3">
            <button
              onClick={onHome}
              className="rounded-full py-3.5 text-[1rem] font-bold transition active:scale-[0.98]"
              style={{ background: "var(--primary)", color: "var(--on-primary)" }}
            >
              العودة إلى الرئيسية
            </button>
            <button
              onClick={resetSession}
              className="rounded-full py-3.5 text-[1rem] font-bold transition active:scale-[0.98]"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
            >
              إعادة القراءة من البداية
            </button>
          </div>
        </div>
        <div style={{ paddingBottom: "env(safe-area-inset-bottom)" }} />
      </div>
    );
  }

  /* ------------------------------ وضع القائمة ------------------------------ */
  if (view === "list") {
    return (
      <div className="flex h-dvh flex-col" style={{ background: "var(--bg)" }}>
        {header}
        <div className="flex-1 overflow-y-auto px-4 pb-8 pt-4">
          <div className="space-y-3">
            {cat.items.map((it, idx) => {
              const c = arr[idx] ?? 0;
              const rem = Math.max(0, it.count - c);
              const full = rem === 0;
              return (
                <article
                  key={it.id}
                  className="leaf fade p-4"
                  style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="microlabel">الذكر {formatNum(idx + 1)}</span>
                    <span className="tabular text-[0.75rem]" style={{ color: "var(--muted)" }}>
                      {formatNum(c)} / {formatNum(it.count)}
                    </span>
                  </div>
                  <div className="rule mb-3 opacity-60" />
                  <p
                    className="mb-3"
                    style={{
                      color: "var(--text)",
                      lineHeight: 2,
                      fontSize: "1.05rem",
                      textAlign: it.text.length > 160 ? "justify" : "right",
                    }}
                  >
                    {it.text}
                  </p>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      onClick={() => tap(idx)}
                      disabled={full}
                      className="min-w-[5.5rem] rounded-full px-5 py-2.5 text-[0.9375rem] font-bold transition active:scale-95 disabled:opacity-70"
                      style={{
                        background: full
                          ? "color-mix(in srgb, var(--primary) 20%, transparent)"
                          : "color-mix(in srgb, var(--accent) 18%, transparent)",
                        color: full ? "var(--primary)" : "var(--accent)",
                        border: `1px solid ${full ? "var(--primary)" : "color-mix(in srgb, var(--accent) 55%, transparent)"}`,
                      }}
                    >
                      {full ? "تم ✓" : `عدّ ${formatNum(rem)}`}
                    </button>

                    {settings.showVirtue && (it.virtue || it.source) && (
                      <span className="flex-1 text-left text-[0.75rem] leading-relaxed" style={{ color: "var(--muted)" }}>
                        {it.source}
                      </span>
                    )}
                  </div>

                  {settings.showVirtue && it.virtue && (
                    <p
                      className="mt-3 rounded px-3 py-2 text-[0.8125rem] leading-loose"
                      style={{
                        background: "color-mix(in srgb, var(--accent) 8%, transparent)",
                        color: "var(--muted)",
                        borderInlineStart: "2px solid color-mix(in srgb, var(--accent) 55%, transparent)",
                      }}
                    >
                      {it.virtue}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
        <div
          className="shrink-0 px-4 py-3"
          style={{
            paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)",
            borderTop: "1px solid var(--border)",
            background: "var(--surface)",
          }}
        >
          <button
            onClick={resetSession}
            className="w-full rounded-full py-3 text-[0.9375rem] font-bold"
            style={{ border: "1px solid var(--border)", color: "var(--text)" }}
          >
            إعادة تعيين الجلسة
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------ وضع البطاقة ------------------------------ */
  return (
    <div className="flex h-dvh flex-col" style={{ background: "var(--bg)" }}>
      {header}

      <div className="flex-1 overflow-y-auto px-4 pb-4 pt-5">
        <div key={i} className="slide-rtl">
          <div className="mb-3 flex items-center justify-between">
            <span className="microlabel">
              {formatNum(i + 1)} / {formatNum(cat.items.length)}
            </span>
            <span
              className="tabular rounded-full px-3 py-1 text-[0.75rem] font-bold"
              style={{
                background: "color-mix(in srgb, var(--accent) 15%, transparent)",
                color: "var(--accent)",
              }}
            >
              التكرار {formatNum(item.count)}
            </span>
          </div>

          {/* ورقة المصحف — الإطار المزدوج */}
          <div className="relative">
            <div
              role="button"
              tabIndex={0}
              aria-label="اضغط لعدّ الذكر"
              onClick={() => tap(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  tap(i);
                }
              }}
              className={`leaf cursor-pointer select-none px-5 pb-20 pt-7 text-center transition-transform active:scale-[0.995] ${
                flash ? "flash" : ""
              }`}
            >
              <CornerFiligree
                className="pointer-events-none absolute left-2 top-2 h-8 w-8 opacity-70"
                style={{ color: "var(--accent)" }}
              />
              <CornerFiligree
                className="pointer-events-none absolute right-2 top-2 h-8 w-8 -scale-x-100 opacity-70"
                style={{ color: "var(--accent)" }}
              />

              <CenterDiamond className="mx-auto mb-5 h-3.5 w-28" style={{ color: "var(--accent)" }} />

              <p
                className="dhikr-text"
                style={{
                  color: "var(--text)",
                  textAlign: item.text.length > 160 ? "justify" : "center",
                }}
              >
                {item.text}
              </p>

              {settings.showVirtue && (item.virtue || item.source) && (
                <div className="mt-6">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setVirtueOpen((v) => !v);
                    }}
                    className="microlabel rounded-full px-3 py-1.5"
                    style={{
                      border: "1px solid color-mix(in srgb, var(--accent) 45%, transparent)",
                      background: "color-mix(in srgb, var(--accent) 8%, transparent)",
                    }}
                  >
                    {virtueOpen ? "إخفاء الفضل ▲" : "الفضل والمصدر ▼"}
                  </button>
                  {virtueOpen && (
                    <div className="fade mx-auto mt-3 max-w-[34ch]">
                      {item.virtue && (
                        <p
                          className="text-[0.875rem] leading-loose"
                          style={{ color: "var(--muted)" }}
                        >
                          {item.virtue}
                        </p>
                      )}
                      {item.source && (
                        <p className="mt-1.5 text-[0.75rem]" style={{ color: "var(--accent)" }}>
                          — {item.source}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* زر العدّاد الضخم — يعبر حدّ الإطار السفلي */}
            <div className="pointer-events-none absolute bottom-0 left-1/2 h-0 w-0">
              <div className="pointer-events-auto absolute -translate-x-1/2 translate-y-1/2">
                <div className="relative">
                  {ripple > 0 && <span key={ripple} className="ripple" />}
                  <button
                    onClick={() => tap(i)}
                    aria-label={remaining > 0 ? `متبقٍ ${remaining}` : "تم الذكر"}
                    className="pulse-soft relative grid h-[7.25rem] w-[7.25rem] place-items-center rounded-full transition active:scale-95"
                    style={{
                      background:
                        "radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, var(--accent) 92%, white), color-mix(in srgb, var(--accent) 72%, black))",
                      border: "3px solid color-mix(in srgb, var(--accent) 60%, var(--surface))",
                      boxShadow: "0 14px 34px -16px rgba(0,0,0,.7), inset 0 2px 0 rgba(255,255,255,.35)",
                      color: "#20180a",
                    }}
                  >
                    <span className="flex flex-col items-center leading-none">
                      <span
                        className="tabular font-bold"
                        style={{ fontSize: remaining > 0 ? "2.6rem" : "1.75rem" }}
                      >
                        {remainingLabel}
                      </span>
                      <span className="mt-1 text-[0.6875rem] font-semibold opacity-80">
                        {remaining > 0 ? "من " + formatNum(item.count) : "الذكر"}
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-16 text-center text-[0.75rem]" style={{ color: "var(--muted)" }}>
            اضغط على الورقة أو على الزر لعدّ الذكر
          </p>
        </div>
      </div>

      {/* شريط التنقل السفلي */}
      <nav
        className="shrink-0 px-4 pt-3"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)",
          borderTop: "1px solid var(--border)",
          background: "var(--surface)",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={goPrev}
            disabled={i === 0}
            className="flex items-center gap-2 rounded-full px-4 py-3 text-[0.9375rem] font-semibold transition active:scale-95 disabled:opacity-35"
            style={{ border: "1px solid var(--border)", color: "var(--text)" }}
          >
            <IconBack className="h-4.5 w-4.5" />
            السابق
          </button>

          <div className="flex-1 text-center">
            <div className="mx-auto h-[4px] w-full max-w-[140px] overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
              <div
                className="bar-fill h-full rounded-full"
                style={{ width: `${pct}%`, background: "var(--accent)" }}
              />
            </div>
            <span className="tabular mt-1.5 block text-[0.6875rem]" style={{ color: "var(--muted)" }}>
              {formatNum(done)} / {formatNum(total)}
            </span>
          </div>

          <button
            onClick={goNext}
            disabled={i >= cat.items.length - 1}
            className="flex items-center gap-2 rounded-full px-4 py-3 text-[0.9375rem] font-semibold transition active:scale-95 disabled:opacity-35"
            style={{ border: "1px solid var(--border)", color: "var(--text)" }}
          >
            التالي
            <IconBack className="h-4.5 w-4.5 -scale-x-100" />
          </button>
        </div>
      </nav>
    </div>
  );
}
