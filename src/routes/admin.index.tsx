import { createFileRoute, Link } from "@tanstack/react-router";
import { useData } from "@/mock/data";
import { KpiCard } from "@/components/shared/KpiCard";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Briefcase, CheckCircle2, AlertCircle, Wallet, TrendingUp, Users } from "lucide-react";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const data = useData();
  const today = new Date().toDateString();
  const todayB = data.bookings.filter((b) => new Date(b.slotStart).toDateString() === today);
  const completed = data.bookings.filter((b) => b.status === "COMPLETED");
  const failed = data.bookings.filter((b) => b.status === "FAILED");
  const revenue = completed.reduce((s, b) => s + b.amount, 0);
  const successRate = data.bookings.length ? Math.round(((data.bookings.length - failed.length) / data.bookings.length) * 100) : 100;
  const activePartners = data.partners.filter((p) => p.status === "ACTIVE").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Operations Overview</h1>
        <p className="text-sm text-muted-foreground">Real-time view of bookings, partners and revenue.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Bookings today" value={todayB.length} icon={<Briefcase className="h-5 w-5" />} accent="primary" />
        <KpiCard label="Completed" value={completed.length} icon={<CheckCircle2 className="h-5 w-5" />} accent="success" />
        <KpiCard label="Failed" value={failed.length} icon={<AlertCircle className="h-5 w-5" />} accent="destructive" />
        <KpiCard label="Success rate" value={`${successRate}%`} icon={<TrendingUp className="h-5 w-5" />} accent="teal" />
        <KpiCard label="Revenue" value={`₹${revenue.toLocaleString()}`} icon={<Wallet className="h-5 w-5" />} accent="warning" />
        <KpiCard label="Active partners" value={activePartners} icon={<Users className="h-5 w-5" />} accent="primary" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Failed assignments</h2>
            <Link to="/admin/bookings" className="text-xs font-medium text-primary">Manage</Link>
          </div>
          <div className="space-y-2">
            {failed.slice(0, 5).map((b) => (
              <Link key={b.id} to="/admin/bookings" className="flex items-center justify-between rounded-lg border p-2 text-sm hover:bg-muted/40">
                <div>
                  <p className="font-medium">{b.code} · {b.service.replace("_", " ")}</p>
                  <p className="text-xs text-muted-foreground">{b.customer.name} · {b.city}</p>
                </div>
                <StatusBadge status={b.status} />
              </Link>
            ))}
            {failed.length === 0 && <p className="text-xs text-muted-foreground">No failed assignments.</p>}
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold">Live activity</h2>
          <div className="space-y-2">
            {data.audit.slice(0, 8).map((e) => (
              <div key={e.id} className="flex items-start gap-2 text-xs">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <div className="flex-1">
                  <p className="font-medium">{e.action}</p>
                  <p className="text-muted-foreground">{new Date(e.ts).toLocaleString()} · {e.actorRole}{e.target ? ` · ${e.target}` : ""}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
