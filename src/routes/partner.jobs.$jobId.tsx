import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useData } from "@/mock/data";
import { useAuth } from "@/mock/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ArrowLeft, Phone, MessageCircle, MapPin, Clock, PawPrint, AlertTriangle, FileText } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import type { JobStatus } from "@/mock/types";

export const Route = createFileRoute("/partner/jobs/$jobId")({
  component: JobDetail,
});

const flow: Record<JobStatus, { next?: JobStatus; label: string }> = {
  PENDING: { next: "ASSIGNED", label: "Accept" },
  ASSIGNED: { next: "EN_ROUTE", label: "Start trip (En Route)" },
  EN_ROUTE: { next: "ARRIVED", label: "I've arrived" },
  ARRIVED: { next: "IN_PROGRESS", label: "Start service" },
  IN_PROGRESS: { next: "COMPLETED", label: "Complete service" },
  COMPLETED: { label: "Completed" },
  CANCELLED: { label: "Cancelled" },
  FAILED: { label: "Failed" },
};

function JobDetail() {
  const { jobId } = Route.useParams();
  const data = useData();
  const { session } = useAuth();
  const nav = useNavigate();
  const booking = data.bookings.find((b) => b.id === jobId);
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueCat, setIssueCat] = useState("Pet handling");
  const [issueSev, setIssueSev] = useState<"LOW"|"MEDIUM"|"HIGH">("MEDIUM");
  const [issueDesc, setIssueDesc] = useState("");

  if (!booking) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm">Job not found.</p>
        <Link to="/partner/jobs"><Button variant="outline" className="mt-3">Back to jobs</Button></Link>
      </Card>
    );
  }

  const step = flow[booking.status];
  const advance = () => {
    if (!step.next) return;
    data.updateBookingStatus(booking.id, step.next, session?.userId || "partner");
    toast.success(`Status updated → ${step.next.replace("_", " ")}`);
  };

  return (
    <div className="space-y-3">
      <Link to="/partner/jobs" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </Link>

      <Card className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{booking.code}</p>
            <h2 className="text-lg font-bold">{booking.service.replace("_", " ")}</h2>
          </div>
          <StatusBadge status={booking.status} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <Stat icon={<Clock className="h-3.5 w-3.5" />}
            value={new Date(booking.slotStart).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} />
          <Stat icon={<MapPin className="h-3.5 w-3.5" />} value={`${booking.distanceKm} km`} />
        </div>
      </Card>

      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pet</p>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <PawPrint className="h-6 w-6" />
          </div>
          <div>
            <p className="font-semibold">{booking.pet.name}</p>
            <p className="text-xs text-muted-foreground">{booking.pet.species} · {booking.pet.breed} · {booking.pet.age}</p>
          </div>
        </div>
        {booking.pet.notes && (
          <p className="mt-3 rounded-lg bg-muted/40 p-2 text-xs text-muted-foreground"><FileText className="mr-1 inline h-3 w-3" />{booking.pet.notes}</p>
        )}
      </Card>

      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</p>
        <p className="font-semibold">{booking.customer.name}</p>
        <p className="text-xs text-muted-foreground">{booking.customer.phone}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={`tel:${booking.customer.phone.replace(/\s/g, "")}`}>
            <Button variant="outline" className="w-full"><Phone className="mr-1 h-4 w-4" />Call</Button>
          </a>
          <a href={`https://wa.me/${booking.customer.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="w-full text-success border-success/30"><MessageCircle className="mr-1 h-4 w-4" />WhatsApp</Button>
          </a>
        </div>
      </Card>

      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Address</p>
        <p className="text-sm">{booking.address}</p>
        <a href={`https://maps.google.com/?q=${encodeURIComponent(booking.address)}`} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="mt-3 w-full"><MapPin className="mr-1 h-4 w-4" />Open in Maps</Button>
        </a>
        {booking.notes && (
          <p className="mt-3 rounded-lg bg-warning/10 p-2 text-xs text-warning-foreground">⚠ {booking.notes}</p>
        )}
      </Card>

      {/* Audit timeline */}
      <Card className="p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Timeline</p>
        <div className="space-y-2">
          {data.audit.filter((e) => e.target === booking.id).slice(0, 6).map((e) => (
            <div key={e.id} className="flex items-start gap-2 text-xs">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <div className="flex-1">
                <p className="font-medium">{e.action}</p>
                <p className="text-muted-foreground">{new Date(e.ts).toLocaleString()} · {e.actorRole}</p>
              </div>
            </div>
          ))}
          {data.audit.filter((e) => e.target === booking.id).length === 0 && (
            <p className="text-xs text-muted-foreground">No events yet.</p>
          )}
        </div>
      </Card>

      <Dialog open={issueOpen} onOpenChange={setIssueOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full text-destructive border-destructive/30">
            <AlertTriangle className="mr-1 h-4 w-4" /> Report an issue
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Report an issue</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Category</Label>
              <Select value={issueCat} onValueChange={setIssueCat}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Pet handling","Customer behavior","Address issue","Pricing","Safety","Other"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Severity</Label>
              <Select value={issueSev} onValueChange={(v) => setIssueSev(v as typeof issueSev)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Description</Label>
              <Textarea value={issueDesc} onChange={(e) => setIssueDesc(e.target.value)} placeholder="Describe what happened" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIssueOpen(false)}>Cancel</Button>
            <Button onClick={() => {
              data.fileComplaint({ bookingId: booking.id, partnerId: booking.partnerId, category: issueCat, severity: issueSev, description: issueDesc }, session?.userId || "partner");
              toast.success("Issue submitted to ops");
              setIssueOpen(false);
              setIssueDesc("");
            }}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sticky status action */}
      {step.next && (
        <div className="fixed inset-x-0 bottom-16 z-30 px-4 pb-2 md:bottom-20">
          <div className="mx-auto max-w-md">
            {step.next === "COMPLETED" ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-full bg-gradient-hero text-primary-foreground shadow-elevated">{step.label}</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Mark service complete?</AlertDialogTitle>
                    <AlertDialogDescription>This will charge the customer and credit ₹{booking.payout} to your earnings.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Not yet</AlertDialogCancel>
                    <AlertDialogAction onClick={advance}>Yes, complete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <Button className="w-full bg-gradient-hero text-primary-foreground shadow-elevated" onClick={advance}>{step.label}</Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ icon, value }: { icon: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-muted/40 p-2 text-muted-foreground">
      {icon}<span>{value}</span>
    </div>
  );
}
