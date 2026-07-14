# Account, RBAC, and Dashboard Implementation Plan

This plan is based on the repository as inspected on 2026-07-14. It preserves the current React/Vite frontend, Express route-controller-service backend, Prisma/PostgreSQL data layer, cookie JWT session, and existing operational models.

## Phase 0 — Discovered architecture and allowed patterns

- Backend composition: copy the route → controller → service → Prisma pattern from `backend/src/routes/productRequests.js`, `controllers/productRequestController.js`, and `services/productRequestService.js`.
- Authentication: extend `backend/src/middleware/auth.js` and the HttpOnly cookie flow in `controllers/authController.js`; do not introduce a second auth system or localStorage tokens.
- Validation: reuse `middleware/validate.js` and Zod schemas, but controllers must consume `req.validatedBody` so stripped/validated data is authoritative.
- Pagination: reuse the `take: limit + 1` cursor envelope in `productRequestService.getAll`, adding stable ordering and bounded limits.
- Frontend session state: reuse the single `AuthProvider` in `frontend/src/context/AuthContext.jsx` and the credentialed API client in `services/api.js`.
- Frontend UI: reuse `components/ui/{button,card,badge,input,skeleton,data-table,page-header}.jsx`, the responsive list pattern in `pages/portal/ClientRequestsPage.jsx`, and dashboard skeleton patterns in `pages/dashboard/DashboardPage.jsx`.
- Queue workflow: reuse job descriptors in `backend/src/jobs/emailJobs.js` and worker dispatch in `workers/emailWorker.js`; development must report queued/logged delivery rather than claim email was sent.
- Guards: no invented Prisma APIs, no role supplied by public registration, no email-only ownership, no CLIENT access to staff endpoints, no fake metrics/notifications, and no internal notes in client responses.

## Phase 1 — Schema and migration foundation

Implement `EXECUTIVE`, `AccountStatus`, `ClientType`, a one-to-one `ClientProfile` linked to `User`, optional `User` linkage from `Customer` and `Farmer`, direct ProductRequest ownership, invitation tokens, notification metadata, and actor relations for request activity/audits. Keep Customer as the CRM/business record and ClientProfile as authenticated account classification; link them instead of duplicating them.

Verification: `prisma format`, `prisma validate`, `prisma generate`, inspect generated SQL for additive/backfilled-safe changes.

Guards: do not delete operational models, do not make existing nullable relations required without a backfill, never store invitation plaintext tokens.

## Phase 2 — Authentication and public client registration

Extend the existing auth service for adaptive CLIENT registration, backend-forced `role: CLIENT`, account status enforcement, safe cookie helpers, profile-enriched `/auth/me`, and transactional User + ClientProfile + Customer creation. Update the RHF/Zod registration UI for FARMER, COOPERATIVE, PACKHOUSE, EXPORTER, AGRIBUSINESS, and OTHER.

Verification: API tests proving malicious roles are ignored/rejected, each client type is stored correctly, inactive accounts cannot log in, and client login returns to a safe previous public page or `/`.

Guards: no public staff role selector, no precise home address, no JWT returned to browser JSON when cookie auth succeeds.

## Phase 3 — Central RBAC and backend route protection

Create a centralized permission map and `authorizePermissions` middleware while retaining `authorize` for narrow compatibility. Apply staff permissions to every internal list/detail/mutation endpoint and make `/dashboard` reject CLIENT. Add a `/forbidden` UX route.

Verification: matrix tests for all seven roles with explicit 401 versus 403 assertions.

Guards: hiding links is not authorization; EXECUTIVE is view-only for operational mutations and cannot manage roles.

## Phase 4 — Ownership-safe client account API

Add `/api/v1/account/profile`, `/requests`, `/requests/:id`, and `/notifications`. Bind authenticated public requests to the user/client profile and expose only client-safe request fields/timeline events. Keep public anonymous request submission working.

Verification: two-client integration tests proving own-request access succeeds and cross-client ID access returns 404/403 without leaking existence; internal notes are absent.

