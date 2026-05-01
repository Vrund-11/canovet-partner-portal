import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CanovetLogo } from "@/components/shared/CanovetLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/mock/auth";
import { ADMIN_EMAIL } from "@/mock/seed";
import { Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Canovet" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { login, loading, attemptsLeft, lockedUntil, session } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (session) navigate({ to: session.role === "admin" ? "/admin" : "/partner" });
  }, [session, navigate]);

  useEffect(() => {
    if (!lockedUntil) { setCountdown(0); return; }
    const id = setInterval(() => {
      const r = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setCountdown(r);
      if (r === 0) clearInterval(id);
    }, 250);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await login(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(`Welcome back!`);
    navigate({ to: res.role === "admin" ? "/admin" : "/partner" });
  };

  const isLocked = countdown > 0;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden bg-gradient-hero p-10 text-primary-foreground lg:block">
        <CanovetLogo className="text-primary-foreground [&_span]:text-primary-foreground" />
        <div className="mt-24 max-w-md">
          <h2 className="text-4xl font-bold leading-tight">A calmer way to run pet care.</h2>
          <p className="mt-4 text-primary-foreground/85">
            One workspace for partners and operators. Real-time job assignment, payouts, KYC and full audit trail.
          </p>
        </div>
        <div className="absolute bottom-10 left-10 right-10 grid grid-cols-3 gap-3 text-center text-xs">
          {[
            { v: "24+", l: "Active partners" },
            { v: "60+", l: "Bookings / day" },
            { v: "4.7★", l: "Avg rating" },
          ].map((s) => (
            <div key={s.l} className="rounded-xl bg-white/10 p-3 backdrop-blur">
              <div className="text-2xl font-bold">{s.v}</div>
              <div className="opacity-80">{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 lg:hidden"><CanovetLogo /></div>
          <h1 className="text-2xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Use your Canovet email and password.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" required disabled={isLocked || loading}
                value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@canovet.test" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot?</Link>
              </div>
              <div className="relative">
                <Input id="password" type={showPw ? "text" : "password"} autoComplete="current-password" required
                  disabled={isLocked || loading} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" className="pr-10" />
                <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-muted">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <Alert variant="destructive" className="border-destructive/30 bg-destructive/10 text-destructive">
                <ShieldAlert className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {isLocked && (
              <Alert className="border-warning/40 bg-warning/10">
                <AlertDescription>Account temporarily locked. Try again in {countdown}s.</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={loading || isLocked} className="w-full bg-gradient-hero text-primary-foreground shadow-elevated hover:opacity-95">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in…</> : "Sign in"}
            </Button>

            {!isLocked && attemptsLeft < 5 && (
              <p className="text-center text-xs text-muted-foreground">{attemptsLeft} attempt{attemptsLeft === 1 ? "" : "s"} remaining</p>
            )}
          </form>

          <div className="mt-8 rounded-xl border bg-muted/40 p-3 text-xs">
            <p className="mb-1 font-semibold text-foreground">Demo credentials</p>
            <ul className="space-y-0.5 text-muted-foreground">
              <li><span className="font-medium text-foreground">Admin:</span> {ADMIN_EMAIL} / Canovet@2026</li>
              <li><span className="font-medium text-foreground">Partner:</span> partner1@canovet.test / partner123</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
