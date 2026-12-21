/** Input path on the vehicle-info popup: A = no action yet, M = manual input, G = car grant upload. */
export type PopupPath = "A" | "M" | "G";

/**
 * One aggregated row of vehicle_popup_funnel_daily: unique vehicles (by plate) that reached the popup
 * on `day` (request date, MYT), grouped by input path and the furthest outcome they reached.
 * Counts only; the table holds no plates or customer data.
 */
export type FunnelRow = {
  path: PopupPath;
  outcome: string;
  day: string; // YYYY-MM-DD
  vehicles: number;
  purchased: number;
};

/** "all" or a month "YYYY-MM". */
export type PeriodKey = string;
