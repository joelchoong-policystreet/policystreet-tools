import type { ByOutcome, Funnel } from "../utils/funnel";
import { FLOW, ON_FILL } from "../utils/colors";
import { fmt } from "../utils/format";

const SEGMENTS: { label: string; value: (o: ByOutcome) => number; fill: string; ink: string }[] = [
  { label: "Passed", value: (o) => o.Rescued, fill: FLOW.pass, ink: ON_FILL.pass },
  { label: "In progress / waiting ops", value: (o) => o["Quote in progress"] + o["Awaiting ops"], fill: FLOW.pend, ink: ON_FILL.pend },
  { label: "Rejected: motorcycle", value: (o) => o["Motorcycle rejected"], fill: FLOW.moto, ink: ON_FILL.moto },
  { label: "Rejected: other", value: (o) => o["All quotes rejected"], fill: FLOW.oth, ink: ON_FILL.oth },
];

function Bar({ name, outcomes, total }: { name: string; outcomes: ByOutcome; total: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex w-28 flex-none flex-col sm:w-36">
        <span className="text-sm font-semibold text-foreground">{name}</span>
        <span className="text-xs text-muted-foreground">{fmt(total)} vehicles</span>
      </div>
      <div className="flex h-8 flex-1 gap-0.5">
        {SEGMENTS.map((s) => {
          const v = s.value(outcomes);
          if (!v) return null;
          const p = (100 * v) / total;
          return (
            <div
              key={s.label}
              className="flex min-w-[3px] items-center justify-center rounded text-xs font-semibold"
              style={{ flex: v, background: s.fill, color: s.ink }}
              title={`${name} → ${s.label}: ${fmt(v)} of ${fmt(total)} (${p.toFixed(0)}%)`}
            >
              {p >= 7 ? `${p.toFixed(0)}%` : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OutcomeMix({ f }: { f: Funnel }) {
  return (
    <div className="space-y-2">
      {f.manual > 0 && <Bar name="Manual input" outcomes={f.M} total={f.manual} />}
      {f.grant > 0 && <Bar name="Car grant upload" outcomes={f.G} total={f.grant} />}
    </div>
  );
}
