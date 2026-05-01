import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin/audit")({ component: AuditPage });

function AuditPage() {
  const data = useData();
  return (
    <Card className="p-4">
      <div className="space-y-2">
        {data.audit.map((e) => (
          <div key={e.id} className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3 text-sm">
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
            <div className="flex-1">
              <p className="font-medium">{e.action} <Badge variant="outline" className="ml-2 text-[10px]">{e.actorRole}</Badge></p>
              <p className="text-xs text-muted-foreground">{new Date(e.ts).toLocaleString()} · actor: <span className="font-mono">{e.actor}</span>{e.target ? ` · target: ${e.target}` : ""}</p>
              {e.meta && <pre className="mt-1 overflow-x-auto rounded bg-background p-2 text-[10px]">{JSON.stringify(e.meta)}</pre>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
