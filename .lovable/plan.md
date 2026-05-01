 Canovet — Single App RBAC UI with Email/Password Auth, JWT, Partner + Admin

  Build one production-style app with role-based access control for two roles:

  - Partner

  - Admin

  Do NOT use OTP, role select, or string-ID login.

  Use email + password login only.

  Authenticate with JWT session flow.

  Use refresh-token style session persistence so refresh keeps the user signed in.

  Auth rules:

  - Partner accounts are created/seated by admin and will receive their email + password directly.

  - Admin login is seeded from env/config only, with the primary admin email fixed as `vrundadmin1103@gmail.com`.

  - Admin can create additional admin accounts from the admin panel.

  - Add forgot password flow with rate limiting, cooldown UI, and reset password screen.

  - Wrong credentials, expired session, too many attempts, and reset expiry must all have clear error states.

  - After login, route users automatically based on role:

    - Partner -> `/partner/*`

    - Admin -> `/admin/*`

  - Use a shared auth context and route guards.

  - One app, one codebase, one design system.

  Brand & design:

  - Premium pet-care feel.

  - Warm orange primary, calm teal secondary, soft off-white background, clean white cards.

  - Not generic SaaS.

  - Use expressive but readable typography.

  - Add subtle gradients, soft shadows, and polished micro-interactions.

  - Use design tokens only, no hardcoded random colors in components.

  Shared foundation:

  - One shared layout system.

  - One mock API / mock data layer for UI development.

  - One audit trail system for important actions.

  - LocalStorage persistence for demo auth and mock data.

  - Simulate real-time behavior with timers where needed.

  Core auth screens:

  - Login

    - email

    - password

    - sign in button

    - forgot password link

    - loading, error, and success states

  - Forgot password

    - enter email

    - send reset link/code

    - rate-limited resend timer

    - clear cooldown UI

  - Reset password

    - new password

    - confirm password

    - validation and success state

  - Unauthorized page

    - wrong role

    - expired session

    - access denied message

  Partner app:

  Mobile-first shell with bottom nav:

  - Home

  - Jobs

  - Calendar

  - Earnings

  - Profile

  Partner screens and behavior:

  - Home dashboard

    - online/offline toggle

    - today stats

    - next booking card

    - rating, earnings, active jobs

    - offline empty state

  - Incoming job modal

    - countdown timer

    - accept and decline

    - decline reason

    - auto-timeout decline

  - Active job detail

    - pet details

    - service type

    - slot window

    - address

    - customer contact

    - call and WhatsApp actions

    - notes and instructions

  - Job status flow

    - En Route

    - Arrived

    - Start Service

    - Complete Service

    - confirmation dialogs for key actions

    - audit trail on every status change

  - Calendar

    - month/week views

    - block/unblock slots

    - recurring off-days

    - conflict warnings

  - Earnings

    - summary

    - breakdown

    - payout history

    - payout detail view

  - Notifications

    - new job

    - status update

    - payout

    - system

  - Profile

    - contact info

    - service types

    - KYC status

    - documents

    - availability settings

  - Issue reporting

    - reason

    - severity

    - description

    - sends to admin escalation queue

  Admin panel:

  Desktop-first shell with sidebar:

  - Dashboard

  - Bookings

  - Partners

  - Admin Users

  - Partner Accounts

  - Seeding

  - Cities & Services

  - Payments

  - Reviews

  - Complaints

  - Roles

  Admin screens and behavior:

  - Dashboard

    - bookings today/week

    - assignment success rate

    - failed assignments

    - avg partner response time

    - revenue

    - live activity feed

  - Partner management

    - searchable/filterable table

    - city, service, status, rating filters

    - profile drawer

    - verify/suspend/reset actions

  - Partner accounts

    - create partner login account

    - assign email and password

    - assign partner profile

    - link city and service types

    - resend credentials action

  - Admin users

    - create additional admin accounts

    - assign role and permissions

    - disable account

  - Partner seeding

    - manual create form

    - bulk CSV upload

    - validation

    - error report

    - assign city/service/slot template

  - Booking operations

    - live board by status

    - booking timeline

    - reassign partner

    - cancel with reason

    - escalate

  - Cities & services

    - slot duration

    - service windows

    - distance radius

    - preview config

  - Payments & webhooks

    - event log

    - retry state

    - payload viewer

    - reconciliation summary

  - Reviews & complaints

    - moderation queue

    - approve/reject/escalate

  - Roles & permissions

    - role matrix

    - resource/action permissions

  Mock data requirements:

  - Seed realistic partner records

  - Seed partner login credentials

  - Seed admin user records

  - Seed bookings in multiple states

  - Seed earnings, payouts, reviews, complaints, audit logs

  - Make the demo flows work without a backend

  Required demo flows:

  - Admin logs in with seeded admin email and password

  - Admin creates a partner account from panel

  - Partner logs in with email and password

  - Partner receives incoming booking, accepts it, and completes it

  - Admin reassigns a failed booking to another partner

  - Forgot password flow respects rate limiting and cooldowns

  UX requirements:

  - Loading, empty, error, and success states everywhere

  - Confirmation dialogs for destructive actions

  - Accessible focus states and keyboard navigation

  - Responsive partner mobile UI and admin desktop UI

  - Clean tables, drawers, modals, badges, and status chips

  - Add subtle animations, not excessive motion

  Technical expectations:

  - Single codebase with role-based routing

  - Shared auth provider

  - JWT/session UI states

  - Route guards by role

  - Mock data + localStorage persistence for demo mode

  - Components organized cleanly by `partner`, `admin`, and `shared`

  - Keep the UI realistic and implementation-ready

  Output:

  - A high-fidelity single-app RBAC UI

  - Email/password auth

  - JWT-style session UX

  - Partner and admin flows in one product

  - Demo-ready with realistic mock data