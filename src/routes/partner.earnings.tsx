import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { KpiCard } from "@/components/shared/KpiCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Wallet, TrendingUp, Receipt } from "lucide-react";

export const Route = createFileRoute("/partner/earnings")({
  component: EarningsPage,
});

function EarningsPage() {
  const { session } = useAuth();
  const data = useData();
  const partnerId = session!.partnerId!;
  const myBookings = data.bookings.filter((b) => b.partnerId === partnerId && b.status === "COMPLETED");
  const myPayouts = data.payouts.filter((p) => p.partnerId === partnerId);
  const week = myBookings
    .filter((b) => +new Date(b.slotEnd) > Date.now() - 7 * 86400000)
    .reduce((s, b) => s + b.payout, 0);
  const lifetime = myBookings.reduce((s, b) => s + b.payout, 0);
  const pending = myPayouts.filter((p) => p.status === "PENDING").reduce((s, p) => s + p.amount, 0);

  const byService = ["GROOMING","VET_ON_CALL","VET_CLINIC"].map((svc) => ({
    svc,
    amount: myBookings.filter((b) => b.service === svc).reduce((s, b) => s + b.payout, 0),
  }));

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <KpiCard label="This week" value={`₹${week.toLocaleString()}`} icon={<TrendingUp className="h-5 w-5" />} accent="primary" />
        <KpiCard label="Pending" value={`₹${pending.toLocaleString()}`} icon={<Wallet className="h-5 w-5" />} accent="warning" />
      </div>

      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Lifetime</p>
        <p className="text-3xl font-bold tracking-tight bg-gradient-hero bg-clip-text text-transparent">₹{lifetime.toLocaleString()}</p>
        <p className="mt-1 text-xs text-muted-foreground">Across {myBookings.length} completed jobs</p>
      </Card>

      <Card className="p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">By service</p>
        <div className="space-y-2">
          {byService.map((row) => {
            const max = Math.max(1, ...byService.map((r) => r.amount));
            return (
              <div key={row.svc}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span>{row.svc.replace("_", " ")}</span>
                  <span className="font-semibold">₹{row.amount.toLocaleString()}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-hero transition-all" style={{ width: `${(row.amount / max) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Payout history</p>
        <div className="space-y-2">
          {myPayouts.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border bg-muted/20 p-3">
              <div>
                <p className="text-sm font-medium">{p.period}</p>
                <p className="text-[11px] text-muted-foreground">{new Date(p.date).toLocaleDateString()} · {p.reference}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">₹{p.amount.toLocaleString()}</p>
                <StatusBadge status={p.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
