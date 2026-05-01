import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { KpiCard } from "@/components/shared/KpiCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Star, Wallet, Briefcase, Activity, Phone, MapPin, Clock, MoonStar, ChevronRight, Bell } from "lucide-react";
import { IncomingJobModal } from "@/components/partner/IncomingJobModal";
import { toast } from "sonner";

export const Route = createFileRoute("/partner/")({
  component: PartnerHome,
});

function PartnerHome() {
  const { session } = useAuth();
  const data = useData();
  const nav = useNavigate();
  const partner = data.partners.find((p) => p.id === session?.partnerId)!;
  const [incoming, setIncoming] = useState<string | null>(null);

  const myBookings = useMemo(
    () => data.bookings.filter((b) => b.partnerId === partner.id),
    [data.bookings, partner.id],
  );
  const today = new Date().toDateString();
  const todayJobs = myBookings.filter((b) => new Date(b.slotStart).toDateString() === today);
  const completedToday = todayJobs.filter((b) => b.status === "COMPLETED").length;
  const earningsToday = todayJobs.filter((b) => b.status === "COMPLETED").reduce((s, b) => s + b.payout, 0);
  const next = myBookings
    .filter((b) => ["ASSIGNED","EN_ROUTE","ARRIVED","IN_PROGRESS"].includes(b.status))
    .sort((a, b) => +new Date(a.slotStart) - +new Date(b.slotStart))[0];

  // Simulated incoming job: 12s after going online, fire one pending booking
  useEffect(() => {
    if (!partner.online) return;
    const pending = data.bookings.find((b) => b.status === "PENDING" && b.city === partner.city && partner.services.includes(b.service));
    if (!pending) return;
    const t = setTimeout(() => setIncoming(pending.id), 12000);
    return () => clearTimeout(t);
  }, [partner.online, partner.city, partner.services, data.bookings]);

  const incomingBooking = incoming ? data.bookings.find((b) => b.id === incoming) : null;

  return (
    <div className="space-y-4">
      {/* Online toggle hero */}
      <Card className="overflow-hidden border-none bg-gradient-hero p-5 text-primary-foreground shadow-elevated">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest opacity-80">Status</p>
            <h2 className="mt-1 text-2xl font-bold">{partner.online ? "You're online" : "You're offline"}</h2>
            <p className="mt-1 text-sm opacity-90">
              {partner.online ? "Receiving jobs in your service area." : "Go online to start receiving jobs."}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Switch
              checked={partner.online}
              onCheckedChange={(v) => {
                data.setPartnerOnline(partner.id, v, partner.id);
                toast.success(v ? "You're online — listening for jobs" : "You're offline");
              }}
              className="data-[state=checked]:bg-white/30 data-[state=unchecked]:bg-white/20"
              aria-label="Toggle online"
            />
            {partner.online && <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider"><span className="h-2 w-2 animate-pulse-ring rounded-full bg-white" />Live</span>}
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3">
        <KpiCard label="Today's earnings" value={`₹${earningsToday.toLocaleString()}`} icon={<Wallet className="h-5 w-5" />} accent="success" />
        <KpiCard label="Jobs done" value={completedToday} hint={`of ${todayJobs.length} today`} icon={<Briefcase className="h-5 w-5" />} accent="primary" />
        <KpiCard label="Rating" value={partner.rating.toFixed(1)} hint={`${partner.jobsDone} jobs lifetime`} icon={<Star className="h-5 w-5" />} accent="warning" />
        <KpiCard label="Active job" value={next ? "1" : "—"} hint={next ? "Tap below" : "No active job"} icon={<Activity className="h-5 w-5" />} accent="teal" />
      </div>

      {/* Next booking */}
      {next ? (
        <Link to="/partner/jobs/$jobId" params={{ jobId: next.id }} className="block">
          <Card className="group overflow-hidden p-4 transition hover:shadow-elevated">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active job</p>
              <StatusBadge status={next.status} />
            </div>
            <p className="text-base font-semibold">{next.pet.name} · {next.service.replace("_", " ")}</p>
            <p className="text-sm text-muted-foreground">{next.customer.name}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5" />{new Date(next.slotStart).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
              <div className="flex items-center gap-1 text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{next.distanceKm} km</div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
              <span className="font-semibold text-success">₹{next.payout}</span>
              <span className="flex items-center gap-1 text-primary group-hover:gap-2 transition-all">Open <ChevronRight className="h-4 w-4" /></span>
            </div>
          </Card>
        </Link>
      ) : (
        <EmptyState icon={partner.online ? <Bell className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
          title={partner.online ? "Waiting for jobs…" : "You're offline"}
          description={partner.online ? "We'll ping you the moment a nearby booking comes in." : "Flip the switch above to start receiving jobs."}
        />
      )}

      {/* Recent activity */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Recent jobs</h3>
          <Link to="/partner/jobs" className="text-xs font-medium text-primary">View all</Link>
        </div>
        <div className="space-y-2">
          {myBookings.slice(0, 3).map((b) => (
            <Link to="/partner/jobs/$jobId" params={{ jobId: b.id }} key={b.id} className="block">
              <Card className="flex items-center justify-between p-3">
                <div>
                  <p className="text-sm font-medium">{b.pet.name} · {b.service.replace("_", " ")}</p>
                  <p className="text-xs text-muted-foreground">{new Date(b.slotStart).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={b.status} />
                  <span className="text-xs font-semibold">₹{b.payout}</span>
                </div>
              </Card>
            </Link>
          ))}
          {myBookings.length === 0 && (
            <EmptyState title="No jobs yet" description="Your accepted jobs will appear here." />
          )}
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={() => nav({ to: "/partner/jobs" })}>
        See all bookings <ChevronRight className="ml-1 h-4 w-4" />
      </Button>

      {incomingBooking && (
        <IncomingJobModal
          booking={incomingBooking}
          partnerId={partner.id}
          onClose={() => setIncoming(null)}
        />
      )}
    </div>
  );
}
