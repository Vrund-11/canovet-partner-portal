import { createFileRoute, Outlet, redirect, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/mock/auth";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";
import { CanovetLogo } from "@/components/shared/CanovetLogo";
import {
  LayoutDashboard, Briefcase, Users, UserPlus, Sprout, MapPin, CreditCard,
  Star, AlertTriangle, ShieldCheck, LogOut, ScrollText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const Route = createFileRoute("/admin")({
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem("canovet:session:v1");
      if (!raw) throw redirect({ to: "/login" });
      const s = JSON.parse(raw);
      if (s.expiresAt < Date.now()) throw redirect({ to: "/login" });
      if (s.role !== "admin") throw redirect({ to: "/unauthorized" });
    }
  },
  component: AdminLayout,
});

const items: { to: string; label: string; icon: typeof LayoutDashboard }[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/bookings", label: "Bookings", icon: Briefcase },
  { to: "/admin/partners", label: "Partners", icon: Users },
  { to: "/admin/partner-accounts", label: "Partner Accounts", icon: UserPlus },
  { to: "/admin/admin-users", label: "Admin Users", icon: ShieldCheck },
  { to: "/admin/seeding", label: "Seeding", icon: Sprout },
  { to: "/admin/cities", label: "Cities & Services", icon: MapPin },
  { to: "/admin/payments", label: "Payments & Webhooks", icon: CreditCard },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/complaints", label: "Complaints", icon: AlertTriangle },
  { to: "/admin/audit", label: "Audit Trail", icon: ScrollText },
];

function AdminLayout() {
  const { session, logout } = useAuth();
  const nav = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!session) return null;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar collapsible="icon">
          <SidebarHeader className="border-b p-3">
            <CanovetLogo size={28} />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Operations</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((it) => {
                    const active = it.to === "/admin" ? path === "/admin" : path.startsWith(it.to);
                    return (
                      <SidebarMenuItem key={it.to}>
                        <SidebarMenuButton asChild isActive={active}>
                          <Link to={it.to as string} className="flex items-center gap-2">
                            <it.icon className="h-4 w-4" />
                            <span>{it.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t p-3">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8"><AvatarFallback>{session.name.slice(0,2)}</AvatarFallback></Avatar>
              <div className="min-w-0 flex-1 text-xs">
                <p className="truncate font-semibold">{session.name}</p>
                <p className="truncate text-muted-foreground">{session.email}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { logout(); nav({ to: "/login" }); }} aria-label="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center gap-3 border-b bg-card/80 px-4 backdrop-blur">
            <SidebarTrigger />
            <div className="ml-2 text-sm font-semibold">
              {items.find((i) => (i.to === "/admin" ? path === "/admin" : path.startsWith(i.to)))?.label || "Admin"}
            </div>
            <div className="ml-auto text-xs text-muted-foreground">Signed in as <span className="font-medium text-foreground">{session.email}</span></div>
          </header>
          <main className="flex-1 overflow-auto p-6"><Outlet /></main>
        </div>
      </div>
    </SidebarProvider>
  );
}
