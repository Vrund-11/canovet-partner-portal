import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function KpiCard({ label, value, hint, icon, accent, className }: {
  label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode;
  accent?: "primary" | "teal" | "success" | "warning" | "destructive";
  className?: string;
}) {
  const accentCls: Record<string, string> = {
    primary: "from-primary/15 to-primary/5 text-primary",
    teal: "from-teal/15 to-teal/5 text-teal",
    success: "from-success/15 to-success/5 text-success",
    warning: "from-warning/20 to-warning/5 text-warning-foreground",
    destructive: "from-destructive/15 to-destructive/5 text-destructive",
  };
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border bg-card p-4 shadow-soft", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {icon && (
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br", accentCls[accent || "primary"])}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
