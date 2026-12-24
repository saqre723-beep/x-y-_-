/* ============================================================
   صوت نقرة خفيف مُركَّب داخليًا (Web Audio API) + اهتزاز لطيف
   لا ملفات صوتية خارجية إطلاقًا.
   ============================================================ */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** نقرة قصيرة رخوة — تُستخدم عند كل ضغطة عدّاد */
export function playClick(freq = 760): void {
  const ac = getCtx();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 0.62), t + 0.07);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.13, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  } catch {
    /* تجاهل */
  }
}

/** رنّة إتمام أذكّر — نغمة أرقّ قليلًا */
export function playDone(): void {
  const ac = getCtx();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    [660, 880].forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const start = t + i * 0.1;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  } catch {
    /* تجاهل */
  }
}

/** اهتزاز خفيف عند التسبيح، أقوى عند إتمام الذكر */
export function buzz(pattern: number | number[], enabled: boolean): void {
  if (!enabled) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* الجهاز لا يدعم الاهتزاز */
  }
}
