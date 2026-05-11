import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/mock/auth";
import { useData } from "@/mock/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, MapPin } from "lucide-react";
import { toast } from "sonner";
import type { ServiceType } from "@/mock/types";

export const Route = createFileRoute("/admin/cities")({ component: CitiesPage });

const ALL_SVC: ServiceType[] = ["GROOMING", "VET_ON_CALL", "VET_CLINIC"];

function CitiesPage() {
  const data = useData();
  const { session } = useAuth();
  const [name, setName] = useState("");
  const [stateField, setStateField] = useState("");

  const handleAdd = () => {
    if (!name.trim() || !stateField.trim()) { toast.error("City name and state are required"); return; }
    if (data.cities.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) {
      toast.error("City already exists");
      return;
    }
    data.addCity({ name: name.trim(), state: stateField.trim(), services: [...ALL_SVC] }, session!.userId);
    toast.success(`${name.trim()} added`);
    setName(""); setStateField("");
  };

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Add a new city</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div><Label>City</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hyderabad" /></div>
          <div><Label>State</Label><Input value={stateField} onChange={(e) => setStateField(e.target.value)} placeholder="e.g. Telangana" /></div>
          <Button onClick={handleAdd} className="bg-gradient-hero text-primary-foreground"><Plus className="mr-1 h-4 w-4" />Add city</Button>
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.cities.map((c) => {
          const partners = data.partners.filter((p) => p.city === c.name);
          const bookings = data.bookings.filter((b) => b.city === c.name);
          return (
            <Card key={c.name} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" />{c.name}</h3>
                  <p className="text-xs text-muted-foreground">{c.state}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{partners.length} partners · {bookings.length} bookings</p>
                </div>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => {
                  data.removeCity(c.name, session!.userId);
                  toast(`${c.name} removed`);
                }}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>

              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Services available</p>
                <div className="space-y-2">
                  {ALL_SVC.map((s) => {
                    const on = c.services.includes(s);
                    return (
                      <div key={s} className="flex items-center justify-between rounded-md border bg-muted/20 p-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">{s.replace("_"," ")}</Badge>
                        </div>
                        <Switch checked={on} onCheckedChange={() => data.toggleCityService(c.name, s, session!.userId)} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          );
        })}
        {data.cities.length === 0 && (
          <Card className="p-8 text-center text-sm text-muted-foreground md:col-span-2 xl:col-span-3">
            No cities yet. Add one above to enable bookings.
          </Card>
        )}
      </div>
    </div>
  );
}
