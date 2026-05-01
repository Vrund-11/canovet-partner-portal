import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { CanovetLogo } from "@/components/shared/CanovetLogo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/mock/auth";
import { ArrowRight, ShieldCheck, Sparkles, Stethoscope, Calendar, Wallet, Bell } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Canovet — Premium Pet Care Operations" },
      { name: "description", content: "Sign in to Canovet to manage bookings, partners, and payouts for your pet care business." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { session } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (session) {
      navigate({ to: session.role === "admin" ? "/admin" : "/partner" });
    }
  }, [session, navigate]);

  return (
    <div className="min-h-screen bg-gradient-warm">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <CanovetLogo />
        <Link to="/login">
          <Button variant="outline" className="rounded-full">Sign in</Button>
        </Link>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-2 lg:py-20">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Operations platform for modern pet-care brands
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Run grooming, vet on-call & clinic visits — <span className="bg-gradient-hero bg-clip-text text-transparent">end to end.</span>
          </h1>
          <p className="mt-4 max-w-lg text-base text-muted-foreground sm:text-lg">
            Canovet powers field partners with a mobile job console, and gives operators a real-time admin panel for bookings, payouts, KYC and disputes.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to="/login">
              <Button size="lg" className="w-full rounded-full bg-gradient-hero text-primary-foreground shadow-elevated hover:opacity-95 sm:w-auto">
                Sign in to your account <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Demo accounts: <span className="font-medium text-foreground">vrundadmin1103@gmail.com</span> · <span className="font-medium text-foreground">partner1@canovet.test</span>
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { icon: Stethoscope, title: "Service catalog", desc: "Grooming · Vet on Call · Vet Clinic", accent: "bg-primary/10 text-primary" },
            { icon: Calendar, title: "Live availability", desc: "Slot blocking and conflict warnings", accent: "bg-teal/15 text-teal" },
            { icon: Wallet, title: "Payouts & settlements", desc: "Weekly cycles, payout status", accent: "bg-success/15 text-success" },
            { icon: Bell, title: "Real-time alerts", desc: "New jobs, escalations & SLA breaches", accent: "bg-warning/20 text-warning-foreground" },
            { icon: ShieldCheck, title: "Audit trail", desc: "Tamper-evident event log for disputes", accent: "bg-info/15 text-info" },
            { icon: Sparkles, title: "RBAC", desc: "Admin, Ops, Finance roles built in", accent: "bg-accent text-accent-foreground" },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-4 shadow-soft">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${f.accent}`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold">{f.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t bg-card/40 py-6">
        <div className="mx-auto max-w-6xl px-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Canovet · Built for pet-care operators
        </div>
      </footer>
    </div>
  );
}
