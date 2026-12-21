/**
 * Outcome colours for the Vehicle Popup dashboard, from the theme tokens in src/index.css.
 * Meaning-based (like Exit Intent): passed/purchased = success, unresolved = primary,
 * motorcycle rejected = destructive, other rejections = chart-4 (gold), input paths = chart-3 (navy),
 * no action yet = border grey. Text colour on each fill is given for the bar labels.
 */
export const FLOW = {
  node: "hsl(var(--chart-3))",
  path: "hsl(var(--chart-3))",
  stay: "hsl(var(--border))",
  pass: "hsl(var(--success))",
  pend: "hsl(var(--primary))",
  moto: "hsl(var(--destructive))",
  oth: "hsl(var(--chart-4))",
} as const;

export const ON_FILL = {
  pass: "hsl(var(--success-foreground))",
  pend: "hsl(var(--primary-foreground))",
  moto: "hsl(var(--destructive-foreground))",
  oth: "hsl(var(--headline))",
} as const;

export const FLOW_LEGEND = [
  { label: "Passed / purchased", color: FLOW.pass },
  { label: "Unresolved", color: FLOW.pend },
  { label: "Rejected: motorcycle", color: FLOW.moto },
  { label: "Rejected: other reasons", color: FLOW.oth },
  { label: "No action yet (not to scale)", color: FLOW.stay },
];
