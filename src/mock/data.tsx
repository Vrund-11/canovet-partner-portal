import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildSeed } from "./seed";
import type {
  AuditEvent, BlockedSlot, Booking, City, Complaint, JobStatus, Partner, Payout,
  Review, User, WebhookEvent, ServiceType,
} from "./types";

interface DataState {
  partners: Partner[];
  users: User[];
  bookings: Booking[];
  payouts: Payout[];
  reviews: Review[];
  complaints: Complaint[];
  webhooks: WebhookEvent[];
  audit: AuditEvent[];
  blocked: BlockedSlot[];
  cities: City[];
}

interface DataApi extends DataState {
  setPartnerOnline: (partnerId: string, online: boolean, actor?: string) => void;
  updateBookingStatus: (bookingId: string, status: JobStatus, actor: string, meta?: Record<string, unknown>) => void;
  acceptBooking: (bookingId: string, partnerId: string) => void;
  declineBooking: (bookingId: string, partnerId: string, reason: string) => void;
  reassignBooking: (bookingId: string, newPartnerId: string, actor: string) => void;
  cancelBooking: (bookingId: string, reason: string, actor: string) => void;
  blockSlot: (partnerId: string, date: string, reason?: string) => void;
  unblockSlot: (slotId: string) => void;
  createPartnerAccount: (input: {
    name: string; email: string; password: string; phone: string; city: string; services: ServiceType[]; address?: string;
  }, actor: string) => { partner: Partner; user: User };
  addCity: (city: City, actor: string) => void;
  removeCity: (name: string, actor: string) => void;
  toggleCityService: (name: string, svc: ServiceType, actor: string) => void;
  updatePartner: (partnerId: string, patch: Partial<Partner>, actor: string) => void;
  createAdminUser: (input: { name: string; email: string; password: string }, actor: string) => User;
  toggleUserDisabled: (userId: string, actor: string) => void;
  retryWebhook: (id: string, actor: string) => void;
  fileComplaint: (input: Omit<Complaint, "id" | "createdAt" | "status">, actor: string) => void;
  moderateReview: (id: string, status: Review["status"], actor: string) => void;
  pushAudit: (e: Omit<AuditEvent, "id" | "ts">) => void;
  reseed: () => void;
}

const DataContext = createContext<DataApi | null>(null);
const STORAGE_KEY = "canovet:data:v1";

function loadInitial(): DataState {
  if (typeof window === "undefined") return buildSeed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DataState>;
      const fresh = buildSeed();
      return { ...fresh, ...parsed, cities: parsed.cities ?? fresh.cities };
    }
  } catch {}
  return buildSeed();
}

