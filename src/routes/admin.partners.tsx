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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Star, Shield, Ban, CheckCircle2, Power } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/partners")({ component: PartnersPage });

function PartnersPage() {
  const data = useData();
  const { session } = useAuth();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("ALL");
  const [kyc, setKyc] = useState("ALL");
  const cities = Array.from(new Set(data.partners.map((p) => p.city)));

  const rows = useMemo(() => data.partners.filter((p) => {
    const okQ = !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.email.toLowerCase().includes(q.toLowerCase());
    const okC = city === "ALL" || p.city === city;
    const okK = kyc === "ALL" || p.kyc === kyc;
    return okQ && okC && okK;
  }), [data.partners, q, city, kyc]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className="pl-9" />
        </div>
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger className="w-40"><SelectValue placeholder="City" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All cities</SelectItem>
            {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={kyc} onValueChange={setKyc}>
          <SelectTrigger className="w-40"><SelectValue placeholder="KYC" /></SelectTrigger>
          <SelectContent>
            {["ALL","VERIFIED","REJECTED"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Partner</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Services</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>KYC</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8"><AvatarImage src={p.avatar} alt={p.name} /><AvatarFallback>{p.name.slice(0,2)}</AvatarFallback></Avatar>
                    <div>
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{p.city}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {p.services.map((s) => <Badge key={s} variant="outline" className="text-[10px]">{s.replace("_"," ")}</Badge>)}
                  </div>
                </TableCell>
                <TableCell><span className="inline-flex items-center gap-1 text-xs"><Star className="h-3 w-3 fill-warning text-warning" />{p.rating}</span></TableCell>
                <TableCell><StatusBadge status={p.kyc} /></TableCell>
                <TableCell><StatusBadge status={p.status} /></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {p.kyc !== "VERIFIED" && p.status !== "BLOCKED" && (
                      <Button size="sm" variant="outline" title="Verify KYC" onClick={() => {
                        data.updatePartner(p.id, { kyc: "VERIFIED", status: "ACTIVE" }, session!.userId);
                        toast.success(`${p.name} verified`);
                      }}><CheckCircle2 className="h-3 w-3" /></Button>
                    )}
                    {p.status === "BLOCKED" ? (
                      <Button size="sm" variant="outline" title="Unblock" onClick={() => {
                        data.updatePartner(p.id, { status: "ACTIVE" }, session!.userId);
                        toast.success(`${p.name} unblocked`);
                      }}><Shield className="mr-1 h-3 w-3" />Unblock</Button>
                    ) : (
                      <>
                        {p.status === "ACTIVE" ? (
                          <Button size="sm" variant="outline" title="Deactivate" onClick={() => {
                            data.updatePartner(p.id, { status: "SUSPENDED" }, session!.userId);
                            toast(`${p.name} deactivated`);
                          }}><Power className="h-3 w-3" /></Button>
                        ) : (
                          <Button size="sm" variant="outline" title="Activate" onClick={() => {
                            data.updatePartner(p.id, { status: "ACTIVE" }, session!.userId);
                            toast.success(`${p.name} activated`);
                          }}><Power className="h-3 w-3 text-success" /></Button>
                        )}
                        <Button size="sm" variant="outline" title="Block" className="text-destructive border-destructive/30" onClick={() => {
                          data.updatePartner(p.id, { status: "BLOCKED" }, session!.userId);
                          toast(`${p.name} blocked`);
                        }}><Ban className="h-3 w-3" /></Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">No partners match.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
