import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Funnel, MonthRow, Outcome, SavedView } from "../utils/funnel";
import { dayLabel, monthLabel, monthShort, prevMonthStart } from "../utils/dates";
import { fmt, p1, pct } from "../utils/format";

const NUM = "text-right tabular-nums";

/** count · % of base */
const share = (n: number, base: number) => `${fmt(n)} · ${p1(n, base)}`;

export function WeekTable({ saved }: { saved: SavedView }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Week</TableHead>
          <TableHead className="text-right">Reached</TableHead>
          <TableHead className="text-right">Acted (% of reached)</TableHead>
          <TableHead className="text-right">Passed (% of acted)</TableHead>
          <TableHead className="text-right">Purchased (% of passed)</TableHead>
          <TableHead className="text-right">Saved (passed ÷ reached)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {saved.weeks.map((w, i) => (
          <TableRow key={w.from}>
            <TableCell>
              Week {i + 1} ({w.label}
              {w.open ? ", so far" : ""})
            </TableCell>
            <TableCell className={NUM}>{fmt(w.reached)}</TableCell>
            <TableCell className={NUM}>{share(w.acted, w.reached)}</TableCell>
            <TableCell className={NUM}>{share(w.passed, w.acted)}</TableCell>
            <TableCell className={NUM}>{share(w.bought, w.passed)}</TableCell>
            <TableCell className={`${NUM} font-semibold text-foreground`}>{p1(w.passed, w.reached)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function MonthTable({ months, today }: { months: MonthRow[]; today: string }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead className="text-right">Reached the popup</TableHead>
          <TableHead className="text-right">Acted (% of new)</TableHead>
          <TableHead className="text-right">Passed (% of acted)</TableHead>
          <TableHead className="text-right">Purchased (% of passed)</TableHead>
          <TableHead className="text-right">Saved (passed ÷ new)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {months.map((r) => (
          <TableRow key={r.month}>
            <TableCell>
              {monthLabel(r.month)}
              {r.month === today.slice(0, 7) ? ` (to ${dayLabel(today)})` : ""}
            </TableCell>
            <TableCell className={NUM}>
              {fmt(r.newVehicles + (r.carry ?? 0))}
              <div className="text-xs text-muted-foreground">
                {fmt(r.newVehicles)} new
                {r.carry ? ` + ${fmt(r.carry)} active from ${monthShort(prevMonthStart(`${r.month}-01`).slice(0, 7))}` : ""}
              </div>
            </TableCell>
            <TableCell className={NUM}>{share(r.acted, r.newVehicles)}</TableCell>
            <TableCell className={NUM}>{share(r.passed, r.acted)}</TableCell>
            <TableCell className={NUM}>{share(r.bought, r.passed)}</TableCell>
            <TableCell className={`${NUM} font-semibold text-foreground`}>{p1(r.passed, r.newVehicles)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const STAGES: { label: string; outcome: Outcome }[] = [
  { label: "Passed (has a quote)", outcome: "Rescued" },
  { label: "Quote in progress", outcome: "Quote in progress" },
  { label: "Waiting for ops", outcome: "Awaiting ops" },
  { label: "Rejected: motorcycle", outcome: "Motorcycle rejected" },
  { label: "Rejected: other reasons", outcome: "All quotes rejected" },
];

export function StageTable({ f }: { f: Funnel }) {
  const { M, G, manual: m, grant: g } = f;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Stage</TableHead>
          <TableHead className="text-right">Manual</TableHead>
          <TableHead className="text-right">Manual %</TableHead>
          <TableHead className="text-right">Grant</TableHead>
          <TableHead className="text-right">Grant %</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow className="font-semibold text-foreground">
          <TableCell>Completed the step</TableCell>
          <TableCell className={NUM}>{fmt(m)}</TableCell>
          <TableCell className={NUM}>100%</TableCell>
          <TableCell className={NUM}>{fmt(g)}</TableCell>
          <TableCell className={NUM}>100%</TableCell>
          <TableCell className={NUM}>{fmt(f.acted)}</TableCell>
        </TableRow>
        {STAGES.map((s) => (
          <TableRow key={s.outcome}>
            <TableCell>{s.label}</TableCell>
            <TableCell className={NUM}>{fmt(M[s.outcome])}</TableCell>
            <TableCell className={NUM}>{pct(M[s.outcome], m)}</TableCell>
            <TableCell className={NUM}>{fmt(G[s.outcome])}</TableCell>
            <TableCell className={NUM}>{pct(G[s.outcome], g)}</TableCell>
            <TableCell className={NUM}>{fmt(M[s.outcome] + G[s.outcome])}</TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell>Purchased</TableCell>
          <TableCell className={NUM}>{fmt(f.boughtManual)}</TableCell>
          <TableCell className={NUM}>{pct(f.boughtManual, m)}</TableCell>
          <TableCell className={NUM}>{fmt(f.boughtGrant)}</TableCell>
          <TableCell className={NUM}>{pct(f.boughtGrant, g)}</TableCell>
          <TableCell className={NUM}>{fmt(f.bought)}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
