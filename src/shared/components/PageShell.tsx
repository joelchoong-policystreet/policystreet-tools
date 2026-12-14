import { cn } from "@/shared/utils/cn";

/**
 * The one wrapper every page inside the app uses (sidebar sits outside it).
 * Order inside: PageHeader → filters card → KPI / summary row → content cards.
 *
 * width:
 *  - "wide"    dashboards (max-w-7xl)
 *  - "default" admin lists and tables (container, 1400px max)
 *  - "narrow"  forms and settings (max-w-2xl)
 */
type PageShellProps = {
  width?: "wide" | "default" | "narrow";
  className?: string;
  children: React.ReactNode;
};

const WIDTH_CLASS: Record<NonNullable<PageShellProps["width"]>, string> = {
  wide: "max-w-7xl",
  default: "",
  narrow: "max-w-2xl",
};

export function PageShell({ width = "default", className, children }: PageShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <main className={cn("container py-8", WIDTH_CLASS[width], className)}>{children}</main>
    </div>
  );
}
