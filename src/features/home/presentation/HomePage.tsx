import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Car, MessageSquareWarning } from "lucide-react";
import { PageShell } from "@/shared/components/PageShell";

const TOOLS = [
  {
    to: "/dashboard/consumer-data",
    icon: BarChart3,
    title: "Consumer Sales",
    description: "Track D2C quotations, leads, policies and revenue over time.",
  },
  {
    to: "/dashboard/exit-intent",
    icon: MessageSquareWarning,
    title: "Exit Intent",
    description: "See why customers leave the quote journey, grouped by reason.",
  },
  {
    to: "/dashboard/vehicle-popup",
    icon: Car,
    title: "Vehicle Popup",
    description: "Track vehicle details popup journeys, from manual input or car grant upload to quotes and purchases.",
  },
];

export default function HomePage() {
  return (
    <PageShell className="py-20 space-y-12">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">Welcome</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Dashboards for the PolicyStreet team.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {TOOLS.map(({ to, icon: Icon, title, description }) => (
            <Link key={to} to={to}>
              <div className="group relative h-full rounded-lg border border-border bg-card p-6 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold flex items-center gap-2">
                      <Icon className="h-6 w-6 text-primary" />
                      {title}
                    </h2>
                    <p className="text-muted-foreground">{description}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            </Link>
          ))}
        </div>
    </PageShell>
  );
}
