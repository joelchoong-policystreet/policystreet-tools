/**
 * Vehicle details popup funnel: reached → acted (manual input / car grant upload) → outcome → purchased.
 * Port of build_funnel.py (learnings/Projects/work/policystreet/reports/vehicle-popup-funnel); keep the two in step.
 *
 * Rules
 * - Counts are unique vehicles by plate, each counted once at its furthest stage (done in the BigQuery query).
 * - day = request date (MYT). Quotation links expire 7 days after it, which splits "No action yet".
 * - Month view: month = request month. Reached = that month's new vehicles + "active from previous month"
 *   (previous-month vehicles whose 7-day link was still active on the 1st). Acted / passed / purchased count
 *   only that month's new vehicles (the data has no action dates), so their % are of new.
 * - Weekly / saved view: full days only (to yesterday). Saved = passed ÷ reached. Weeks run Mon–Sun inside the
 *   month; a first week of 1–2 days joins the next week. No carry-over, so weeks add up to the month.
 */
import type { FunnelRow, PeriodKey } from "../types";
import {
  addDays,
  dayLabel,
  diffDays,
  firstOfMonth,
  maxDay,
  minDay,
  monthEnd,
  monthOf,
  monthShort,
  nextMonthStart,
  prevMonthStart,
  weekday,
} from "./dates";

export const OUTCOMES = [
  "Rescued",
  "Quote in progress",
  "Awaiting ops",
  "Motorcycle rejected",
  "All quotes rejected",
] as const;
export type Outcome = (typeof OUTCOMES)[number];
export type ByOutcome = Record<Outcome, number>;

const emptyByOutcome = (): ByOutcome =>
  Object.fromEntries(OUTCOMES.map((o) => [o, 0])) as ByOutcome;

export type Funnel = {
  /** New vehicles that reached the popup in the period (no carry-over). */
  reached: number;
  /** Month view only: previous-month vehicles whose link was still active on the 1st; null when none apply. */
  carry: number | null;
  /** Previous month, e.g. "Nov", for the carry label. */
  carryFrom: string | null;
  manual: number;
  grant: number;
  acted: number;
  M: ByOutcome;
  G: ByOutcome;
  passed: number;
  boughtManual: number;
  boughtGrant: number;
  bought: number;
  stay: number;
  stayNew: number;
  stayActive: number;
  stayExpiresToday: number;
  stayExpired: number;
  stayLabels: { new: string; active: string; expiresToday: string; expired: string };
  /** First and last day covered, and whether the period runs to today (partial day). */
  from: string;
  to: string;
  runsToToday: boolean;
};

/** Funnel for all rows (period "all") or for one request month ("YYYY-MM"). `today` = refresh day (MYT). */
export function buildFunnel(allRows: FunnelRow[], today: string, period: PeriodKey = "all"): Funnel | null {
  const rows = period === "all" ? allRows : allRows.filter((r) => monthOf(r.day) === period);
  if (rows.length === 0) return null;

  let carry: number | null = null;
  let carryFrom: string | null = null;
  let end = today;
  if (period !== "all") {
    const k0 = `${period}-01`;
    end = minDay(today, monthEnd(k0));
    const dataStart = allRows.reduce((m, r) => minDay(m, r.day), allRows[0].day);
    if (monthOf(dataStart) < period) {
      const pm = prevMonthStart(k0);
      carry = allRows
        .filter((r) => r.day >= pm && r.day < k0 && diffDays(k0, r.day) <= 7)
        .reduce((n, r) => n + r.vehicles, 0);
      carryFrom = monthShort(monthOf(pm));
    }
  }

  const newFrom = addDays(today, -1);
  const M = emptyByOutcome();
  const G = emptyByOutcome();
  let boughtManual = 0;
  let boughtGrant = 0;
  let stayNew = 0;
  let stayActive = 0;
  let stayExpiresToday = 0;
  let stayExpired = 0;
  let from = rows[0].day;

  for (const r of rows) {
    from = minDay(from, r.day);
    if (r.path === "A") {
      const age = diffDays(today, r.day);
      if (r.day >= newFrom) stayNew += r.vehicles;
      else if (age > 7) stayExpired += r.vehicles;
      else if (age === 7) stayExpiresToday += r.vehicles;
      else stayActive += r.vehicles;
    } else {
      const target = r.path === "M" ? M : G;
      if ((OUTCOMES as readonly string[]).includes(r.outcome)) target[r.outcome as Outcome] += r.vehicles;
      if (r.path === "M") boughtManual += r.purchased;
      else boughtGrant += r.purchased;
    }
  }

  const sum = (o: ByOutcome) => OUTCOMES.reduce((n, k) => n + o[k], 0);
  const manual = sum(M);
  const grant = sum(G);
  const stay = stayNew + stayActive + stayExpiresToday + stayExpired;

  return {
    reached: stay + manual + grant,
    carry,
    carryFrom,
    manual,
    grant,
    acted: manual + grant,
    M,
    G,
    passed: M.Rescued + G.Rescued,
    boughtManual,
    boughtGrant,
    bought: boughtManual + boughtGrant,
    stay,
    stayNew,
    stayActive,
    stayExpiresToday,
    stayExpired,
    stayLabels: {
      new: `new on ${Number(newFrom.slice(8, 10))}–${dayLabel(today)}`,
      active: `link still active (${dayLabel(addDays(today, -6))}–${dayLabel(addDays(newFrom, -1))})`,
      expiresToday: `link expires today (${dayLabel(addDays(today, -7))})`,
      expired: `link expired (${dayLabel(addDays(today, -8))} or older)`,
    },
    from,
    to: end,
    runsToToday: end === today,
  };
}

