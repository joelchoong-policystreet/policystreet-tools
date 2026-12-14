/**
 * PolicyStreet chart palette (same values as --chart-1..4 in src/index.css).
 * Fixed order, checked for colour-blind separation across all pairs:
 *   PS Blue, Pigment Green, Navy (PS Dark Blue lifted), Gold (PS Yellow deepened).
 * Colour follows the entity: "new" is always blue, "returning" always navy,
 * totals and sales always green. Gold is low-contrast on white, so it is only
 * used where the chart also has a legend and data table.
 */
const PS_BLUE = "#0091FF";
const PS_GREEN = "#24A148";
const PS_NAVY = "#3E4E9E";
const PS_GOLD = "#E8AC00";

export const COLORS = {
  quotations: PS_BLUE,
  requests: PS_BLUE,
  uniqueLeads: PS_NAVY,
  policies: PS_GREEN,
  newPolicy: PS_BLUE,
  returningPolicy: PS_NAVY,
  revenueTotal: PS_GREEN,
  revenueNew: PS_BLUE,
  revenueReturning: PS_NAVY,
  insurersConverted: PS_GREEN,
  insurersNotConverted: PS_NAVY,
  utmRequests: PS_NAVY,
  utmVehicleNo: PS_GOLD,
  utmSales: PS_GREEN,
} as const;
