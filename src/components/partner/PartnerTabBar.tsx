import { Link, useRouterState } from "@tanstack/react-router";
import { Home, ListTodo, CalendarDays, Wallet, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items: { to: string; icon: typeof Home; label: string; exact?: boolean }[] = [
  { to: "/partner", icon: Home, label: "Home", exact: true },
  { to: "/partner/jobs", icon: ListTodo, label: "Jobs" },
  { to: "/partner/calendar", icon: CalendarDays, label: "Calendar" },
  { to: "/partner/earnings", icon: Wallet, label: "Earnings" },
  { to: "/partner/profile", icon: User, label: "Profile" },
];

export function PartnerTabBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:left-1/2 md:-translate-x-1/2 md:max-w-md md:rounded-t-3xl md:border-x"
      aria-label="Partner navigation"
    >
      <ul className="grid grid-cols-5">
        {items.map((it) => {
          const active = it.exact ? path === it.to : path.startsWith(it.to);
          return (
            <li key={it.to}>
              <Link
                to={it.to as string}
                className={cn(
                  "flex flex-col items-center gap-1 px-2 py-2.5 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <span className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-2xl transition",
                  active && "bg-primary/10 text-primary shadow-glow",
                )}>
                  <it.icon className="h-5 w-5" />
                </span>
                <span>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
