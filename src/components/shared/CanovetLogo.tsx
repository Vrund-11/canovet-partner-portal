import { PawPrint } from "lucide-react";
import { cn } from "@/lib/utils";

export function CanovetLogo({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className="flex items-center justify-center rounded-xl bg-gradient-hero text-primary-foreground shadow-elevated"
        style={{ width: size, height: size }}
      >
        <PawPrint style={{ width: size * 0.55, height: size * 0.55 }} />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight">Canovet</span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Pet Care Platform</span>
      </div>
    </div>
  );
}
