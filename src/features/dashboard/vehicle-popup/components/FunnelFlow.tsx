import type { ReactNode } from "react";
import type { Funnel, Outcome } from "../utils/funnel";
import { FLOW } from "../utils/colors";
import { fmt, p1, pct } from "../utils/format";

/**
 * Flow chart: reached → manual / grant → outcome → purchased. Same geometry as build_funnel.py.
 * The no-action band is drawn shortened (fixed height, break mark) so the active journeys stay readable.
 */
const W = 1160;
const TOP = 96;
const NW = 14;
const STUB = 70;
const [X0, X1, X2, X3] = [24, 300, 610, 900];

const OUTS: { key: string; label: string; outcome: Outcome; color: string }[] = [
  { key: "pass", label: "Passed (has a quote)", outcome: "Rescued", color: FLOW.pass },
  { key: "prog", label: "Quote in progress", outcome: "Quote in progress", color: FLOW.pend },
  { key: "ops", label: "Waiting for ops", outcome: "Awaiting ops", color: FLOW.pend },
  { key: "moto", label: "Rejected: motorcycle", outcome: "Motorcycle rejected", color: FLOW.moto },
  { key: "oth", label: "Rejected: other reasons", outcome: "All quotes rejected", color: FLOW.oth },
];

type Kind = "in" | "out" | "stay";
const RIBBON_CLASS: Record<Kind, string> = {
  in: "opacity-[0.22]",
  out: "opacity-[0.55]",
  stay: "opacity-70",
};

function Ribbon({ x0, y0, x1, y1, w, fill, tip, kind }: { x0: number; y0: number; x1: number; y1: number; w: number; fill: string; tip: string; kind: Kind }) {
  const mx = (x0 + x1) / 2;
  const d = `M${x0},${y0.toFixed(1)} C${mx},${y0.toFixed(1)} ${mx},${y1.toFixed(1)} ${x1},${y1.toFixed(1)} L${x1},${(y1 + w).toFixed(1)} C${mx},${(y1 + w).toFixed(1)} ${mx},${(y0 + w).toFixed(1)} ${x0},${(y0 + w).toFixed(1)} Z`;
  return (
    <path d={d} fill={fill} className={`${RIBBON_CLASS[kind]} transition-opacity hover:opacity-95`}>
      <title>{tip}</title>
    </path>
  );
}

function Node({ x, y, h, fill, tip }: { x: number; y: number; h: number; fill: string; tip: string }) {
  return (
    <rect x={x} y={y} width={NW} height={Math.max(h, 2)} rx={2} fill={fill}>
      <title>{tip}</title>
    </rect>
  );
}

type Line = { value: string; text?: string; tone: "value" | "big" | "muted" | "small" | "rate" };
const TONE: Record<Line["tone"], { className: string; fill: string }> = {
  value: { className: "font-bold", fill: "hsl(var(--foreground))" },
  big: { className: "font-bold text-[15px]", fill: "hsl(var(--foreground))" },
  muted: { className: "font-bold", fill: "hsl(var(--muted-foreground))" },
  small: { className: "text-xs", fill: "hsl(var(--muted-foreground))" },
  rate: { className: "text-xs font-semibold", fill: "hsl(var(--foreground))" },
};

function Label({ x, y, lines, anchor = "start" }: { x: number; y: number; lines: Line[]; anchor?: "start" | "end" }) {
  const parts: ReactNode[] = [];
  lines.forEach((l, i) => {
    parts.push(
      <tspan key={`v${i}`} x={x} dy={i === 0 ? 0 : 16} className={TONE[l.tone].className} fill={TONE[l.tone].fill}>
        {l.value}
      </tspan>
    );
    if (l.text) {
      parts.push(
        <tspan key={`t${i}`} fill="hsl(var(--muted-foreground))">
          {` ${l.text}`}
        </tspan>
      );
    }
  });
  return (
    <text x={x} y={y} textAnchor={anchor} className="text-[13px]">
      {parts}
    </text>
  );
}

