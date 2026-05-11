import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LogOut, Phone, Mail, MapPin, Star, Briefcase } from "lucide-react";
import { toast } from "sonner";
import type { ServiceType } from "@/mock/types";

export const Route = createFileRoute("/partner/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { session, logout } = useAuth();
  const data = useData();
  const nav = useNavigate();
  const partner = data.partners.find((p) => p.id === session!.partnerId)!;
  const allSvc: ServiceType[] = ["GROOMING","VET_ON_CALL","VET_CLINIC"];

  return (
    <div className="space-y-3">
      <Card className="overflow-hidden p-0">
        <div className="bg-gradient-hero p-5 text-primary-foreground">
          <div className="flex items-center gap-3">
            <Avatar className="h-16 w-16 border-2 border-white/40">
              <AvatarImage src={partner.avatar} alt={partner.name} />
              <AvatarFallback>{partner.name.slice(0,2)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold">{partner.name}</h2>
              <p className="text-xs opacity-90 flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-white" />{partner.rating} · {partner.jobsDone} jobs</p>
            </div>
          </div>
        </div>
        <div className="space-y-2 p-4 text-sm">
          <Row icon={<Mail className="h-4 w-4" />} v={partner.email} />
          <Row icon={<Phone className="h-4 w-4" />} v={partner.phone} />
          <Row icon={<MapPin className="h-4 w-4" />} v={partner.city} />
        </div>
      </Card>

      <Card className="p-4">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Service catalog</p>
        <p className="mb-3 text-xs text-muted-foreground">Services are configured by Canovet ops. Contact support to add or remove a service.</p>
        <div className="space-y-2">
          {allSvc.map((s) => {
            const on = partner.services.includes(s);
            return (
              <div key={s} className={`flex items-center justify-between rounded-lg border p-3 ${on ? "bg-primary/5 border-primary/20" : "bg-muted/20"}`}>
                <div className="flex items-center gap-2">
                  <Briefcase className={`h-4 w-4 ${on ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-sm font-medium ${on ? "" : "text-muted-foreground"}`}>{s.replace("_", " ")}</span>
                </div>
                {on
                  ? <Badge variant="outline" className="border-success/30 text-success">Active</Badge>
                  : <Badge variant="outline" className="text-muted-foreground">Not assigned</Badge>}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">KYC & Documents</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Identity verification</p>
            <p className="text-xs text-muted-foreground">Government ID, address proof, qualifications</p>
          </div>
          <StatusBadge status={partner.kyc} />
        </div>
        {partner.kyc !== "VERIFIED" && (
          <Button variant="outline" className="mt-3 w-full">Re-upload documents</Button>
        )}
      </Card>

      <Button variant="outline" className="w-full text-destructive border-destructive/30"
        onClick={() => { logout(); nav({ to: "/login" }); toast.success("Signed out"); }}>
        <LogOut className="mr-2 h-4 w-4" /> Sign out
      </Button>
    </div>
  );
}

function Row({ icon, v }: { icon: React.ReactNode; v: string }) {
  return <div className="flex items-center gap-2 text-muted-foreground"><span className="text-foreground/70">{icon}</span><span className="text-foreground">{v}</span></div>;
}
