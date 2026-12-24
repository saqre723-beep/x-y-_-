import { CATEGORIES, categoryTotal, formatNum, getCategory, type CategoryId } from "@/data/adhkar";
import {
  categoryProgress,
  isCategoryComplete,
  type Counts,
  type Streak,
} from "@/lib/store";
import {
  CenterDiamond,
  CornerFiligree,
  IconBeads,
  IconFlame,
  IconMoon,
  IconSun,
  StarDivider,
} from "./Ornaments";

interface Props {
  counts: Counts;
  streak: Streak;
  onOpen: (id: CategoryId) => void;
}

function greeting(): { text: string; night: boolean } {
  const h = new Date().getHours();
  if (h >= 4 && h < 12) return { text: "صباح الخير", night: false };
  if (h >= 12 && h < 18) return { text: "طاب يومك", night: false };
  return { text: "مساء الخير", night: true };
}

function ProgressLine({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? (done / total) * 100 : 0;
  const full = total > 0 && done >= total;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-1">
        <span className="microlabel">التقدّم</span>
        <span
          className="tabular shrink-0 text-[0.8125rem] font-semibold"
          style={{ color: full ? "var(--primary)" : "var(--text)" }}
        >
          {full ? "مكتمل ✓" : `${formatNum(done)} / ${formatNum(total)}`}
        </span>
      </div>
      <div
        className="h-[5px] w-full overflow-hidden rounded-full"
        style={{ background: "color-mix(in srgb, var(--border) 80%, transparent)" }}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="bar-fill h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: full
              ? "var(--primary)"
              : "linear-gradient(90deg, var(--primary), color-mix(in srgb, var(--accent) 70%, var(--primary)))",
          }}
        />
      </div>
    </div>
  );
}

export default function Home({ counts, streak, onOpen }: Props) {
  const g = greeting();
  const now = new Date();
  const primary: CategoryId[] = ["morning", "evening"];
  const compact: CategoryId[] = ["sleep", "afterPrayer"];

  return (
    <div className="px-4 pb-6 pt-4">
      {/* ترويسة التحية */}
      <header className="rise mb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2" style={{ color: "var(--accent)" }}>
              {g.night ? <IconMoon className="h-5 w-5" /> : <IconSun className="h-5 w-5" />}
              <h1 className="text-[1.45rem] font-bold leading-tight" style={{ color: "var(--text)" }}>
                {g.text}
              </h1>
            </div>
            <p className="mt-1 truncate text-[0.875rem]" style={{ color: "var(--muted)" }}>
              {formatNum(now.getDate())} · {now.toLocaleDateString("ar-u-ca-gregory-nu-latn", { weekday: "long" })}
            </p>
            <p className="text-[0.8125rem]" style={{ color: "var(--muted)" }}>
              {new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }).format(now)}
            </p>
          </div>

          <div
            className="flex shrink-0 flex-col items-center rounded-lg px-3 py-2"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent)",
            }}
          >
            <IconFlame className="h-5 w-5" style={{ color: "var(--accent)" }} />
            <span className="tabular mt-0.5 text-[1.25rem] font-bold leading-none" style={{ color: "var(--accent)" }}>
              {formatNum(streak.count)}
            </span>
            <span className="mt-1 whitespace-nowrap text-[0.6875rem]" style={{ color: "var(--muted)" }}>
              أيام متتالية
            </span>
          </div>
        </div>
        <CenterDiamond className="mt-4 h-3.5 w-24" style={{ color: "var(--accent)" }} />
      </header>

      {/* البطاقتان الكبيرتان — انقسام غير متماثل ٣/٢ */}
      <div className="grid grid-cols-5 gap-3">
        {primary.map((id, i) => {
          const cat = getCategory(id);
          const { done, total } = categoryProgress(counts, id);
          const full = isCategoryComplete(counts, id);
          return (
            <button
              key={id}
              onClick={() => onOpen(id)}
              className={`leaf rise group relative overflow-hidden p-3.5 pt-4 text-right ${
                i === 0 ? "col-span-3" : "col-span-2"
              }`}
              style={{ animationDelay: `${60 * i}ms` }}
            >
              <CornerFiligree
                className="pointer-events-none absolute left-1.5 top-1.5 h-7 w-7 opacity-60"
                style={{ color: "var(--accent)" }}
              />
              <div className="relative">
                <span className="microlabel">{i === 0 ? "بعد الفجر" : "بعد العصر"}</span>
                <h2 className="mt-1 text-[1.0625rem] font-bold leading-snug" style={{ color: "var(--text)" }}>
                  {cat.title}
                </h2>
                <p className="mb-3.5 mt-0.5 text-[0.6875rem] leading-relaxed" style={{ color: "var(--muted)" }}>
                  {i === 0 ? "حتى طلوع الشمس" : "حتى غروب الشمس"}
                </p>
                <ProgressLine done={done} total={total} />
                <div
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.75rem] font-semibold"
                  style={{
                    background: full
                      ? "color-mix(in srgb, var(--primary) 22%, transparent)"
                      : "color-mix(in srgb, var(--accent) 16%, transparent)",
                    color: full ? "var(--primary)" : "var(--accent)",
                  }}
                >
                  {full ? "تمّ اليوم ✓" : `${formatNum(cat.items.length)} ذكرًا`}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* البطاقتان المختصرتان */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        {compact.map((id, i) => {
          const cat = getCategory(id);
          const { done, total } = categoryProgress(counts, id);
          const full = isCategoryComplete(counts, id);
          return (
            <button
              key={id}
              onClick={() => onOpen(id)}
              className="leaf rise flex items-center gap-3 p-3 text-right"
              style={{ animationDelay: `${140 + i * 60}ms` }}
            >
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
                style={{
                  background: "color-mix(in srgb, var(--primary) 18%, transparent)",
                  color: "var(--primary)",
                }}
              >
                {id === "sleep" ? <IconMoon className="h-5 w-5" /> : <IconBeads className="h-5 w-5" />}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className="block text-[0.875rem] font-bold leading-snug"
                  style={{ color: "var(--text)" }}
                >
                  {cat.title}
                </span>
                <span
                  className="tabular block text-[0.75rem]"
                  style={{ color: full ? "var(--primary)" : "var(--muted)" }}
                >
                  {full ? "مكتمل ✓" : `${formatNum(done)} / ${formatNum(total)}`}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* شريط المسبحة السريع */}
      <div
        className="rise mt-3 flex items-center justify-between rounded-md px-4 py-3"
        style={{
          animationDelay: "280ms",
          border: "1px dashed color-mix(in srgb, var(--accent) 45%, transparent)",
          background: "color-mix(in srgb, var(--accent) 6%, transparent)",
        }}
      >
        <div className="min-w-0">
          <p className="microlabel">وردك اليومي</p>
          <p className="text-[0.9375rem]" style={{ color: "var(--text)" }}>
            أكمل الأذكار لتحصل على السلسلة اليومية
          </p>
        </div>
        <StarDivider className="h-6 w-14 shrink-0" style={{ color: "var(--accent)" }} />
      </div>

      <p
        className="rise mt-6 text-center text-[0.75rem] leading-loose"
        style={{ color: "var(--muted)", animationDelay: "340ms" }}
      >
        إجمالي أذكار اليوم: {formatNum(categoryTotal("morning") + categoryTotal("evening"))} تكرارًا
        <br />
        كل النصوص محليّة في التطبيق — يعمل دون اتصال
      </p>

      <p className="sr-only">
        {CATEGORIES.map((c) => c.title).join("، ")}
      </p>
    </div>
  );
}