export function FunnelFlow({ f }: { f: Funnel }) {
  const { M, G, manual: m, grant: g, acted, reached } = f;
  const k = Math.min(1.1, 330 / Math.max(acted, 1));
  const H = Math.trunc(TOP + acted * k + 60 + 40 + 70 + 140);
  const outs = OUTS.filter((o) => M[o.outcome] + G[o.outcome] > 0);

  const ribbons: ReactNode[] = [];
  const nodes: ReactNode[] = [];

  // Column 0: reached
  const ha = acted * k;
  nodes.push(<Node key="n-reached" x={X0} y={TOP} h={ha} fill={FLOW.node} tip={`Reached the popup: ${fmt(reached)} vehicles`} />);
  const yS0 = TOP + ha + 24 + 40;
  nodes.push(<Node key="n-stay0" x={X0} y={yS0} h={STUB} fill={FLOW.stay} tip={`No action yet: ${fmt(f.stay)} vehicles (not to scale)`} />);
  nodes.push(
    <path key="break" d={`M${X0 - 3},${yS0 - 12} l20,-4 M${X0 - 3},${yS0 - 6} l20,-4`} stroke="hsl(var(--muted-foreground))" strokeWidth={1.5} />
  );
  nodes.push(<Label key="l-reached" x={X0} y={TOP - 30} lines={[{ value: fmt(reached), text: "reached the popup", tone: "value" }]} />);
  nodes.push(
    <Label key="l-acted" x={X1} y={TOP - 30} lines={[{ value: fmt(acted), text: `acted · ${p1(acted, reached)} of ${fmt(reached)}`, tone: "value" }]} />
  );

  // Column 1: manual / grant / no action
  const ym = TOP;
  const yg = TOP + m * k + 60;
  nodes.push(<Node key="n-m" x={X1} y={ym} h={m * k} fill={FLOW.node} tip={`Manual input: ${fmt(m)} vehicles (${pct(m, reached)} of reached)`} />);
  nodes.push(<Node key="n-g" x={X1} y={yg} h={g * k} fill={FLOW.node} tip={`Car grant upload: ${fmt(g)} vehicles (${pct(g, reached)} of reached)`} />);
  ribbons.push(<Ribbon key="r-m" x0={X0 + NW} y0={TOP} x1={X1} y1={ym} w={m * k} fill={FLOW.path} kind="in" tip={`Reached → Manual input: ${fmt(m)}`} />);
  ribbons.push(<Ribbon key="r-g" x0={X0 + NW} y0={TOP + m * k} x1={X1} y1={yg} w={g * k} fill={FLOW.path} kind="in" tip={`Reached → Car grant upload: ${fmt(g)}`} />);
  nodes.push(
    <Label key="l-m" x={X1 - 10} y={ym + (m * k) / 2 - 6} anchor="end" lines={[{ value: fmt(m), text: "Manual input", tone: "big" }, { value: `${pct(m, acted)} of those who acted`, tone: "small" }]} />
  );
  nodes.push(
    <Label key="l-g" x={X1 - 10} y={yg + (g * k) / 2 - 6} anchor="end" lines={[{ value: fmt(g), text: "Car grant upload", tone: "big" }, { value: `${pct(g, acted)} of those who acted`, tone: "small" }]} />
  );
  const yS1 = yS0 + 40;
  nodes.push(<Node key="n-stay1" x={X1} y={yS1} h={STUB} fill={FLOW.stay} tip={`No action yet: ${fmt(f.stay)} (not to scale)`} />);
  ribbons.push(<Ribbon key="r-stay" x0={X0 + NW} y0={yS0} x1={X1} y1={yS1} w={STUB} fill={FLOW.stay} kind="stay" tip={`Reached → No action yet: ${fmt(f.stay)} (band not to scale)`} />);
  const share = (n: number) => `${((100 * n) / Math.max(f.stay, 1)).toFixed(1)}%`;
  nodes.push(
    <Label
      key="l-stay"
      x={X1 + NW + 8}
      y={yS1 + STUB / 2 - 28}
      lines={[
        { value: fmt(f.stay), text: `no action yet (${pct(f.stay, reached)})`, tone: "muted" },
        { value: `${fmt(f.stayNew)} (${share(f.stayNew)}) ${f.stayLabels.new}`, tone: "small" },
        { value: `${fmt(f.stayActive)} (${share(f.stayActive)}) ${f.stayLabels.active}`, tone: "small" },
        { value: `${fmt(f.stayExpiresToday)} (${share(f.stayExpiresToday)}) ${f.stayLabels.expiresToday}`, tone: "small" },
        { value: `${fmt(f.stayExpired)} (${share(f.stayExpired)}) ${f.stayLabels.expired}`, tone: "small" },
      ]}
    />
  );

  // Column 2: outcomes
  const pos: Record<string, { y: number; h: number }> = {};
  let y = TOP;
  for (const o of outs) {
    const v = M[o.outcome] + G[o.outcome];
    const h = Math.max(v * k, 2);
    pos[o.key] = { y, h };
    nodes.push(<Node key={`n-${o.key}`} x={X2} y={y} h={h} fill={o.color} tip={`${o.label}: ${fmt(v)} vehicles`} />);
    y += Math.max(h, 8) + 30;
  }
  let om = 0;
  let og = 0;
  const inn: Record<string, number> = {};
  for (const o of outs) {
    for (const [src, cnt, ys, isM] of [
      ["Manual input", M[o.outcome], ym, true],
      ["Car grant upload", G[o.outcome], yg, false],
    ] as const) {
      if (!cnt) continue;
      const w = cnt * k;
      const base = isM ? om : og;
      const y1 = pos[o.key].y + (inn[o.key] ?? 0);
      inn[o.key] = (inn[o.key] ?? 0) + w;
      const n = isM ? m : g;
      ribbons.push(
        <Ribbon key={`r-${o.key}-${isM ? "m" : "g"}`} x0={X1 + NW} y0={ys + base} x1={X2} y1={y1} w={w} fill={o.color} kind="out" tip={`${src} → ${o.label}: ${fmt(cnt)} of ${fmt(n)} (${pct(cnt, n)})`} />
      );
      if (isM) om += w;
      else og += w;
    }
  }
  for (const o of outs) {
    const { y: yy, h } = pos[o.key];
    const v = M[o.outcome] + G[o.outcome];
    nodes.push(
      <Label
        key={`l-${o.key}`}
        x={X2 + NW + 8}
        y={o.key === "pass" ? yy + h / 2 - 4 : yy - 2}
        lines={[
          { value: fmt(v), text: `${o.label} · ${p1(v, acted)} of ${fmt(acted)}`, tone: "value" },
          { value: `Manual ${pct(M[o.outcome], m)} · Grant ${pct(G[o.outcome], g)}`, tone: "rate" },
        ]}
      />
    );
  }

  // Column 3: purchased
  if (pos.pass) {
    const { y: yp } = pos.pass;
    const b = f.bought;
    nodes.push(<Node key="n-buy" x={X3} y={yp} h={b * k} fill={FLOW.pass} tip={`Purchased: ${fmt(b)} vehicles (${pct(b, f.passed)} of passed)`} />);
    ribbons.push(<Ribbon key="r-buy" x0={X2 + NW} y0={yp} x1={X3} y1={yp} w={b * k} fill={FLOW.pass} kind="out" tip={`Passed → Purchased: ${fmt(b)}`} />);
    nodes.push(
      <Label
        key="l-buy"
        x={X3 + NW + 8}
        y={yp + 4}
        lines={[
          { value: fmt(b), text: `purchased · ${p1(b, f.passed)} of ${fmt(f.passed)} passed`, tone: "value" },
          { value: `Manual ${fmt(f.boughtManual)} of ${fmt(M.Rescued)} · Grant ${fmt(f.boughtGrant)} of ${fmt(G.Rescued)}`, tone: "small" },
        ]}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vehicle details popup funnel" className="block h-auto w-full min-w-[760px]">
        {ribbons}
        {nodes}
      </svg>
    </div>
  );
}

