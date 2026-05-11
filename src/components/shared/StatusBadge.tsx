import { cn } from "@/lib/utils";
import type { JobStatus, KycStatus, PayoutStatus } from "@/mock/types";

const statusMap: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "Pending", cls: "bg-warning/15 text-warning-foreground border-warning/30" },
  ASSIGNED: { label: "Assigned", cls: "bg-info/15 text-info border-info/30" },
  EN_ROUTE: { label: "En Route", cls: "bg-info/15 text-info border-info/30" },
  ARRIVED: { label: "Arrived", cls: "bg-accent text-accent-foreground border-teal/30" },
  IN_PROGRESS: { label: "In Progress", cls: "bg-primary/15 text-primary border-primary/30" },
  COMPLETED: { label: "Completed", cls: "bg-success/15 text-success border-success/30" },
  CANCELLED: { label: "Cancelled", cls: "bg-muted text-muted-foreground border-border" },
  FAILED: { label: "Failed", cls: "bg-destructive/15 text-destructive border-destructive/30" },
  VERIFIED: { label: "Verified", cls: "bg-success/15 text-success border-success/30" },
  REJECTED: { label: "Rejected", cls: "bg-destructive/15 text-destructive border-destructive/30" },
  ACTIVE: { label: "Active", cls: "bg-success/15 text-success border-success/30" },
  SUSPENDED: { label: "Inactive", cls: "bg-muted text-muted-foreground border-border" },
  BLOCKED: { label: "Blocked", cls: "bg-destructive/15 text-destructive border-destructive/30" },
  PAID: { label: "Paid", cls: "bg-success/15 text-success border-success/30" },
  DELIVERED: { label: "Delivered", cls: "bg-success/15 text-success border-success/30" },
  RETRYING: { label: "Retrying", cls: "bg-warning/15 text-warning-foreground border-warning/30" },
  APPROVED: { label: "Approved", cls: "bg-success/15 text-success border-success/30" },
  ESCALATED: { label: "Escalated", cls: "bg-destructive/15 text-destructive border-destructive/30" },
  OPEN: { label: "Open", cls: "bg-warning/15 text-warning-foreground border-warning/30" },
  RESOLVED: { label: "Resolved", cls: "bg-success/15 text-success border-success/30" },
};

export function StatusBadge({ status, className }: { status: JobStatus | KycStatus | PayoutStatus | string; className?: string }) {
  const m = statusMap[status] || { label: status, cls: "bg-muted text-muted-foreground border-border" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", m.cls, className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {m.label}
    </span>
  );
}
