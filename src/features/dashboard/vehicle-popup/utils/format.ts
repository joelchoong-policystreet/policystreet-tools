/** Number and percentage formats (same rules as the original build_funnel.py report). */
export const fmt = (n: number) => n.toLocaleString("en-US");

/** One decimal; "–" when there is no base. */
export const p1 = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "–");

/** Whole percent, one decimal below 1%, "0%" for zero, "–" when there is no base. */
export function pct(a: number, b: number): string {
  if (!b) return "–";
  if (a === 0) return "0%";
  const v = (100 * a) / b;
  return v < 1 ? `${v.toFixed(1)}%` : `${v.toFixed(0)}%`;
}
