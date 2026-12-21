// Seconds, in the coordinate system of the supplied SVG master.
export const INTRO_END = 3.72;
export const T = {
  draw: 0.16,
  drawEnd: 1.14,
  h: 0.91,
  hEnd: 1.49,
  sweep: 1.61,
  stop: 2.94,
};
export const DOT_START = 1340.2;
export const DOT_END = 4759.5;
export const DOT_RADIUS = 86;
const unit = (v: number) => Math.max(0, Math.min(1, v));
const phase = (t: number, start: number, end: number) =>
  unit((t - start) / (end - start));
const smooth = (v: number) => v * v * (3 - 2 * v);
// Invert the x coordinate of cubic-bezier(.62, 0, .24, 1).
// A continuous velocity curve: measured takeoff, fast sweep, long braking.
function sweep(v: number) {
  if (v === 0 || v === 1) return v;
  let low = 0,
    high = 1;
  for (let i = 0; i < 20; i++) {
    const u = (low + high) / 2;
    const x = 3 * (1 - u) ** 2 * u * 0.62 + 3 * (1 - u) * u * u * 0.24 + u ** 3;
    if (x < v) low = u;
    else high = u;
  }
  return smooth((low + high) / 2);
}
// Each complete silhouette unfurls into its own place; no shared wipe edge.
export const LETTER_STARTS = [2.0, 2.17, 2.23, 2.35, 2.51, 2.65];
export function frameAt(t: number) {
  const travel = sweep(phase(t, T.sweep, T.stop));
  const dotX = DOT_START + (DOT_END - DOT_START) * travel;
  return {
    stroke: smooth(phase(t, T.draw, T.drawEnd)),
    lower: smooth(phase(t, 0.91, 1.13)),
    hLeft: smooth(phase(t, T.h, 1.26)),
    hCross: smooth(phase(t, 1.04, 1.39)),
    hRight: smooth(phase(t, 1.14, T.hEnd)),
    dot: smooth(phase(t, 1.38, 1.58)),
    dotX,
    letters: LETTER_STARTS.map((start) => {
      const p = phase(t, start, start + 0.29);
      const settle = 1 - (1 - p) ** 3;
      return {
        opacity: smooth(phase(p, 0, 0.65)),
        x: 35 * (1 - settle),
        y: -48 * (1 - settle),
        rotation: -12 * (1 - settle),
        scaleX: 0.62 + 0.38 * settle,
        scaleY: 0.92 + 0.08 * settle,
        blur: 7 * (1 - settle),
      };
    }),
    offset: (DOT_END - dotX) / 2,
  };
}
export type IntroFrame = ReturnType<typeof frameAt>;

// Play the full logo drawing in a shorter time on the portfolio landing page.
export const DRAW_MS = 1540;
export const SETTLE_MS = 600;
export function landingFrame(elapsed: number) {
  return frameAt(Math.max(0, Math.min(1, elapsed / DRAW_MS)) * INTRO_END);
}
export function openingTransform(
  rect: { left: number; top: number; width: number; height: number },
  width: number,
  height: number,
) {
  const x = width / 2 - (rect.left + rect.width / 2);
  const y = height / 2 - (rect.top + rect.height / 2);
  const scale =
    Math.min(820, width * 0.76, height * 2.4) / Math.max(1, rect.width);
  return { x, y, scale };
}
