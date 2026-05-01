import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { ChevronRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/partner/jobs/")({
  component: JobsList,
});

function JobsList() {
  const { session } = useAuth();
  const data = useData();
  const [tab, setTab] = useState<"active" | "upcoming" | "completed">("active");
  const [q, setQ] = useState("");
  const mine = useMemo(
    () => data.bookings.filter((b) => b.partnerId === session?.partnerId),
    [data.bookings, session?.partnerId],
  );
  const filtered = mine.filter((b) => {
    const inTab =
      tab === "active" ? ["ASSIGNED","EN_ROUTE","ARRIVED","IN_PROGRESS"].includes(b.status)
      : tab === "upcoming" ? new Date(b.slotStart) > new Date() && b.status === "ASSIGNED"
      : ["COMPLETED","CANCELLED"].includes(b.status);
    const inQ = !q || b.pet.name.toLowerCase().includes(q.toLowerCase()) || b.customer.name.toLowerCase().includes(q.toLowerCase()) || b.code.toLowerCase().includes(q.toLowerCase());
    return inTab && inQ;
  });

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs, pets, customers" className="pl-9" />
      </div>
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">History</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="space-y-2">
        {filtered.map((b) => (
          <Link to="/partner/jobs/$jobId" params={{ jobId: b.id }} key={b.id} className="block">
            <Card className="flex items-center justify-between p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{b.pet.name} · {b.service.replace("_", " ")}</p>
                </div>
                <p className="truncate text-xs text-muted-foreground">{b.customer.name} · {b.code}</p>
                <p className="text-[11px] text-muted-foreground">{new Date(b.slotStart).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={b.status} />
                <span className="text-xs font-semibold">₹{b.payout}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Card>
          </Link>
        ))}
        {filtered.length === 0 && <EmptyState title="Nothing here" description="No jobs match these filters." />}
      </div>
    </div>
  );
}
