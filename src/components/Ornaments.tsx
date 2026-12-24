import type { CSSProperties } from "react";

/* ============================================================
   زخارف وأيقونات مرسومة يدويًا بـ SVG — لا أي أصول خارجية
   ============================================================ */

interface IconProps {
  className?: string;
  style?: CSSProperties;
}

/** زخرفة ركن صغيرة على طراز الفرشاة العثمانية */
export function CornerFiligree({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} fill="none" aria-hidden="true">
      <path d="M1 1 H14 M1 1 V14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M4 4 C 12 5, 15 8, 16 16 C 8 15, 5 12, 4 4 Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="19" cy="19" r="1.6" fill="currentColor" />
      <path d="M1 22 C 6 21, 9 18, 10 13" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
      <path d="M22 1 C 21 6, 18 9, 13 10" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
    </svg>
  );
}

/** معيّن مركزي فوق نص الذكر */
export function CenterDiamond({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 60 14" className={className} style={style} fill="none" aria-hidden="true">
      <path d="M0 7 H18" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <path d="M42 7 H60" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <path d="M30 1 L36 7 L30 13 L24 7 Z" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="30" cy="7" r="1.5" fill="currentColor" />
      <path d="M20.5 7 L22.5 7 M37.5 7 L39.5 7" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** فاصل ثماني النجوم */
export function StarDivider({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 48 24" className={className} style={style} fill="none" aria-hidden="true">
      <path d="M0 12 H14 M34 12 H48" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path
        d="M24 3 L26.6 9.4 L33 12 L26.6 14.6 L24 21 L21.4 14.6 L15 12 L21.4 9.4 Z"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <circle cx="24" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** حلقة تقدم دائرية للمسبحة */
export function ProgressRing({
  progress,
  className = "",
  stroke = 8,
  style,
}: {
  progress: number;
  className?: string;
  stroke?: number;
  style?: CSSProperties;
}) {
  const r = 50 - stroke / 2 - 1;
  const c = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, progress));
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth={stroke} opacity="0.18" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${c}`}
        strokeDashoffset={`${c * (1 - p)}`}
        transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dashoffset .25s cubic-bezier(.2,.7,.3,1)" }}
      />
    </svg>
  );
}

/* ------------------------------- أيقونات ------------------------------- */

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** سهم الرجوع يشير يمينًا في الاتجاه العربي (RTL) */
export function IconBack({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconCard({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 13h5" />
    </svg>
  );
}

export function IconList({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconReset({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M4 12a8 8 0 1 0 2.5-5.8" />
      <path d="M4 4v4h4" />
    </svg>
  );
}

export function IconHome({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M4 11.2 12 4l8 7.2" />
      <path d="M6.5 10v9h11v-9" />
      <path d="M10 19v-4.5h4V19" />
    </svg>
  );
}

export function IconBook({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M12 6.5S10 4.8 4.5 5v13C10 17.8 12 19.5 12 19.5s2-1.7 7.5-1.5V5C14 4.8 12 6.5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </svg>
  );
}

export function IconBeads({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <circle cx="12" cy="13" r="7" />
      <circle cx="12" cy="4.5" r="1.6" />
      <path d="M12 6.1v.6" />
      <circle cx="12" cy="13" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconGear({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.2v2.2M12 18.6v2.2M20.8 12h-2.2M5.4 12H3.2M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6M18.2 18.2l-1.6-1.6M7.4 7.4 5.8 5.8" />
    </svg>
  );
}

export function IconSun({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M21.5 12h-2.2M4.7 12H2.5M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6M18.7 18.7l-1.6-1.6M6.9 6.9 5.3 5.3" />
    </svg>
  );
}

export function IconMoon({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
    </svg>
  );
}

export function IconPlus({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconTrash({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M4.5 6.5h15M9.5 6.5V4.8h5v1.7M6.8 6.5l.8 12.2h8.8l.8-12.2" />
      <path d="M10.3 10v5.2M13.7 10v5.2" />
    </svg>
  );
}

export function IconCheck({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M5 12.8 9.6 17.4 19 7.5" />
    </svg>
  );
}

export function IconFlame({ className = "", style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" {...S}>
      <path d="M12 3.5s4.8 3.6 4.8 8.2a4.8 4.8 0 0 1-9.6 0c0-1.6.7-3 1.6-4 .2 1 .9 1.8 1.8 2 0-2.3.6-4.6 1.4-6.2Z" />
      <path d="M12 20.5v-2" />
    </svg>
  );
}
