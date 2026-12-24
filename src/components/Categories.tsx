import { CATEGORIES, formatNum, type CategoryId } from "@/data/adhkar";
import { categoryProgress, isCategoryComplete, type Counts } from "@/lib/store";
import { CornerFiligree, IconBook } from "./Ornaments";

interface Props {
  counts: Counts;
  onOpen: (id: CategoryId) => void;
}

export default function Categories({ counts, onOpen }: Props) {
  return (
    <div className="px-4 pb-6 pt-4">
      <header className="rise mb-4 flex items-center gap-3">
        <span
          className="grid h-9 w-9 place-items-center rounded-full"
          style={{ background: "color-mix(in srgb, var(--accent) 16%, transparent)", color: "var(--accent)" }}
        >
          <IconBook className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-[1.35rem] font-bold leading-tight" style={{ color: "var(--text)" }}>
            الأذكار
          </h1>
          <p className="text-[0.8125rem]" style={{ color: "var(--muted)" }}>
            حصن المسلم — اختر بابًا للقراءة
          </p>
        </div>
      </header>

      <div className="space-y-3">
        {CATEGORIES.map((cat, i) => {
          const { done, total } = categoryProgress(counts, cat.id);
          const full = isCategoryComplete(counts, cat.id);
          const pct = total > 0 ? (done / total) * 100 : 0;
          return (
            <button
              key={cat.id}
              onClick={() => onOpen(cat.id)}
              className="leaf rise relative w-full overflow-hidden p-4 pr-5 text-right"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <CornerFiligree
                className="pointer-events-none absolute left-1.5 top-1.5 h-7 w-7 opacity-50"
                style={{ color: "var(--accent)" }}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="microlabel">{cat.subtitle}</span>
                  <h2 className="mt-1 text-[1.1rem] font-bold" style={{ color: "var(--text)" }}>
                    {cat.title}
                  </h2>
                  <p className="mt-0.5 text-[0.75rem]" style={{ color: "var(--muted)" }}>
                    {formatNum(cat.items.length)} ذكرًا · {formatNum(total)} تكرارًا
                  </p>
                </div>
                <span
                  className="tabular shrink-0 rounded-full px-3 py-1 text-[0.8125rem] font-bold"
                  style={{
                    background: full
                      ? "color-mix(in srgb, var(--primary) 22%, transparent)"
                      : "color-mix(in srgb, var(--accent) 15%, transparent)",
                    color: full ? "var(--primary)" : "var(--accent)",
                  }}
                >
                  {full ? "✓" : `${formatNum(done)}/${formatNum(total)}`}
                </span>
              </div>
              <div
                className="relative mt-3 h-[4px] overflow-hidden rounded-full"
                style={{ background: "color-mix(in srgb, var(--border) 85%, transparent)" }}
              >
                <div
                  className="bar-fill h-full rounded-full"
                  style={{ width: `${pct}%`, background: "var(--primary)" }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <p
        className="rise mt-5 rounded-md px-4 py-3 text-[0.8125rem] leading-loose"
        style={{
          animationDelay: "260ms",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          color: "var(--muted)",
        }}
      >
        يُحفظ تقدّم كل باب في يومه، ويتغيّر تلقائيًا مع حلول يوم جديد.
      </p>
    </div>
  );
}
