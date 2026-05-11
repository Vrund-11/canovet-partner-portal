import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RotateCw, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payments")({ component: PaymentsPage });

function PaymentsPage() {
  const data = useData();
  const { session } = useAuth();
  const [active, setActive] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");

  const types = useMemo(() => Array.from(new Set(data.webhooks.map((w) => w.type))), [data.webhooks]);

  const rows = useMemo(() => data.webhooks.filter((w) => {
    const okQ = !q || w.id.toLowerCase().includes(q.toLowerCase()) || w.type.toLowerCase().includes(q.toLowerCase());
    const okS = statusFilter === "ALL" || w.status === statusFilter;
    const okT = typeFilter === "ALL" || w.type === typeFilter;
    return okQ && okS && okT;
  }), [data.webhooks, q, statusFilter, typeFilter]);

  const ev = data.webhooks.find((w) => w.id === active);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search event id or type" className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            {["ALL","DELIVERED","FAILED","RETRYING"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All types</SelectItem>
            {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader><TableRow>
            <TableHead>Event</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead>Attempts</TableHead><TableHead>Time</TableHead><TableHead></TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.map((w) => (
              <TableRow key={w.id}>
                <TableCell className="font-mono text-xs">{w.id}</TableCell>
                <TableCell>{w.type}</TableCell>
                <TableCell><StatusBadge status={w.status} /></TableCell>
                <TableCell>{w.attempts}</TableCell>
                <TableCell className="text-xs">{new Date(w.ts).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Dialog open={active === w.id} onOpenChange={(o) => setActive(o ? w.id : null)}>
                    <DialogTrigger asChild><Button size="sm" variant="ghost">Payload</Button></DialogTrigger>
                    <DialogContent className="rounded-2xl">
                      <DialogHeader><DialogTitle>{w.type} · {w.id}</DialogTitle></DialogHeader>
                      <pre className="max-h-80 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(ev?.payload || w.payload, null, 2)}</pre>
                      {w.status !== "DELIVERED" && (
                        <Button onClick={() => { data.retryWebhook(w.id, session!.userId); toast.success("Retried"); }}>
                          <RotateCw className="mr-1 h-4 w-4" /> Retry delivery
                        </Button>
                      )}
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">No webhook events match these filters.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
