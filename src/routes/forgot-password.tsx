import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CanovetLogo } from "@/components/shared/CanovetLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/mock/auth";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — Canovet" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const { requestReset, resetCooldownUntil, pendingResetTokens } = useAuth();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!resetCooldownUntil) { setCooldown(0); return; }
    const id = setInterval(() => {
      setCooldown(Math.max(0, Math.ceil((resetCooldownUntil - Date.now()) / 1000)));
    }, 250);
    return () => clearInterval(id);
  }, [resetCooldownUntil]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await requestReset(email);
    setLoading(false);
    if (!res.ok) { setError(res.error); return; }
    setSubmitted(true);
  };

  const lastToken = pendingResetTokens.find((t) => t.email.toLowerCase() === email.trim().toLowerCase())?.token;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-warm p-6">
      <div className="w-full max-w-md">
        <CanovetLogo className="mb-6" />
        <div className="rounded-2xl border bg-card p-6 shadow-elevated">
          <Link to="/login" className="mb-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
          <h1 className="text-xl font-bold">Reset your password</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your account email. We'll send you a one-time reset code.
          </p>

          {!submitted ? (
            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@canovet.test" />
              </div>
              {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
              <Button type="submit" disabled={loading || cooldown > 0} className="w-full bg-gradient-hero text-primary-foreground">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</>
                  : cooldown > 0 ? `Wait ${cooldown}s` : "Send reset code"}
              </Button>
            </form>
          ) : (
            <div className="mt-5 space-y-4">
              <Alert className="border-success/30 bg-success/10">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <AlertDescription>
                  If an account exists for <strong>{email}</strong>, a reset code has been sent.
                </AlertDescription>
              </Alert>
              {lastToken && (
                <div className="rounded-xl border bg-muted/40 p-3 text-xs">
                  <p className="font-semibold text-foreground"><Mail className="mr-1 inline h-3.5 w-3.5" />Demo inbox</p>
                  <p className="mt-1 text-muted-foreground">Your reset code:</p>
                  <p className="mt-1 select-all font-mono text-base font-semibold tracking-wider text-primary">{lastToken}</p>
                </div>
              )}
              <div className="flex gap-2">
                <Link to="/reset-password" className="flex-1">
                  <Button className="w-full">I have a code</Button>
                </Link>
                <Button variant="outline" disabled={cooldown > 0} onClick={() => { setSubmitted(false); }}>
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