Guards: no name/email query parameter used as authorization and no assigned-staff/private-note fields returned.

## Phase 5 — Common profile circle and account shell

Convert the current custom dropdown to the existing Radix/shadcn dropdown primitive, support avatar URL then initials, and render role-specific menu entries. Create a branded lightweight `/account/*` layout separate from `DashboardLayout`.

Verification: keyboard/escape/click-outside behavior; correct menus for CLIENT, staff, EXECUTIVE, and ADMIN; 320px viewport check.

Guards: clients never receive the staff sidebar or “Open Dashboard”.

## Phase 6 — Client account pages

Create `/account`, `/account/profile`, `/account/requests`, `/account/requests/:id`, and `/account/notifications` using real APIs, skeletons, retryable errors, meaningful empty states, filters, cursor pagination, and responsive cards/tables.

Verification: authenticated client flow from profile circle through own request detail and profile update; direct route access guards.

Guards: no fake analytics, orders, notifications, or nonfunctional controls.

## Phase 7 — Classified responsive staff dashboard shell

Replace the flat sidebar with role-filtered groups (Workspace, Operations, Supply Network, Insights, Administration), active states, icons, persistent desktop sidebar, and functional mobile Sheet-like navigation. Standardize `DashboardPageHeader` and bottom profile identity.

Verification: role snapshot/navigation assertions and viewport checks at 320, 375, 430, 768, 1024, 1440, and 1920.

Guards: no empty group headings and no unauthorized action rendered.

## Phase 8 — Role-aware overview dashboards

Implement backend `dashboardService.getOverview(user)` variants for ADMIN, EXECUTIVE, OPERATIONS, QUALITY_CONTROL, SALES, and IMPACT_MANAGER. Render only decision-relevant real metrics and role-appropriate recent work.

Verification: service/API tests for metric shape and permission constraints; CLIENT receives 403.

Guards: no frontend aggregation from unrestricted raw datasets and no fabricated trends.

## Phase 9 — Operational pages, filters, and pagination

Standardize dashboard tables on reusable server-backed search/filter/cursor controls and role-aware row actions. Add missing detail/update endpoints only where required by working UI controls.

Verification: search/filter/clear/load-more behavior against seeded data; mutation permission tests.

Guards: no decorative filters, no unbounded `limit=50` fetch as the final pagination design, and no animated table rows on every filter.

## Phase 10 — Staff invitations and user administration

Add ADMIN-only user listing/detail/invite/role/status APIs, hashed expiring single-use tokens, activation flow, queued email job, development fallback URL, last-active-admin protection, audit events, and working user-management dialogs.

Verification: expired/used token tests, last-admin test, EXECUTIVE prohibition, invite queue assertion, suspend/reactivate login behavior.

Guards: never expose password hashes/token hashes or claim delivery when the worker only logs.

## Phase 11 — Notifications and audit events

Connect notifications to real request/batch/QC/invitation events; implement unread count, list, mark-read, mark-all-read, navbar indicator, and account notification page. Add safe audit logging for privileged mutations.

Verification: event-driven creation tests and actor/entity audit assertions.

Guards: no fake seed-time “live” notifications and no passwords/tokens in audit metadata.

## Phase 12 — Demo data and documentation

Make the seed idempotently create clearly named demo accounts for every role and CLIENT FARMER/EXPORTER profiles plus representative linked operational records. Document development-only credentials and the Customer/ClientProfile/Farmer relationship.

Verification: run seed twice without duplication/failure and query relation ownership.

Guards: no real employee identities and no production credentials.

## Phase 13 — Automated and browser verification

Add ESLint 9 flat configs, backend integration tests, frontend component tests where valuable, and Playwright flows for farmer client, sales, operations, QC, executive, and admin. Run Prisma validation, backend tests, frontend tests, lint, build, Playwright, browser console/network review, and accessibility/reduced-motion checks.

Verification: record exact commands and results in the final report.

Guards: do not report unrun tests as passing; distinguish unavailable external services from application failures.
