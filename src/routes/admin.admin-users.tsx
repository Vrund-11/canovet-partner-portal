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
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/admin-users")({ component: AdminUsers });

function AdminUsers() {
  const data = useData();
  const { session } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "Canovet@2026" });
  const admins = data.users.filter((u) => u.role === "admin");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.users.some((u) => u.email === form.email)) { toast.error("Email already in use"); return; }
    data.createAdminUser(form, session!.userId);
    setForm({ name: "", email: "", password: "Canovet@2026" });
    toast.success("Admin created");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <div className="mb-3 flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary" /><h2 className="text-lg font-semibold">Create admin user</h2></div>
        <form onSubmit={submit} className="space-y-3">
          <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div><Label>Initial password</Label><Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
          <Button className="w-full bg-gradient-hero text-primary-foreground" type="submit">Create admin</Button>
        </form>
      </Card>
      <Card className="p-6">
        <h2 className="mb-3 text-lg font-semibold">Admin users <Badge variant="outline" className="ml-2">{admins.length}</Badge></h2>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead><TableHead></TableHead></TableRow></TableHeader>
          <TableBody>
            {admins.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="text-sm">{u.name}</TableCell>
                <TableCell className="font-mono text-xs">{u.email}</TableCell>
                <TableCell>{u.disabled ? <Badge variant="outline" className="text-destructive border-destructive/30">Disabled</Badge> : <Badge variant="outline" className="text-success border-success/30">Active</Badge>}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" disabled={u.id === session?.userId} onClick={() => { data.toggleUserDisabled(u.id, session!.userId); }}>
                    {u.disabled ? "Enable" : "Disable"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
