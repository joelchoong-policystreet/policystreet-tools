# PolicyStreet Tools: brand and layout rules

Every page and component follows these rules. Paste the "Lovable Knowledge" block at the bottom into Lovable → Project settings → Knowledge so new prompts follow them too.

## Colours

All colours are theme tokens in `src/index.css`, used through Tailwind classes. Never hard-code hex values or Tailwind palette colours (`blue-500`, `indigo-600`, `green-600`…).

| Use | Class | Brand colour |
|---|---|---|
| Buttons, links, selected state, focus ring | `bg-primary`, `text-primary`, `ring` | PS Blue `#0091FF` |
| Page and card titles | `text-headline` (automatic on h1–h3) | Headline `#122545` |
| Dark accents, sidebar | `bg-brand-dark`, `bg-sidebar` | PS Dark Blue `#203570` |
| Body text | `text-foreground` | Black `#141414` |
| Secondary text | `text-muted-foreground` | Blue Grey (deepened for readability) |
| Borders, inputs | `border` (default) | Columbia Blue `#C4D2E3` |
| Light fills, hover, icon tiles | `bg-secondary`, `bg-muted` | Alice Blue `#E3EAF2` |
| Page background | `bg-background` | Sea Salt `#F7F7F7` (cards stay white) |
| Totals, success | `text-success`, `bg-success` | Pigment Green `#24A148` |
| Tags | `bg-warning text-warning-foreground` | PS Yellow `#FFD100` |
| Errors | `text-destructive` | (unchanged) |

### Charts

Use `COLORS` in `src/features/dashboard/quotation-weekday/utils/colors.ts` (or `chart-1`…`chart-4` classes). Fixed order: PS Blue, Pigment Green, Navy `#3E4E9E`, Gold `#E8AC00`. This set was checked for colour-blind separation. Rules:
- Colour follows the entity, not its position: new = blue, returning = navy, totals and sales = green.
- At most 4 series per chart. More than that goes into "Other" or a second chart.
- Every chart has a legend and a data table (gold is low-contrast on white).
- The Exit Intent dashboard keeps its own meaning-based colours (bug = red, price = amber…).
- The Vehicle Popup dashboard uses outcome colours from the theme tokens: passed / purchased = success, unresolved = primary, motorcycle rejected = destructive, other rejections = chart-4, input paths = chart-3, no action yet = border (see `src/features/dashboard/vehicle-popup/utils/colors.ts`).

## Fonts

- **Montserrat** for titles (`font-display`; h1–h3 get it automatically).
- **Open Sans** for everything else (default `font-sans`).

## Logo

Use `src/assets/policystreet-logo.svg` as it is. Don't redraw, recolour (except white on the dark sidebar) or crop it.

## Page layout

Every page inside the app uses the same structure:

```tsx
<PageShell width="wide">            {/* wide = dashboards, default = admin tables, narrow = forms */}
  <PageHeader icon={BarChart3} title="Consumer Sales" description="…" action={…} />
  <Card>…filters in one row…</Card>  {/* View filter card, mb-6 */}
  <SummaryRow …/>                     {/* KPI cards, if the page has them */}
  …content cards (charts, tables)…
</PageShell>
```

- `PageShell` (`src/shared/components/PageShell.tsx`) sets the page background, width and padding. Never write your own `min-h-screen` / `container` wrapper on a page.
- `PageHeader` (`src/shared/components/PageHeader.tsx`) is the only page title.
- The sidebar (`src/features/layout/presentation/Sidebar.tsx`) is the only navigation. Add new dashboards under the Dashboard section there and add the route in `src/App.tsx`.
- Use shadcn components from `src/components/ui` (Card, Button, Select, Table…). Don't restyle them per page.

## Lovable Knowledge (paste into Project settings → Knowledge)

> This is PolicyStreet's internal tools app. Follow docs/brand-and-layout.md for every change.
> Colours: use only the theme tokens in src/index.css through Tailwind classes (primary, headline, brand-dark, secondary, muted, border, success, warning, destructive, chart-1..4). Never hard-code hex colours or Tailwind palette colours like blue-500 or indigo-600, and never add gradients other than the login panel's.
> Fonts: titles use font-display (Montserrat), everything else Open Sans. Don't change fonts.
> Layout: every page is wrapped in PageShell (width "wide" for dashboards, "default" for admin tables, "narrow" for forms), starts with PageHeader, then a filter Card, then KPI cards, then content Cards. Navigation lives only in the existing Sidebar.
> Charts: use COLORS from utils/colors.ts, at most 4 series, colour follows the entity (new = blue, returning = navy, totals/sales = green), always with a legend and a data table.
> Logo: use src/assets/policystreet-logo.svg unchanged.
