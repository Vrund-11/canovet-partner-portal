import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { Bell, Briefcase, Wallet, Info } from "lucide-react";

export const Route = createFileRoute("/partner/notifications")({
  component: NotifPage,
});

function NotifPage() {
  const { session } = useAuth();
  const data = useData();
  const events = data.audit.filter((e) =>
    e.actor === session?.userId || e.target === session?.partnerId ||
    (e.target && data.bookings.find((b) => b.id === e.target && b.partnerId === session?.partnerId))
  ).slice(0, 30);

  if (events.length === 0) {
    return <EmptyState icon={<Bell className="h-5 w-5" />} title="No notifications yet" description="Job alerts, status changes and payouts will appear here." />;
  }

  return (
    <div className="space-y-2">
      {events.map((e) => {
        const Icon = e.action.startsWith("booking") ? Briefcase : e.action.startsWith("payout") ? Wallet : Info;
        return (
          <Card key={e.id} className="flex items-start gap-3 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{e.action.replaceAll(".", " · ")}</p>
              {e.target && <p className="text-xs text-muted-foreground">Ref: {e.target}</p>}
              <p className="text-[11px] text-muted-foreground">{new Date(e.ts).toLocaleString()}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
