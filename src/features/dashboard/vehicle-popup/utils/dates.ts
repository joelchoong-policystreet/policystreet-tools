/** Date helpers on plain YYYY-MM-DD strings (Malaysia dates, so no time-zone maths is needed). */
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;

const toUtc = (day: string) => Date.parse(`${day}T00:00:00Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (day: string, n: number) => fromUtc(toUtc(day) + n * 86_400_000);
/** Whole days from `b` to `a` (a − b). */
export const diffDays = (a: string, b: string) => Math.round((toUtc(a) - toUtc(b)) / 86_400_000);
export const monthOf = (day: string) => day.slice(0, 7);
export const firstOfMonth = (day: string) => `${day.slice(0, 7)}-01`;
export const prevMonthStart = (day: string) => firstOfMonth(addDays(firstOfMonth(day), -1));
export const nextMonthStart = (day: string) => firstOfMonth(addDays(firstOfMonth(day), 32));
export const monthEnd = (day: string) => addDays(nextMonthStart(day), -1);
/** Monday = 0 … Sunday = 6. */
export const weekday = (day: string) => (new Date(toUtc(day)).getUTCDay() + 6) % 7;
export const minDay = (a: string, b: string) => (a < b ? a : b);
export const maxDay = (a: string, b: string) => (a > b ? a : b);

/** "18 Dec" */
export const dayLabel = (day: string) => `${Number(day.slice(8, 10))} ${MONTH_SHORT[Number(day.slice(5, 7)) - 1]}`;
/** "Dec 2026" for "2026-12" */
export const monthLabel = (month: string) => `${MONTH_SHORT[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
/** "December" for "2026-12" */
export const monthName = (month: string) => MONTH_LONG[Number(month.slice(5, 7)) - 1];
/** "Dec" for "2026-12" */
export const monthShort = (month: string) => MONTH_SHORT[Number(month.slice(5, 7)) - 1];

/** YYYY-MM-DD of an instant in Asia/Kuala_Lumpur (UTC+8, no DST). */
export const mytDay = (d: Date) => new Date(d.getTime() + MYT_OFFSET_MS).toISOString().slice(0, 10);
/** "10:29am" in Malaysia time. */
export function mytTime(d: Date): string {
  const t = new Date(d.getTime() + MYT_OFFSET_MS);
  const h = t.getUTCHours();
  const m = String(t.getUTCMinutes()).padStart(2, "0");
  return `${h % 12 || 12}:${m}${h < 12 ? "am" : "pm"}`;
}
