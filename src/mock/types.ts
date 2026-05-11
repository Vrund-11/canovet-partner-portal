// Canovet mock types
export type Role = "admin" | "partner";
export type ServiceType = "GROOMING" | "VET_ON_CALL" | "VET_CLINIC";
export type JobStatus =
  | "PENDING"
  | "ASSIGNED"
  | "EN_ROUTE"
  | "ARRIVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "FAILED";
export type KycStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type PayoutStatus = "PENDING" | "PAID" | "FAILED";

export interface User {
  id: string;
  email: string;
  password: string; // mock only
  role: Role;
  name: string;
  partnerId?: string;
  disabled?: boolean;
  createdAt: string;
}

export interface Partner {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  services: ServiceType[];
  rating: number;
  jobsDone: number;
  kyc: KycStatus;
  status: "ACTIVE" | "SUSPENDED" | "BLOCKED" | "PENDING";
  online: boolean;
  avatar: string;
  joinedAt: string;
  earningsTotal: number;
  address?: string;
}

export interface City {
  name: string;
  state: string;
  services: ServiceType[];
}

export interface Pet {
  name: string;
  species: "Dog" | "Cat";
  breed: string;
  age: string;
  notes?: string;
  photo?: string;
}

export interface Customer {
  name: string;
  phone: string;
  whatsapp?: string;
}

export interface Booking {
  id: string;
  code: string;
  service: ServiceType;
  status: JobStatus;
  partnerId?: string;
  customer: Customer;
  pet: Pet;
  address: string;
  city: string;
  slotStart: string;
  slotEnd: string;
  amount: number;
  payout: number;
  distanceKm: number;
  createdAt: string;
  notes?: string;
  failedReason?: string;
}

export interface Payout {
  id: string;
  partnerId: string;
  period: string;
  amount: number;
  status: PayoutStatus;
  date: string;
  reference: string;
}

export interface Review {
  id: string;
  bookingId: string;
  partnerId: string;
  rating: number;
  text: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED";
  createdAt: string;
}

export interface Complaint {
  id: string;
  bookingId: string;
  partnerId?: string;
  category: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  description: string;
  status: "OPEN" | "RESOLVED" | "ESCALATED";
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  ts: string;
  actor: string;
  actorRole: Role | "system";
  action: string;
  target?: string;
  meta?: Record<string, unknown>;
}

export interface WebhookEvent {
  id: string;
  type: string;
  status: "DELIVERED" | "FAILED" | "RETRYING";
  attempts: number;
  payload: Record<string, unknown>;
  ts: string;
}

export interface BlockedSlot {
  id: string;
  partnerId: string;
  date: string; // ISO date
  reason?: string;
}

export interface ResetToken {
  email: string;
  token: string;
  expiresAt: number;
}
