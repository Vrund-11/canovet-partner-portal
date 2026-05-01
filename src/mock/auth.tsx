import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useData } from "./data";
import type { ResetToken, Role, User } from "./types";

interface Session {
  userId: string;
  email: string;
  role: Role;
  name: string;
  partnerId?: string;
  // Mock JWT fields
  token: string;
  refreshToken: string;
  issuedAt: number;
  expiresAt: number;
}

interface AuthApi {
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: true; role: Role } | { ok: false; error: string; lockedUntil?: number }>;
  logout: () => void;
  attemptsLeft: number;
  lockedUntil: number | null;
  requestReset: (email: string) => Promise<{ ok: true; cooldownUntil: number } | { ok: false; error: string; cooldownUntil?: number }>;
  resetCooldownUntil: number | null;
  resetWithToken: (token: string, newPassword: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  pendingResetTokens: ResetToken[];
}

const AuthContext = createContext<AuthApi | null>(null);
const SESSION_KEY = "canovet:session:v1";
const ATTEMPTS_KEY = "canovet:attempts:v1";
const RESET_KEY = "canovet:resets:v1";
const SESSION_TTL = 1000 * 60 * 60; // 1 hour

function loadSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (s.expiresAt < Date.now()) return null;
    return s;
  } catch { return null; }
}

function makeToken() {
  return btoa(JSON.stringify({ r: Math.random(), t: Date.now() })).replace(/=/g, "");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const data = useData();
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [loading, setLoading] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [resetCooldownUntil, setResetCooldownUntil] = useState<number | null>(null);
  const [pendingResetTokens, setPendingResetTokens] = useState<ResetToken[]>(() => {
    try { return JSON.parse(localStorage.getItem(RESET_KEY) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "{}");
      if (a.attemptsLeft != null) setAttemptsLeft(a.attemptsLeft);
      if (a.lockedUntil) setLockedUntil(a.lockedUntil);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ attemptsLeft, lockedUntil }));
    } catch {}
  }, [attemptsLeft, lockedUntil]);

  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  }, [session]);

  useEffect(() => {
    try { localStorage.setItem(RESET_KEY, JSON.stringify(pendingResetTokens)); } catch {}
  }, [pendingResetTokens]);

  // Auto refresh session token every 30s
  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => {
      setSession((s) => s ? { ...s, expiresAt: Date.now() + SESSION_TTL, token: makeToken() } : s);
    }, 30000);
    return () => clearInterval(t);
  }, [session]);

  const login: AuthApi["login"] = useCallback(async (email, password) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);

    if (lockedUntil && Date.now() < lockedUntil) {
      return { ok: false, error: `Too many attempts. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)}s.`, lockedUntil };
    }

    const user: User | undefined = data.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!user) {
      const next = attemptsLeft - 1;
      if (next <= 0) {
        const until = Date.now() + 60_000;
        setAttemptsLeft(5);
        setLockedUntil(until);
        return { ok: false, error: "Too many failed attempts. Locked for 60 seconds.", lockedUntil: until };
      }
      setAttemptsLeft(next);
      return { ok: false, error: `Invalid email or password. ${next} attempt${next === 1 ? "" : "s"} left.` };
    }
    if (user.disabled) return { ok: false, error: "This account has been disabled. Contact support." };

    setAttemptsLeft(5);
    setLockedUntil(null);
    const now = Date.now();
    const newSession: Session = {
      userId: user.id, email: user.email, role: user.role, name: user.name, partnerId: user.partnerId,
      token: makeToken(), refreshToken: makeToken(), issuedAt: now, expiresAt: now + SESSION_TTL,
    };
    setSession(newSession);
    data.pushAudit({ actor: user.id, actorRole: user.role, action: "auth.login", meta: { email } });
    return { ok: true, role: user.role };
  }, [data, attemptsLeft, lockedUntil]);

  const logout = useCallback(() => {
    if (session) data.pushAudit({ actor: session.userId, actorRole: session.role, action: "auth.logout" });
    setSession(null);
  }, [session, data]);

  const requestReset: AuthApi["requestReset"] = useCallback(async (email) => {
    await new Promise((r) => setTimeout(r, 400));
    if (resetCooldownUntil && Date.now() < resetCooldownUntil) {
      return { ok: false, error: "Please wait before requesting another reset link.", cooldownUntil: resetCooldownUntil };
    }
    const user = data.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    // Always show success for privacy, but only generate token if real
    if (user) {
      const token = Math.random().toString(36).slice(2, 10).toUpperCase();
      setPendingResetTokens((prev) => [...prev.filter((t) => t.email !== user.email), { email: user.email, token, expiresAt: Date.now() + 15 * 60_000 }]);
      data.pushAudit({ actor: user.id, actorRole: user.role, action: "auth.reset.requested" });
    }
    const cooldown = Date.now() + 30_000;
    setResetCooldownUntil(cooldown);
    return { ok: true, cooldownUntil: cooldown };
  }, [data, resetCooldownUntil]);

  const resetWithToken: AuthApi["resetWithToken"] = useCallback(async (token, newPassword) => {
    await new Promise((r) => setTimeout(r, 400));
    const found = pendingResetTokens.find((t) => t.token === token.toUpperCase());
    if (!found) return { ok: false, error: "Invalid or unknown reset code." };
    if (found.expiresAt < Date.now()) return { ok: false, error: "Reset code has expired. Request a new one." };
    if (newPassword.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
    // Mutate the user's password directly via data.users mutation
    const user = data.users.find((u) => u.email === found.email);
    if (!user) return { ok: false, error: "Account not found." };
    user.password = newPassword; // mock mutation
    setPendingResetTokens((prev) => prev.filter((t) => t.token !== found.token));
    data.pushAudit({ actor: user.id, actorRole: user.role, action: "auth.reset.completed" });
    return { ok: true };
  }, [data, pendingResetTokens]);

  const value = useMemo<AuthApi>(() => ({
    session, loading, login, logout, attemptsLeft, lockedUntil,
    requestReset, resetCooldownUntil, resetWithToken, pendingResetTokens,
  }), [session, loading, login, logout, attemptsLeft, lockedUntil, requestReset, resetCooldownUntil, resetWithToken, pendingResetTokens]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
