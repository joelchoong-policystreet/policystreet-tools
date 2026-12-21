# Vehicle Popup dashboard (`/dashboard/vehicle-popup`)

Funnel of the vehicle-info popup on the quote journey: reached → acted (manual input or car grant upload) → passed / rejected / unresolved → purchased. Unique vehicles by plate, each counted once at its furthest stage.

## Data
- Table `vehicle_popup_funnel_daily` (migration `20261218100000_vehicle_popup_funnel.sql`): aggregated counts per input path, outcome and request day. No plates or customer data.
- Filled by the daily "Vehicle popup funnel" scheduled task: it runs `query.sql` (learnings/Projects/work/policystreet/reports/vehicle-popup-funnel) on BigQuery and calls `replace_vehicle_popup_funnel(rows, refreshed_at)` with the service role.
- Read-only for active staff (`is_active_staff()`).

## Logic
`utils/funnel.ts` is a port of `build_funnel.py` in the same learnings folder; keep them in step. `utils/funnel.test.ts` checks the port against the 18 Dec 2026 report (fixture of aggregated counts in `utils/__fixtures__`).

- Period filter: All time, This month (MTD), Previous month and older months. A month = request month; Reached adds previous-month vehicles whose 7-day link was still active on the 1st; acted / passed / purchased count only that month's new vehicles.
- All time also shows the current month by week (full days to yesterday; Saved = passed ÷ reached) and the By month table.
- No action yet splits by quotation-link age (links expire 7 days after the request date).

## Colours
Outcome colours are meaning-based (see `utils/colors.ts`): passed / purchased = success, unresolved = primary, motorcycle rejected = destructive, other rejections = chart-4, input paths = chart-3, no action yet = border.
