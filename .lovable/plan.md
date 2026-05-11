## Scope
Targeted UI/UX fixes across the partner app and admin panel. No backend changes (still mock data).

---

## 1. Partner — Job detail (`src/routes/partner.jobs.$jobId.tsx`)

- **Sticky action button hidden behind bottom nav**: increase its bottom offset so it floats clearly above the partner tab bar (raise from `bottom-16` to `bottom-20` / `bottom-24`, and add bottom padding to the page wrapper so the last card isn't covered).
- **Complete service confirmation popup**: make the `AlertDialogContent` narrower with a larger border radius (`rounded-2xl`, `max-w-sm`) so it doesn't span full width on tablet.
- **Toast size**: bump the global Sonner toaster to a larger size (richer text, padding) via the `<Toaster />` config in the root layout.

## 2. Partner — Profile (`src/routes/partner.profile.tsx`)

- **Service catalog becomes read-only**: replace the `Switch` toggles with a plain list of badges showing the services the admin has assigned. Add a hint line: "Services are configured by Canovet ops. Contact support to add a new service."
- Remove the `toggleSvc` handler.

## 3. Admin — Bookings sheet (`src/routes/admin.bookings.tsx`)

- **Close (X) not working**: the Sheet currently uses `active` state on each row's `SheetTrigger`, which conflicts with the built-in `SheetClose`. Lift the Sheet out of the table row, drive it from a single `active` state, and rely on `onOpenChange` so the top-right X closes it cleanly.
- **Hide reassign/cancel for completed/cancelled bookings**: in `BookingSheet`, only render the "Reassign to" + "Cancel booking" section when `booking.status` is not in `["COMPLETED", "CANCELLED"]`. Show a small note instead ("This booking is closed — no further actions available.").
- **Remove the Audit timeline block** from the sheet entirely.

## 4. Admin — Partners (`src/routes/admin.partners.tsx`)

- **Status actions**: replace the current suspend/verify icon row with two clear controls based on current status:
  - If `status === "ACTIVE"`: show "Deactivate" and "Block" buttons.
  - If `status === "SUSPENDED"` (deactivated): show "Activate" and "Block".
  - If `status === "BLOCKED"`: show "Unblock" only.
- **Add `BLOCKED` to partner status** in `src/mock/types.ts` (`"ACTIVE" | "SUSPENDED" | "BLOCKED" | "PENDING"`).
- **KYC filter**: change options to only `ALL | VERIFIED | REJECTED` (drop `PENDING`). Place this filter directly after the city filter (already positioned there — keep order, just update options).

## 5. Admin — Partner accounts (`src/routes/admin.partner-accounts.tsx`)

- **Add Address field** to the create-partner form (textarea, optional). Persist it on the partner record.
- Extend `Partner` type with optional `address?: string` and update `createPartnerAccount` in `src/mock/data.tsx` to store it.

## 6. Admin — Cities & Services (`src/routes/admin.cities.tsx`)

- Convert the page into two managed lists:
  - **Cities**: list current cities with an "Add city" inline form (name + state). New cities feed the dropdowns in partner-accounts and seeding.
  - **Services per city**: under each city card, list the three services (GROOMING / VET_ON_CALL / VET_CLINIC) with a toggle to enable/disable that service in that city.
- Store cities and city-service map in the data store. Add to `DataState`:
  - `cities: { name: string; state: string; services: ServiceType[] }[]`
  - Actions: `addCity`, `removeCity`, `toggleCityService`.
- Seed initial cities from the existing partner cities + a few defaults (Mumbai, Pune, Bangalore, Delhi).
- Use the cities list as source for the city dropdown in partner-accounts (replacing the ad-hoc `Array.from(new Set(...))`).

## 7. Admin — Payments & Webhooks (`src/routes/admin.payments.tsx`)

- Add a search bar (matches event id and type).
- Add filter dropdowns:
  - Status: `ALL | DELIVERED | FAILED | RETRYING`
  - Type: derived from unique webhook `type` values.
- Wire filters above the table; existing table/dialog stay the same.

## 8. Global — Toaster size (`src/routes/__root.tsx`)

Update the existing `<Toaster />` from sonner with `toastOptions={{ classNames: { toast: "text-sm py-4 px-5 rounded-xl" } }}` and `position="top-center"` (or keep current position, just bigger). This addresses the "toast is small" complaint.

---

## Technical notes

- `Partner.status` becomes `"ACTIVE" | "SUSPENDED" | "BLOCKED" | "PENDING"`. `StatusBadge` already handles unknown statuses — add a `BLOCKED` color mapping (destructive).
- City management is mock-only; persisted via the existing localStorage data store. No new routes added.
- No changes to partner-side bottom nav itself — only the sticky action raises above it.
- Reassign-eligible partner list in `BookingSheet` continues to filter on `status === "ACTIVE"` (already excludes blocked).

## Out of scope

- No changes to admin sidebar / nav.
- No backend / real auth — all data still local.
- Audit trail page (`/admin/audit`) itself stays; only the in-sheet timeline block on bookings is removed (you said "remove audit trail fully" but the route is a separate dashboard — confirm if you want the whole `/admin/audit` route removed too; default is to keep it).
