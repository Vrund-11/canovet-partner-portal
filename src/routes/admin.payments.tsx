import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payments")({ component: PaymentsPage });

function PaymentsPage() {
  const data = useData();
  const { session } = useAuth();
  const [active, setActive] = useState<string | null>(null);
  const ev = data.webhooks.find((w) => w.id === active);

  return (
    <Card>
      <Table>
        <TableHeader><TableRow>
          <TableHead>Event</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead>Attempts</TableHead><TableHead>Time</TableHead><TableHead></TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {data.webhooks.map((w) => (
            <TableRow key={w.id}>
              <TableCell className="font-mono text-xs">{w.id}</TableCell>
              <TableCell>{w.type}</TableCell>
              <TableCell><StatusBadge status={w.status} /></TableCell>
              <TableCell>{w.attempts}</TableCell>
              <TableCell className="text-xs">{new Date(w.ts).toLocaleString()}</TableCell>
              <TableCell className="text-right">
                <Dialog open={active === w.id} onOpenChange={(o) => setActive(o ? w.id : null)}>
                  <DialogTrigger asChild><Button size="sm" variant="ghost">Payload</Button></DialogTrigger>
                  <DialogContent>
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
        </TableBody>
      </Table>
    </Card>
  );
}
