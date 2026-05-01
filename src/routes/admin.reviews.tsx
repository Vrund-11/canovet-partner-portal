import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Star } from "lucide-react";

export const Route = createFileRoute("/admin/reviews")({ component: ReviewsPage });

function ReviewsPage() {
  const data = useData();
  const { session } = useAuth();
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {data.reviews.map((r) => {
        const partner = data.partners.find((p) => p.id === r.partnerId);
        return (
          <Card key={r.id} className="p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold">{partner?.name || "Unknown"}</p>
              <StatusBadge status={r.status} />
            </div>
            <div className="mb-1 flex items-center gap-0.5 text-warning">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-warning" : ""}`} />)}
            </div>
            <p className="text-sm">{r.text}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => data.moderateReview(r.id, "APPROVED", session!.userId)}>Approve</Button>
              <Button size="sm" variant="outline" onClick={() => data.moderateReview(r.id, "REJECTED", session!.userId)}>Reject</Button>
              <Button size="sm" variant="outline" className="text-destructive" onClick={() => data.moderateReview(r.id, "ESCALATED", session!.userId)}>Escalate</Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
