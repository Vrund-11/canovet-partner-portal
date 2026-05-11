import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { ServiceType } from "@/mock/types";

export const Route = createFileRoute("/admin/partner-accounts")({ component: PartnerAccountsPage });

function PartnerAccountsPage() {
  const data = useData();
  const { session } = useAuth();
  const cities = data.cities.length > 0 ? data.cities.map((c) => c.name) : ["Mumbai","Pune","Bangalore","Delhi"];
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "Canovet@2026", city: cities[0] || "Mumbai", address: "", services: ["GROOMING"] as ServiceType[] });
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  const partnerUsers = data.users.filter((u) => u.role === "partner");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error("Fill all fields"); return; }
    if (data.users.some((u) => u.email === form.email)) { toast.error("Email already in use"); return; }
    data.createPartnerAccount({ ...form }, session!.userId);
    setCreated({ email: form.email, password: form.password });
    setForm({ ...form, name: "", email: "", phone: "", address: "" });
    toast.success("Partner account created");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <div className="mb-3 flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Create partner account</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">Seeds both a partner profile and a login account. Share the credentials with the partner over email/SMS.</p>
        <form onSubmit={submit} className="space-y-3">
          <div><Label>Full name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Initial password</Label><Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
            <div><Label>City</Label>
              <Select value={form.city} onValueChange={(v) => setForm({ ...form, city: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{Array.from(new Set(cities)).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Address</Label><Textarea rows={2} placeholder="House / street / area" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div>
            <Label>Service types</Label>
            <div className="mt-2 space-y-1.5">
              {(["GROOMING","VET_ON_CALL","VET_CLINIC"] as ServiceType[]).map((s) => (
                <label key={s} className="flex items-center gap-2 text-sm">
                  <Checkbox checked={form.services.includes(s)} onCheckedChange={(v) => {
                    setForm((f) => ({ ...f, services: v ? Array.from(new Set([...f.services, s])) : f.services.filter((x) => x !== s) }));
                  }} />
                  {s.replace("_", " ")}
                </label>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full bg-gradient-hero text-primary-foreground">Create account</Button>
        </form>
        {created && (
          <Alert className="mt-4 border-success/30 bg-success/10">
            <AlertDescription>
              <p className="font-semibold">Account created. Share these credentials:</p>
              <div className="mt-2 flex items-center gap-2 font-mono text-xs">
                <span>{created.email} / {created.password}</span>
                <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(`${created.email} / ${created.password}`); toast.success("Copied"); }}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="mb-3 text-lg font-semibold">Existing partner accounts <Badge variant="outline" className="ml-2">{partnerUsers.length}</Badge></h2>
        <div className="max-h-[480px] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead><TableHead></TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {partnerUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="text-sm">{u.name}</TableCell>
                  <TableCell className="font-mono text-xs">{u.email}</TableCell>
                  <TableCell>{u.disabled ? <Badge variant="outline" className="text-destructive border-destructive/30">Disabled</Badge> : <Badge variant="outline" className="text-success border-success/30">Active</Badge>}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => { data.toggleUserDisabled(u.id, session!.userId); toast(u.disabled ? "Enabled" : "Disabled"); }}>
                      {u.disabled ? "Enable" : "Disable"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
