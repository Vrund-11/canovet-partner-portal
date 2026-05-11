import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Shuffle, X, AlertTriangle, Lock } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import type { Booking, JobStatus } from "@/mock/types";

export const Route = createFileRoute("/admin/bookings")({ component: BookingsPage });

function BookingsPage() {
  const data = useData();
  const { session } = useAuth();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"ALL" | JobStatus>("ALL");
  const [active, setActive] = useState<Booking | null>(null);

  const filtered = useMemo(() => data.bookings.filter((b) => {
    const okQ = !q || b.code.toLowerCase().includes(q.toLowerCase()) || b.customer.name.toLowerCase().includes(q.toLowerCase()) || b.pet.name.toLowerCase().includes(q.toLowerCase());
    const okS = status === "ALL" || b.status === status;
    return okQ && okS;
  }), [data.bookings, q, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, customer, pet" className="pl-9" />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            {(["ALL","PENDING","ASSIGNED","EN_ROUTE","ARRIVED","IN_PROGRESS","COMPLETED","CANCELLED","FAILED"] as const).map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Tabs value={status === "FAILED" ? "failed" : "all"} onValueChange={(v) => setStatus(v === "failed" ? "FAILED" : "ALL")}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="failed" className="text-destructive">Failed only</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Customer / Pet</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Slot</TableHead>
              <TableHead>Partner</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((b) => {
              const partner = data.partners.find((p) => p.id === b.partnerId);
              return (
                <TableRow key={b.id} className="cursor-pointer" onClick={() => setActive(b)}>
                  <TableCell className="font-mono text-xs">{b.code}</TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{b.customer.name}</p>
                    <p className="text-xs text-muted-foreground">{b.pet.name} · {b.pet.breed}</p>
                  </TableCell>
                  <TableCell><Badge variant="outline">{b.service.replace("_", " ")}</Badge></TableCell>
                  <TableCell className="text-xs">{new Date(b.slotStart).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</TableCell>
                  <TableCell className="text-xs">{partner?.name || <span className="text-destructive">Unassigned</span>}</TableCell>
                  <TableCell><StatusBadge status={b.status} /></TableCell>
                  <TableCell className="text-right font-semibold">₹{b.amount}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setActive(b); }}>Open</Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">No bookings match these filters.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <SheetContent className="w-full max-w-md overflow-y-auto">
          {active && <BookingSheet booking={active} actor={session?.userId || "admin"} onClose={() => setActive(null)} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function BookingSheet({ booking, actor, onClose }: { booking: Booking; actor: string; onClose: () => void }) {
  const data = useData();
  const [pickedPartner, setPickedPartner] = useState<string>("");
  const [cancelReason, setCancelReason] = useState("");
  const isClosed = booking.status === "COMPLETED" || booking.status === "CANCELLED";

  const eligible = data.partners.filter(
    (p) => p.status === "ACTIVE" && p.city === booking.city && p.services.includes(booking.service) && p.id !== booking.partnerId,
  ).slice(0, 8);

  return (
    <>
      <SheetHeader>
        <SheetTitle>{booking.code} · {booking.service.replace("_", " ")}</SheetTitle>
      </SheetHeader>
      <div className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between"><span className="text-muted-foreground">Status</span><StatusBadge status={booking.status} /></div>
        <div><p className="text-xs text-muted-foreground">Customer</p><p className="font-medium">{booking.customer.name} · {booking.customer.phone}</p></div>
        <div><p className="text-xs text-muted-foreground">Pet</p><p>{booking.pet.name} · {booking.pet.breed} · {booking.pet.age}</p></div>
        <div><p className="text-xs text-muted-foreground">Address</p><p>{booking.address}</p></div>
        <div><p className="text-xs text-muted-foreground">Amount / Payout</p><p>₹{booking.amount} / ₹{booking.payout}</p></div>
        {booking.failedReason && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
            <AlertTriangle className="mr-1 inline h-3 w-3" />{booking.failedReason}
          </div>
        )}
      </div>

      {isClosed ? (
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>This booking is {booking.status.toLowerCase()} — no further actions available.</span>
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reassign to</p>
          <Select value={pickedPartner} onValueChange={setPickedPartner}>
            <SelectTrigger><SelectValue placeholder="Choose eligible partner" /></SelectTrigger>
            <SelectContent>
              {eligible.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name} · ★{p.rating} · {p.city}</SelectItem>
              ))}
              {eligible.length === 0 && <div className="px-2 py-1.5 text-xs text-muted-foreground">No eligible partners.</div>}
            </SelectContent>
          </Select>
          <Button className="w-full" disabled={!pickedPartner} onClick={() => {
            data.reassignBooking(booking.id, pickedPartner, actor);
            toast.success("Reassigned");
            onClose();
          }}>
            <Shuffle className="mr-1 h-4 w-4" /> Reassign
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full text-destructive border-destructive/30">
                <X className="mr-1 h-4 w-4" /> Cancel booking
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-sm rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                <AlertDialogDescription>Customer will be notified and refunded if charged.</AlertDialogDescription>
              </AlertDialogHeader>
              <Input placeholder="Reason" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction onClick={() => { data.cancelBooking(booking.id, cancelReason || "ops cancel", actor); toast("Booking cancelled"); onClose(); }}>Cancel booking</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </>
  );
}
