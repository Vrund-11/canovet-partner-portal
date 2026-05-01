import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CanovetLogo } from "@/components/shared/CanovetLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/mock/auth";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set new password — Canovet" }] }),
  component: ResetPage,
});

function ResetPage() {
  const { resetWithToken } = useAuth();
  const nav = useNavigate();
  const [token, setToken] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pw !== confirm) { setError("Passwords don't match."); return; }
    setLoading(true);
    const res = await resetWithToken(token, pw);
    setLoading(false);
    if (!res.ok) { setError(res.error); return; }
    setDone(true);
    toast.success("Password updated.");
    setTimeout(() => nav({ to: "/login" }), 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-warm p-6">
      <div className="w-full max-w-md">
        <CanovetLogo className="mb-6" />
        <div className="rounded-2xl border bg-card p-6 shadow-elevated">
          <Link to="/forgot-password" className="mb-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <h1 className="text-xl font-bold">Set a new password</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter the code we sent and choose a new password.</p>

          {done ? (
            <Alert className="mt-5 border-success/30 bg-success/10">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <AlertDescription>Password reset. Redirecting to sign in…</AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="token">Reset code</Label>
                <Input id="token" required value={token} onChange={(e) => setToken(e.target.value.toUpperCase())} placeholder="ABCD1234" className="font-mono tracking-wider" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw">New password</Label>
                <Input id="pw" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 8 characters" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm">Confirm password</Label>
                <Input id="confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
              {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
              <Button type="submit" disabled={loading} className="w-full bg-gradient-hero text-primary-foreground">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating…</> : "Update password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
