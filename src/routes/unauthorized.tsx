import { createFileRoute, Link } from "@tanstack/react-router";
import { CanovetLogo } from "@/components/shared/CanovetLogo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/mock/auth";
import { ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({ meta: [{ title: "Access denied — Canovet" }] }),
  component: Unauthorized,
});

function Unauthorized() {
  const { session, logout } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-warm p-6">
      <div className="max-w-md text-center">
        <CanovetLogo className="mb-6 justify-center [&]:flex [&]:flex-col [&]:items-center [&_span]:text-foreground" />
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold">Access denied</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {session ? `Your account (${session.role}) doesn't have access to this area.` : "Your session expired or you're not signed in."}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          {session && <Button variant="outline" onClick={logout}>Sign out</Button>}
          <Link to="/login"><Button>Go to sign in</Button></Link>
        </div>
      </div>
    </div>
  );
}
