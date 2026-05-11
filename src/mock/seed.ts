import type {
  Booking, City, Complaint, Partner, Payout, Review, User, WebhookEvent,
  AuditEvent, BlockedSlot, ServiceType, JobStatus, Role,
} from "./types";

const cities = ["Mumbai", "Pune", "Bangalore", "Delhi"];
const breeds = ["Golden Retriever", "Labrador", "Beagle", "Persian", "Pug", "Indie", "Shih Tzu"];
const petNames = ["Bruno", "Luna", "Coco", "Simba", "Leo", "Milo", "Bella", "Max", "Daisy", "Rocky"];
const customerNames = ["Aarav Mehta", "Priya Shah", "Rohan Kapoor", "Ananya Iyer", "Vikram Rao", "Neha Singh", "Karan Patel", "Sara Khan"];
const partnerNames = [
  "Dr. Aanya Verma","Ravi Kulkarni","Dr. Meera Joshi","Sandeep Reddy","Dr. Kabir Nair",
  "Pooja Desai","Dr. Ishaan Gupta","Riya Malhotra","Dr. Tanvi Sharma","Aditya Bose",
  "Dr. Naina Pillai","Vivek Menon","Dr. Arjun Saxena","Sneha Pawar","Dr. Kavya Rao",
  "Manish Kohli","Dr. Rhea Bhatt","Yash Chauhan","Dr. Sahil Khanna","Divya Krishnan",
  "Dr. Aryan Dutta","Nisha Bhandari","Dr. Pranav Iyer","Ritu Ahuja"
];

