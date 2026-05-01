import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/partner/calendar")({
  component: CalendarPage,
});

function CalendarPage() {
  const { session } = useAuth();
  const data = useData();
  const partnerId = session!.partnerId!;
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); return d; });

  const days = useMemo(() => {
    const first = new Date(month);
    const start = new Date(first); start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start); d.setDate(start.getDate() + i); return d;
    });
  }, [month]);

  const blocked = data.blocked.filter((b) => b.partnerId === partnerId);
  const blockedSet = new Set(blocked.map((b) => b.date));
  const myBookings = data.bookings.filter((b) => b.partnerId === partnerId);
  const bookingDates = new Set(myBookings.map((b) => new Date(b.slotStart).toDateString()));

  const toggle = (d: Date) => {
    const iso = d.toDateString();
    if (bookingDates.has(iso)) {
      toast.error("You have a booking that day — cannot block.");
      return;
    }
    if (blockedSet.has(iso)) {
      const slot = blocked.find((b) => b.date === iso)!;
      data.unblockSlot(slot.id);
      toast.success("Day unblocked");
    } else {
      data.blockSlot(partnerId, iso, "Personal");
      toast.success("Day blocked");
    }
  };

  return (
    <div className="space-y-3">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => { const d = new Date(month); d.setMonth(d.getMonth()-1); setMonth(d); }}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-base font-semibold">{month.toLocaleString([], { month: "long", year: "numeric" })}</h2>
          <Button variant="ghost" size="icon" onClick={() => { const d = new Date(month); d.setMonth(d.getMonth()+1); setMonth(d); }}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold uppercase text-muted-foreground">
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => {
            const inMonth = d.getMonth() === month.getMonth();
            const iso = d.toDateString();
            const isBlocked = blockedSet.has(iso);
            const hasBooking = bookingDates.has(iso);
            const isToday = iso === new Date().toDateString();
            return (
              <button
                key={iso}
                onClick={() => toggle(d)}
                aria-label={`${d.toDateString()}${isBlocked ? " blocked" : ""}`}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center rounded-lg text-xs transition",
                  inMonth ? "bg-card hover:bg-muted" : "bg-transparent text-muted-foreground/40",
                  isToday && "ring-2 ring-primary",
                  isBlocked && "bg-destructive/10 text-destructive line-through",
                  hasBooking && "bg-success/10 text-success",
                )}
              >
                <span>{d.getDate()}</span>
                {isBlocked && <Lock className="mt-0.5 h-2.5 w-2.5" />}
                {hasBooking && <span className="mt-0.5 h-1 w-1 rounded-full bg-success" />}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          <Badge variant="outline" className="bg-success/10 text-success border-success/30">● Booking</Badge>
          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30">🔒 Blocked</Badge>
          <Badge variant="outline">Tap a day to block / unblock</Badge>
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="mb-2 text-sm font-semibold">Blocked days</h3>
        {blocked.length === 0 ? (
          <p className="text-xs text-muted-foreground">No blocked days.</p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {blocked.map((b) => (
              <li key={b.id} className="flex items-center justify-between rounded-md border bg-muted/30 px-2 py-1.5">
                <span>{b.date} · {b.reason}</span>
                <Button variant="ghost" size="sm" onClick={() => data.unblockSlot(b.id)}>Remove</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