let _id = 1000;
const nid = (p: string) => `${p}-${++_id}-${Math.floor(Math.random() * 999)}`;

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(() => loadInitial());

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  const pushAudit = useCallback((e: Omit<AuditEvent, "id" | "ts">) => {
    setState((s) => ({
      ...s,
      audit: [{ id: nid("A"), ts: new Date().toISOString(), ...e }, ...s.audit].slice(0, 500),
    }));
  }, []);

  const setPartnerOnline = useCallback((partnerId: string, online: boolean, actor = "partner") => {
    setState((s) => ({
      ...s,
      partners: s.partners.map((p) => (p.id === partnerId ? { ...p, online } : p)),
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "partner", action: online ? "partner.online" : "partner.offline", target: partnerId },
        ...s.audit,
      ],
    }));
  }, []);

  const updateBookingStatus: DataApi["updateBookingStatus"] = useCallback((bookingId, status, actor, meta) => {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "partner", action: `booking.${status.toLowerCase()}`, target: bookingId, meta },
        ...s.audit,
      ],
    }));
  }, []);

  const acceptBooking: DataApi["acceptBooking"] = useCallback((bookingId, partnerId) => {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => b.id === bookingId ? { ...b, partnerId, status: "ASSIGNED" } : b),
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor: partnerId, actorRole: "partner", action: "booking.accepted", target: bookingId },
        ...s.audit,
      ],
    }));
  }, []);

  const declineBooking: DataApi["declineBooking"] = useCallback((bookingId, partnerId, reason) => {
    setState((s) => ({
      ...s,
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor: partnerId, actorRole: "partner", action: "booking.declined", target: bookingId, meta: { reason } },
        ...s.audit,
      ],
    }));
  }, []);

  const reassignBooking: DataApi["reassignBooking"] = useCallback((bookingId, newPartnerId, actor) => {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => b.id === bookingId ? { ...b, partnerId: newPartnerId, status: "ASSIGNED", failedReason: undefined } : b),
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "booking.reassigned", target: bookingId, meta: { newPartnerId } },
        ...s.audit,
      ],
    }));
  }, []);

  const cancelBooking: DataApi["cancelBooking"] = useCallback((bookingId, reason, actor) => {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => b.id === bookingId ? { ...b, status: "CANCELLED" } : b),
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "booking.cancelled", target: bookingId, meta: { reason } },
        ...s.audit,
      ],
    }));
  }, []);

  const blockSlot: DataApi["blockSlot"] = useCallback((partnerId, date, reason) => {
    setState((s) => ({
      ...s,
      blocked: [...s.blocked, { id: nid("BS"), partnerId, date, reason }],
    }));
  }, []);

  const unblockSlot: DataApi["unblockSlot"] = useCallback((slotId) => {
    setState((s) => ({ ...s, blocked: s.blocked.filter((b) => b.id !== slotId) }));
  }, []);

  const createPartnerAccount: DataApi["createPartnerAccount"] = useCallback((input, actor) => {
    const id = nid("P");
    const partner: Partner = {
      id, name: input.name, phone: input.phone, email: input.email, city: input.city,
      services: input.services, rating: 0, jobsDone: 0, kyc: "PENDING", status: "PENDING",
      online: false, avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(input.name)}`,
      joinedAt: new Date().toISOString(), earningsTotal: 0, address: input.address,
    };
    const user: User = {
      id: nid("U"), email: input.email, password: input.password, role: "partner",
      name: input.name, partnerId: id, createdAt: new Date().toISOString(),
    };
    setState((s) => ({
      ...s,
      partners: [partner, ...s.partners],
      users: [...s.users, user],
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "partner.created", target: id, meta: { email: input.email } },
        ...s.audit,
      ],
    }));
    return { partner, user };
  }, []);

  const updatePartner: DataApi["updatePartner"] = useCallback((partnerId, patch, actor) => {
    setState((s) => ({
      ...s,
      partners: s.partners.map((p) => p.id === partnerId ? { ...p, ...patch } : p),
      audit: [
        { id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "partner.updated", target: partnerId, meta: patch },
        ...s.audit,
      ],
    }));
  }, []);

  const createAdminUser: DataApi["createAdminUser"] = useCallback((input, actor) => {
    const user: User = { id: nid("U"), email: input.email, password: input.password, role: "admin", name: input.name, createdAt: new Date().toISOString() };
    setState((s) => ({
      ...s,
      users: [...s.users, user],
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "admin.created", target: user.id, meta: { email: user.email } }, ...s.audit],
    }));
    return user;
  }, []);

  const toggleUserDisabled: DataApi["toggleUserDisabled"] = useCallback((userId, actor) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) => u.id === userId ? { ...u, disabled: !u.disabled } : u),
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "user.toggleDisabled", target: userId }, ...s.audit],
    }));
  }, []);

  const retryWebhook: DataApi["retryWebhook"] = useCallback((id, actor) => {
    setState((s) => ({
      ...s,
      webhooks: s.webhooks.map((w) => w.id === id ? { ...w, status: "DELIVERED", attempts: w.attempts + 1 } : w),
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "webhook.retried", target: id }, ...s.audit],
    }));
  }, []);

  const fileComplaint: DataApi["fileComplaint"] = useCallback((input, actor) => {
    setState((s) => ({
      ...s,
      complaints: [{ id: nid("C"), createdAt: new Date().toISOString(), status: "OPEN", ...input }, ...s.complaints],
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "partner", action: "complaint.filed", target: input.bookingId }, ...s.audit],
    }));
  }, []);

  const moderateReview: DataApi["moderateReview"] = useCallback((id, status, actor) => {
    setState((s) => ({
      ...s,
      reviews: s.reviews.map((r) => r.id === id ? { ...r, status } : r),
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: `review.${status.toLowerCase()}`, target: id }, ...s.audit],
    }));
  }, []);

  const addCity: DataApi["addCity"] = useCallback((city, actor) => {
    setState((s) => s.cities.some((c) => c.name.toLowerCase() === city.name.toLowerCase()) ? s : ({
      ...s,
      cities: [...s.cities, city],
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "city.added", target: city.name }, ...s.audit],
    }));
  }, []);

  const removeCity: DataApi["removeCity"] = useCallback((name, actor) => {
    setState((s) => ({
      ...s,
      cities: s.cities.filter((c) => c.name !== name),
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "city.removed", target: name }, ...s.audit],
    }));
  }, []);

  const toggleCityService: DataApi["toggleCityService"] = useCallback((name, svc, actor) => {
    setState((s) => ({
      ...s,
      cities: s.cities.map((c) => c.name !== name ? c : {
        ...c,
        services: c.services.includes(svc) ? c.services.filter((x) => x !== svc) : [...c.services, svc],
      }),
      audit: [{ id: nid("A"), ts: new Date().toISOString(), actor, actorRole: "admin", action: "city.service.toggled", target: name, meta: { svc } }, ...s.audit],
    }));
  }, []);

  const reseed = useCallback(() => {
    const fresh = buildSeed();
    setState(fresh);
  }, []);

  const value = useMemo<DataApi>(() => ({
    ...state, setPartnerOnline, updateBookingStatus, acceptBooking, declineBooking,
    reassignBooking, cancelBooking, blockSlot, unblockSlot, createPartnerAccount,
    updatePartner, createAdminUser, toggleUserDisabled, retryWebhook, fileComplaint,
    moderateReview, pushAudit, reseed, addCity, removeCity, toggleCityService,
  }), [state, setPartnerOnline, updateBookingStatus, acceptBooking, declineBooking,
       reassignBooking, cancelBooking, blockSlot, unblockSlot, createPartnerAccount,
       updatePartner, createAdminUser, toggleUserDisabled, retryWebhook, fileComplaint,
       moderateReview, pushAudit, reseed, addCity, removeCity, toggleCityService]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
