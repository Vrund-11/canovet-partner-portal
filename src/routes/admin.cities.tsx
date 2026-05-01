import { createFileRoute } from "@tanstack/react-router";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin/cities")({ component: CitiesPage });

function CitiesPage() {
  const data = useData();
  const cities = Array.from(new Set(data.partners.map((p) => p.city)));
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {cities.map((c) => {
        const partners = data.partners.filter((p) => p.city === c);
        const bookings = data.bookings.filter((b) => b.city === c);
        return (
          <Card key={c} className="p-5">
            <h3 className="text-lg font-semibold">{c}</h3>
            <p className="text-xs text-muted-foreground">{partners.length} partners · {bookings.length} bookings</p>
            <div className="mt-3 space-y-2 text-xs">
              <Row label="Slot duration" value="60 min" />
              <Row label="Service window" value="08:00 — 21:00" />
              <Row label="Distance radius" value="12 km" />
              <div className="flex flex-wrap gap-1 pt-2">
                {(["GROOMING","VET_ON_CALL","VET_CLINIC"] as const).map((s) => <Badge key={s} variant="outline">{s.replace("_"," ")}</Badge>)}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><span className="text-muted-foreground">{label}</span><span className="font-medium">{value}</span></div>;
}