export type PeriodTotals = { reached: number; acted: number; passed: number; bought: number };

const totalsFor = (rows: FunnelRow[]): PeriodTotals =>
  rows.reduce(
    (t, r) => ({
      reached: t.reached + r.vehicles,
      acted: t.acted + (r.path !== "A" ? r.vehicles : 0),
      passed: t.passed + (r.outcome === "Rescued" ? r.vehicles : 0),
      bought: t.bought + r.purchased,
    }),
    { reached: 0, acted: 0, passed: 0, bought: 0 }
  );

export type MonthRow = PeriodTotals & {
  month: string; // YYYY-MM
  /** New vehicles that month (same as reached in PeriodTotals). */
  newVehicles: number;
  /** Previous-month vehicles still active on the 1st; null for the first month of data. */
  carry: number | null;
};

/** One row per request month, oldest first. */
export function buildMonths(rows: FunnelRow[]): MonthRow[] {
  if (rows.length === 0) return [];
  const dataStartMonth = firstOfMonth(rows.reduce((m, r) => minDay(m, r.day), rows[0].day));
  const months = [...new Set(rows.map((r) => monthOf(r.day)))].sort();
  return months.map((month) => {
    const k = `${month}-01`;
    const t = totalsFor(rows.filter((r) => monthOf(r.day) === month));
    let carry: number | null = null;
    if (k > dataStartMonth) {
      const pm = prevMonthStart(k);
      carry = rows
        .filter((r) => r.day >= pm && r.day < k && diffDays(k, r.day) <= 7)
        .reduce((n, r) => n + r.vehicles, 0);
    }
    return { month, newVehicles: t.reached, carry, ...t };
  });
}

export type WeekRow = PeriodTotals & { from: string; to: string; label: string; open: boolean };

export type SavedView = {
  lastFullDay: string;
  month: string; // YYYY-MM of the last full day
  monthToDate: PeriodTotals;
  previousMonth: PeriodTotals;
  /** Previous month starts after the data starts, e.g. "from 19 Oct"; null otherwise. */
  previousMonthFrom: string | null;
  weeks: WeekRow[];
};

const rangeLabel = (a: string, b: string) =>
  a === b ? dayLabel(a) : monthOf(a) === monthOf(b) ? `${Number(a.slice(8, 10))}–${dayLabel(b)}` : `${dayLabel(a)}–${dayLabel(b)}`;

/** Month-to-date, last month and weeks of the current month, using full days only (to yesterday). */
export function buildSavedView(rows: FunnelRow[], today: string): SavedView | null {
  if (rows.length === 0) return null;
  const lastFullDay = addDays(today, -1);
  const cur0 = firstOfMonth(lastFullDay);
  const prev0 = prevMonthStart(cur0);
  const dataStart = rows.reduce((m, r) => minDay(m, r.day), rows[0].day);
  const between = (lo: string, hi: string) => totalsFor(rows.filter((r) => r.day >= lo && r.day <= hi));

  const weeks: WeekRow[] = [];
  const m0 = maxDay(cur0, dataStart);
  const curEnd = monthEnd(cur0);
  let lo = m0;
  while (lo <= lastFullDay) {
    let e = minDay(addDays(lo, 6 - weekday(lo)), lastFullDay);
    if (lo === m0 && diffDays(e, lo) < 2 && e < lastFullDay) e = minDay(addDays(e, 7), lastFullDay);
    const open = e === lastFullDay && weekday(lastFullDay) !== 6 && e !== curEnd;
    weeks.push({ from: lo, to: e, label: rangeLabel(lo, e), open, ...between(lo, e) });
    lo = addDays(e, 1);
  }

  return {
    lastFullDay,
    month: monthOf(cur0),
    monthToDate: between(cur0, lastFullDay),
    previousMonth: between(prev0, addDays(cur0, -1)),
    previousMonthFrom: dataStart > prev0 && dataStart < cur0 ? dayLabel(dataStart) : null,
    weeks,
  };
}

/** Months with data, newest first (for the Period filter). */
export const availableMonths = (rows: FunnelRow[]) => [...new Set(rows.map((r) => monthOf(r.day)))].sort().reverse();

/** True when the next month after `month` has started by `today`. */
export const monthIsComplete = (month: string, today: string) => nextMonthStart(`${month}-01`) <= today;
