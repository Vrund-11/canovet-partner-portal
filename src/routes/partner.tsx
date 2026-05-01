import { createFileRoute, Outlet, redirect, Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { PartnerTabBar } from "@/components/partner/PartnerTabBar";
import { Bell, LogOut, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/partner")({
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("canovet:session:v1");
        if (!raw) throw redirect({ to: "/login" });
        const s = JSON.parse(raw);
        if (s.expiresAt < Date.now()) throw redirect({ to: "/login" });
        if (s.role !== "partner") throw redirect({ to: "/unauthorized" });
      } catch (e) { throw e; }
    }
  },
  component: PartnerLayout,
});

function PartnerLayout() {
  const { session, logout } = useAuth();
  const data = useData();
  const nav = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const partner = data.partners.find((p) => p.id === session?.partnerId);

  const titles: Record<string, string> = {
    "/partner": "Home",
    "/partner/jobs": "My Jobs",
    "/partner/calendar": "Availability",
    "/partner/earnings": "Earnings",
    "/partner/profile": "Profile",
    "/partner/notifications": "Notifications",
  };
  const title = titles[path] || "Canovet";

  if (!session || !partner) return null;

  return (
    <div className="min-h-screen bg-gradient-warm pb-24">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-hero text-primary-foreground">
              <PawPrint className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight">{title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{partner.city} · {partner.services.join(", ")}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => nav({ to: "/partner/notifications" })}>
              <Bell className="h-5 w-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="rounded-full ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" aria-label="Account">
                  <Avatar className="h-9 w-9 border">
                    <AvatarImage src={partner.avatar} alt={partner.name} />
                    <AvatarFallback>{partner.name.slice(0,2)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="text-xs">
                  <div className="font-semibold">{partner.name}</div>
                  <div className="text-muted-foreground">{partner.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => nav({ to: "/partner/profile" })}>Profile</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={() => { logout(); nav({ to: "/login" }); }}>
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-4">
        <Outlet />
      </main>
      <PartnerTabBar />
    </div>
  );
}
