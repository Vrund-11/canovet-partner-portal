import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/mock/data";
import type { Booking } from "@/mock/types";
import { Clock, MapPin, PawPrint, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";

const TIMEOUT = 30;

export function IncomingJobModal({ booking, partnerId, onClose }: {
  booking: Booking; partnerId: string; onClose: () => void;
}) {
  const data = useData();
  const nav = useNavigate();
  const [left, setLeft] = useState(TIMEOUT);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (left === 0) {
      data.declineBooking(booking.id, partnerId, "auto-timeout");
      toast.warning("Job auto-declined (timeout)");
      onClose();
    }
  }, [left, booking.id, partnerId, data, onClose]);

  const pct = (left / TIMEOUT) * 100;
  const accept = () => {
    data.acceptBooking(booking.id, partnerId);
    toast.success("Job accepted");
    onClose();
    nav({ to: "/partner/jobs/$jobId", params: { jobId: booking.id } });
  };
  const confirmDecline = () => {
    data.declineBooking(booking.id, partnerId, reason || "no reason");
    toast("Job declined");
    setDeclineOpen(false);
    onClose();
  };

  return (
    <>
      <Dialog open onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-w-sm gap-0 overflow-hidden p-0">
          <div className="bg-gradient-hero p-5 text-primary-foreground">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-90">New Job Request</p>
            <h2 className="mt-1 text-xl font-bold">{booking.service.replace("_", " ")}</h2>
            <p className="text-sm opacity-90">{booking.customer.name}</p>
          </div>
          <div className="p-5">
            <div className="mb-4 flex items-center justify-center">
              <div className="relative h-24 w-24">
                <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
                  <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="6" fill="none" className="text-muted" />
                  <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round"
                    className="text-primary transition-all"
                    strokeDasharray={2 * Math.PI * 44}
                    strokeDashoffset={2 * Math.PI * 44 * (1 - pct / 100)} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold">{left}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">seconds</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border bg-muted/30 p-3 text-sm">
              <Row icon={<PawPrint className="h-4 w-4" />} label="Pet" value={`${booking.pet.name} · ${booking.pet.breed}`} />
              <Row icon={<Clock className="h-4 w-4" />} label="Slot"
                value={new Date(booking.slotStart).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} />
              <Row icon={<MapPin className="h-4 w-4" />} label="Distance" value={`${booking.distanceKm} km · ${booking.city}`} />
              <Row icon={<Wallet className="h-4 w-4" />} label="Payout" value={<span className="font-semibold text-success">₹{booking.payout}</span>} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setDeclineOpen(true)}>Decline</Button>
              <Button onClick={accept} className="bg-gradient-hero text-primary-foreground shadow-elevated">Accept</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={declineOpen} onOpenChange={setDeclineOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Decline this job?</AlertDialogTitle>
            <AlertDialogDescription>
              Tell us why so we can match you better next time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Optional: too far, busy, etc." />
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDecline} className="bg-destructive hover:bg-destructive/90">Decline</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-muted-foreground">{icon}{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
