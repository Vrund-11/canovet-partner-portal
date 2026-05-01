import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin/complaints")({ component: ComplaintsPage });

function ComplaintsPage() {
  const data = useData();
  return (
    <div className="space-y-3">
      {data.complaints.map((c) => {
        const b = data.bookings.find((x) => x.id === c.bookingId);
        return (
          <Card key={c.id} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{c.category}</p>
                <p className="text-xs text-muted-foreground">{b?.code} · {b?.customer.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={c.severity === "HIGH" ? "text-destructive border-destructive/30" : c.severity === "MEDIUM" ? "text-warning-foreground border-warning/30" : ""}>{c.severity}</Badge>
                <StatusBadge status={c.status} />
              </div>
            </div>
            <p className="mt-2 text-sm">{c.description}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{new Date(c.createdAt).toLocaleString()}</p>
          </Card>
        );
      })}
      {data.complaints.length === 0 && <p className="text-sm text-muted-foreground">No complaints filed.</p>}
    </div>
  );
}
