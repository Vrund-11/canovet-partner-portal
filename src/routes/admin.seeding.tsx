import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Sprout, FileSpreadsheet, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import type { ServiceType } from "@/mock/types";

export const Route = createFileRoute("/admin/seeding")({ component: SeedingPage });

interface Row { name: string; email: string; phone: string; city: string; services: ServiceType[]; ok: boolean; error?: string; }

function parseCsv(text: string): Row[] {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return [];
  const header = lines[0].toLowerCase().split(",").map((s) => s.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(",").map((s) => s.trim());
    const get = (k: string) => cells[header.indexOf(k)] || "";
    const services = get("services").split("|").filter(Boolean) as ServiceType[];
    const valid = ["GROOMING","VET_ON_CALL","VET_CLINIC"];
    const okSvc = services.length > 0 && services.every((s) => valid.includes(s));
    const ok = !!get("name") && !!get("email") && okSvc;
    return {
      name: get("name"), email: get("email"), phone: get("phone"), city: get("city") || "Mumbai", services,
      ok, error: !ok ? "Invalid name/email/services" : undefined,
    };
  });
}

function SeedingPage() {
  const data = useData();
  const { session } = useAuth();
  const [csv, setCsv] = useState("name,email,phone,city,services\nDr. Sample,sample1@canovet.test,+91 9000000001,Mumbai,GROOMING|VET_ON_CALL\nNew Groomer,sample2@canovet.test,+91 9000000002,Pune,GROOMING");
  const [rows, setRows] = useState<Row[]>([]);

  const preview = () => setRows(parseCsv(csv));
  const importAll = () => {
    const valid = rows.filter((r) => r.ok && !data.users.some((u) => u.email === r.email));
    valid.forEach((r) => data.createPartnerAccount({
      name: r.name, email: r.email, phone: r.phone, city: r.city, services: r.services, password: "partner123",
    }, session!.userId));
    toast.success(`Imported ${valid.length} partner accounts`);
    setRows([]); setCsv("");
  };

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <div className="mb-3 flex items-center gap-2"><Sprout className="h-5 w-5 text-primary" /><h2 className="text-lg font-semibold">Bulk partner seeding</h2></div>
        <p className="mb-3 text-sm text-muted-foreground">Paste CSV with columns: <code>name,email,phone,city,services</code> (services pipe-separated). Default password for all rows: <code>partner123</code>.</p>
        <Textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={8} className="font-mono text-xs" />
        <div className="mt-3 flex gap-2">
          <Button onClick={preview}><FileSpreadsheet className="mr-1 h-4 w-4" />Preview</Button>
          <Button variant="outline" onClick={() => { data.reseed(); toast.success("Mock data reset"); }}><RotateCcw className="mr-1 h-4 w-4" />Reset all mock data</Button>
        </div>
      </Card>

      {rows.length > 0 && (
        <Card className="p-6">
          <h3 className="mb-2 text-sm font-semibold">Preview ({rows.filter((r) => r.ok).length} valid · {rows.filter((r) => !r.ok).length} errors)</h3>
          <div className="space-y-1.5">
            {rows.map((r, i) => (
              <div key={i} className={`flex items-center justify-between rounded-md border p-2 text-xs ${r.ok ? "bg-success/5 border-success/30" : "bg-destructive/5 border-destructive/30"}`}>
                <div>
                  <p className="font-medium">{r.name} · {r.email}</p>
                  <p className="text-muted-foreground">{r.city} · {r.services.join(", ") || "no services"}</p>
                </div>
                {r.ok ? <Badge variant="outline" className="text-success border-success/30">OK</Badge>
                  : <Badge variant="outline" className="text-destructive border-destructive/30">{r.error}</Badge>}
              </div>
            ))}
          </div>
          <Button className="mt-3 bg-gradient-hero text-primary-foreground" onClick={importAll} disabled={!rows.some((r) => r.ok)}>
            Import valid rows
          </Button>
        </Card>
      )}
    </div>
  );
}
