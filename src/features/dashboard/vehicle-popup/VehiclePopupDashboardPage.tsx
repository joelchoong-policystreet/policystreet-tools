import { useMemo, useState } from "react";
import { Car } from "lucide-react";
import { PageShell } from "@/shared/components/PageShell";
import { PageHeader } from "@/shared/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVehiclePopupData } from "./hooks/useVehiclePopupData";
import type { PeriodKey } from "./types";
import { availableMonths, buildFunnel, buildMonths, buildSavedView } from "./utils/funnel";
import { addDays, dayLabel, monthLabel, monthName, mytDay, mytTime, prevMonthStart } from "./utils/dates";
import { fmt, p1 } from "./utils/format";
import { FunnelFlow } from "./components/FunnelFlow";
import { FLOW_LEGEND } from "./utils/colors";
import { OutcomeMix } from "./components/OutcomeMix";
import { MonthTable, StageTable, WeekTable } from "./components/FunnelTables";

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </CardContent>
    </Card>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 space-y-2">
      <Label className="text-muted-foreground">{label}</Label>
      <div className="flex h-10 items-center truncate rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">{value}</div>
    </div>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-sm text-muted-foreground">{children}</p>;

export default function VehiclePopupDashboardPage() {
  const { rows, refreshedAt, isLoading, isError, error } = useVehiclePopupData();
  const [periodKey, setPeriodKey] = useState<PeriodKey>("all");

  const today = useMemo(() => (refreshedAt ? mytDay(refreshedAt) : rows.length ? rows[rows.length - 1].day : ""), [refreshedAt, rows]);
  const months = useMemo(() => availableMonths(rows), [rows]);
  const funnel = useMemo(() => (today ? buildFunnel(rows, today, periodKey) : null), [rows, today, periodKey]);
  const monthRows = useMemo(() => buildMonths(rows), [rows]);
  const saved = useMemo(() => (today ? buildSavedView(rows, today) : null), [rows, today]);

  const latestCase = rows.length ? rows.reduce((m, r) => (r.day > m ? r.day : m), rows[0].day) : null;
  const stalled = !!latestCase && latestCase < addDays(mytDay(new Date()), -1);
  const thisMonth = today.slice(0, 7);
  const prevMonth = today ? prevMonthStart(today).slice(0, 7) : "";
  const periodName = (m: string) => (m === thisMonth ? "This month (MTD)" : m === prevMonth ? "Previous month" : monthLabel(m));

  const isAll = periodKey === "all";
  const f = funnel;
  const reachedShown = f ? f.reached + (f.carry ?? 0) : 0;
  const reachedWord = f?.carry ? "new" : "reached";

  return (
    <PageShell width="wide">
      <PageHeader
        icon={Car}
        title="Vehicle Details Popup"
        description="What happens after customers act on the vehicle-info popup: manual input vs car grant upload."
      />

      {isError && (
        <Card className="mb-6 border-destructive/50 bg-destructive/5">
          <CardContent className="pt-6 text-sm text-destructive">{(error as Error)?.message ?? "Failed to load the vehicle popup funnel."}</CardContent>
        </Card>
      )}
      {stalled && (
        <Card className="mb-6 border-destructive/50 bg-destructive/5">
          <CardContent className="pt-6 text-sm text-destructive">
            The vehicle-info feed may have stalled: the latest case is from {dayLabel(latestCase!)}. The data team may need to check the sync.
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">View filter</CardTitle>
          <CardDescription>Unique vehicles by plate, each counted once at its furthest stage. Times in Malaysia time.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3 md:items-end">
          <div className="min-w-0 space-y-2">
            <Label htmlFor="vp-period">Period</Label>
            <Select value={periodKey} onValueChange={setPeriodKey} disabled={isLoading || rows.length === 0}>
              <SelectTrigger id="vp-period">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {periodName(m)}
                  </SelectItem>
                ))}
                <SelectItem value="all">All time</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <ReadOnlyField label="Covers" value={f ? `${dayLabel(f.from)}–${dayLabel(f.to)} ${f.to.slice(0, 4)}` : "—"} />
          <ReadOnlyField
            label="Data up to"
            value={!f ? "—" : f.runsToToday ? `${dayLabel(today)}, ${refreshedAt ? mytTime(refreshedAt) : ""} MYT` : "Full month"}
          />
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex h-[420px] items-center justify-center text-muted-foreground">Loading vehicle popup data…</div>
      ) : !f ? (
        <div className="flex h-[420px] items-center justify-center text-muted-foreground">
          No data yet. The daily Vehicle popup funnel task fills this page.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Kpi label="Reached the popup" value={fmt(reachedShown)} sub={f.carry ? `${fmt(f.reached)} new + ${fmt(f.carry)} active from ${f.carryFrom}` : "vehicles"} />
            <Kpi label="Acted" value={fmt(f.acted)} sub={`${p1(f.acted, f.reached)} of ${fmt(f.reached)} ${reachedWord}`} />
            <Kpi label="Passed (has a quote)" value={fmt(f.passed)} sub={`${p1(f.passed, f.acted)} of ${fmt(f.acted)} acted`} />
            <Kpi label="Saved (passed ÷ reached)" value={p1(f.passed, f.reached)} sub={`${fmt(f.passed)} of ${fmt(f.reached)} ${reachedWord}`} />
            <Kpi label="Purchased" value={fmt(f.bought)} sub={`${p1(f.bought, f.passed)} of ${fmt(f.passed)} passed`} />
            <Kpi label="No action yet" value={fmt(f.stay)} sub={`${p1(f.stay, f.reached)} of ${fmt(f.reached)} · shortened in the flow`} />
          </div>

          {isAll && saved && saved.weeks.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  {monthName(saved.month)} by week (full days to {dayLabel(saved.lastFullDay)})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <WeekTable saved={saved} />
                <Note>
                  Saved = passed (has a quote) ÷ reached. Weeks run Monday–Sunday within the month; a first week of 1–2 days joins the next week.
                  Reached counts vehicles that reached the popup that week, so the latest weeks can still rise as customers act or buy.
                </Note>
              </CardContent>
            </Card>
          )}

          {isAll && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">By month</CardTitle>
              </CardHeader>
              <CardContent>
                <MonthTable months={monthRows} today={today} />
                <Note>
                  Month = the day the vehicle reached the popup (request date). "Active from" = previous-month vehicles whose 7-day quotation link was
                  still active on the 1st; they count in Reached only. Acted, passed and purchased count vehicles that reached the popup in that month
                  (the data has no action dates).
                </Note>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Where vehicles go after acting</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                {FLOW_LEGEND.map((l) => (
                  <span key={l.label} className="inline-flex items-center gap-1.5">
                    <i className="inline-block h-3 w-3 rounded-sm" style={{ background: l.color }} />
                    {l.label}
                  </span>
                ))}
              </div>
              <FunnelFlow f={f} />
              <Note>
                The {fmt(f.stay)} no-action vehicles are drawn shortened (break mark) so the active journeys stay readable. Percentages under each outcome
                are shares of that input method. Hover a band for its count.
              </Note>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Outcome mix by input method</CardTitle>
            </CardHeader>
            <CardContent>
              <OutcomeMix f={f} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Table view</CardTitle>
            </CardHeader>
            <CardContent>
              <StageTable f={f} />
            </CardContent>
          </Card>
        </div>
      )}
    </PageShell>
  );
}