const pad = (n: number, w = 4) => n.toString().padStart(w, "0");
const pick = <T,>(arr: T[], i: number) => arr[i % arr.length];
const rand = (seed: number) => {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

export const ADMIN_EMAIL = "vrundadmin1103@gmail.com";
export const ADMIN_PASSWORD = "Canovet@2026";

export function buildSeed() {
  const partners: Partner[] = partnerNames.map((name, i) => {
    const services: ServiceType[][] = [
      ["GROOMING"],
      ["VET_ON_CALL", "VET_CLINIC"],
      ["VET_ON_CALL"],
      ["GROOMING", "VET_ON_CALL"],
      ["VET_CLINIC"],
    ];
    const kyc = i < 18 ? "VERIFIED" : i < 22 ? "PENDING" : "REJECTED";
    return {
      id: `P-${pad(i + 1)}`,
      name,
      phone: `+91 9${pad(800000000 + i * 13917, 9)}`,
      email: `partner${i + 1}@canovet.test`,
      city: pick(cities, i),
      services: pick(services, i),
      rating: Math.round((4 + rand(i) * 1) * 10) / 10,
      jobsDone: Math.floor(20 + rand(i + 7) * 280),
      kyc: kyc as Partner["kyc"],
      status: kyc === "VERIFIED" ? "ACTIVE" : kyc === "PENDING" ? "PENDING" : "SUSPENDED",
      online: i < 8,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=fdba74,fed7aa,fcd34d`,
      joinedAt: new Date(Date.now() - (i + 1) * 86400000 * 12).toISOString(),
      earningsTotal: Math.floor(15000 + rand(i + 3) * 90000),
    };
  });

  const users: User[] = [
    {
      id: "U-ADMIN-1",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin",
      name: "Vrund (Admin)",
      createdAt: new Date().toISOString(),
    },
    {
      id: "U-ADMIN-2",
      email: "ops@canovet.test",
      password: "Canovet@2026",
      role: "admin",
      name: "Ops Admin",
      createdAt: new Date().toISOString(),
    },
    // Partner login accounts (one per partner, password is "partner123")
    ...partners.map((p, i) => ({
      id: `U-P-${pad(i + 1)}`,
      email: p.email,
      password: "partner123",
      role: "partner" as Role,
      name: p.name,
      partnerId: p.id,
      createdAt: p.joinedAt,
    })),
  ];

  const statuses: JobStatus[] = [
    "PENDING","ASSIGNED","EN_ROUTE","ARRIVED","IN_PROGRESS","COMPLETED","COMPLETED","COMPLETED","CANCELLED","FAILED",
  ];
  const services: ServiceType[] = ["GROOMING","VET_ON_CALL","VET_CLINIC"];
  const bookings: Booking[] = Array.from({ length: 60 }, (_, i) => {
    const status = pick(statuses, i + 3);
    const service = pick(services, i);
    const partner = status === "PENDING" || status === "FAILED" ? undefined : partners[(i * 3) % partners.length];
    const slotStart = new Date(Date.now() + (i - 25) * 3600000);
    const amount = service === "GROOMING" ? 1200 : service === "VET_ON_CALL" ? 1800 : 900;
    return {
      id: `B-${pad(i + 1)}`,
      code: `CNV${pad(20240 + i, 5)}`,
      service,
      status,
      partnerId: partner?.id,
      customer: {
        name: pick(customerNames, i),
        phone: `+91 98${pad(7600000 + i * 1337, 7)}`,
        whatsapp: `+91 98${pad(7600000 + i * 1337, 7)}`,
      },
      pet: {
        name: pick(petNames, i),
        species: i % 4 === 0 ? "Cat" : "Dog",
        breed: pick(breeds, i),
        age: `${1 + (i % 10)} yrs`,
        notes: i % 3 === 0 ? "Friendly, slightly anxious around strangers." : undefined,
        photo: `https://api.dicebear.com/7.x/shapes/svg?seed=${pick(petNames, i)}${i}`,
      },
      address: `${100 + i} Pet Lane, ${pick(cities, i)}`,
      city: pick(cities, i),
      slotStart: slotStart.toISOString(),
      slotEnd: new Date(slotStart.getTime() + 60 * 60000).toISOString(),
      amount,
      payout: Math.round(amount * 0.7),
      distanceKm: Math.round(rand(i) * 80) / 10 + 0.8,
      createdAt: new Date(slotStart.getTime() - 86400000).toISOString(),
      notes: i % 5 === 0 ? "Please ring doorbell twice." : undefined,
      failedReason: status === "FAILED" ? "No partner accepted in 5 min" : undefined,
    };
  });

  const payouts: Payout[] = partners.flatMap((p, i) =>
    Array.from({ length: 4 }, (_, k) => ({
      id: `PO-${p.id}-${k}`,
      partnerId: p.id,
      period: `Week ${30 - k}`,
      amount: Math.floor(3000 + rand(i + k) * 9000),
      status: (k === 0 && i % 11 === 0 ? "FAILED" : k === 0 ? "PENDING" : "PAID") as Payout["status"],
      date: new Date(Date.now() - k * 7 * 86400000).toISOString(),
      reference: `UTR${pad(100000 + i * 4 + k, 6)}`,
    })),
  );

  const reviews: Review[] = bookings
    .filter((b) => b.status === "COMPLETED")
    .slice(0, 12)
    .map((b, i) => ({
      id: `R-${pad(i + 1)}`,
      bookingId: b.id,
      partnerId: b.partnerId!,
      rating: 3 + (i % 3),
      text: ["Great service!", "Very professional and gentle with my pet.", "Could be more punctual."][i % 3],
      status: (["PENDING","APPROVED","APPROVED","ESCALATED"][i % 4]) as Review["status"],
      createdAt: b.slotEnd,
    }));

  const complaints: Complaint[] = bookings.slice(0, 5).map((b, i) => ({
    id: `C-${pad(i + 1)}`,
    bookingId: b.id,
    partnerId: b.partnerId,
    category: ["Late arrival", "Pet handling", "Pricing", "Communication", "Other"][i % 5],
    severity: (["LOW","MEDIUM","HIGH"][i % 3]) as Complaint["severity"],
    description: "Customer reported an issue. Please review the booking timeline and contact customer.",
    status: (["OPEN","OPEN","ESCALATED","RESOLVED","OPEN"][i % 5]) as Complaint["status"],
    createdAt: new Date(Date.now() - i * 4 * 3600000).toISOString(),
  }));

  const webhooks: WebhookEvent[] = Array.from({ length: 40 }, (_, i) => ({
    id: `WH-${pad(i + 1)}`,
    type: ["payment.captured","payment.failed","booking.created","payout.paid","payout.failed"][i % 5],
    status: (["DELIVERED","DELIVERED","DELIVERED","FAILED","RETRYING"][i % 5]) as WebhookEvent["status"],
    attempts: 1 + (i % 4),
    payload: { id: `evt_${pad(i, 6)}`, amount: 1000 + i * 13 },
    ts: new Date(Date.now() - i * 1800000).toISOString(),
  }));

  const audit: AuditEvent[] = [
    {
      id: "A-1",
      ts: new Date().toISOString(),
      actor: "system",
      actorRole: "system",
      action: "system.boot",
      meta: { note: "Mock environment initialized" },
    },
  ];

  const blocked: BlockedSlot[] = [];

  const cityList: City[] = [
    { name: "Mumbai", state: "Maharashtra", services: ["GROOMING","VET_ON_CALL","VET_CLINIC"] },
    { name: "Pune", state: "Maharashtra", services: ["GROOMING","VET_ON_CALL","VET_CLINIC"] },
    { name: "Bangalore", state: "Karnataka", services: ["GROOMING","VET_ON_CALL","VET_CLINIC"] },
    { name: "Delhi", state: "Delhi", services: ["GROOMING","VET_ON_CALL","VET_CLINIC"] },
  ];

  return { partners, users, bookings, payouts, reviews, complaints, webhooks, audit, blocked, cities: cityList };
}
