# AvocaFresh

AvocaFresh is a full-stack avocado sourcing, coating, export, customer-request, and impact-operations application. All identities prefixed **Demo** and all `example.invalid` addresses are fictional development data.

## Architecture

- `frontend/`: React 18, Vite, Tailwind, React Router, credentialed Axios client.
- `backend/`: Express route → controller → service modules, cookie-based JWT authentication, Zod validation, Prisma/PostgreSQL.
- `backend/src/workers/`: BullMQ/Redis email worker. The API and worker are separate processes.
- `backend/prisma/`: final schema, additive migrations, and development demo seed.

There is no root `package.json`; run npm commands from the relevant package directory.

## Setup

Prerequisites: Node.js 18+, PostgreSQL, and Redis (Redis is needed for queued email work).

```bash
cd backend
npm install
copy .env.example .env
npm run db:generate
npm run db:migrate
npm run dev
```

In another terminal:

```bash
cd backend
npm run worker
```

And for the browser app:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

For an already deployed environment, apply committed migrations with `npx prisma migrate deploy`; `db:migrate` uses the interactive development migration workflow. The demo seed is opt-in and refuses to run unless `NODE_ENV` is exactly `development` or `test` and `DEMO_SEED_ENABLED` is exactly `true`.

## Development demo accounts

Set `DEMO_SEED_ENABLED=true` only in a local development/test environment, then run `cd backend && npm run db:seed`. Set it back to `false` when finished. Every account below is `ACTIVE` and uses the development-only password `AvocaFresh-Demo-2026!`.

| Role / client type | Email | Demonstrates |
|---|---|---|
| ADMIN | `admin.demo@example.invalid` | User administration and audit access |
| EXECUTIVE | `executive.demo@example.invalid` | Read-only executive overview |
| OPERATIONS | `operations.demo@example.invalid` | Requests, batches, and supply operations |
| QUALITY_CONTROL | `quality.demo@example.invalid` | Batch quality-control workflow |
| SALES | `sales.demo@example.invalid` | Requests, customers, and partnerships |
| IMPACT_MANAGER | `impact.demo@example.invalid` | Waste and impact reporting |
| CLIENT / FARMER | `farmer.client.demo@example.invalid` | Client account plus activated supplier record |
| CLIENT / EXPORTER | `exporter.client.demo@example.invalid` | Client account without supplier activation |

The seed uses Argon2id, stable unique references, upserts, and find-before-create for models without suitable unique business keys. Sequential reruns update the same demo dataset instead of adding duplicates; the seed is intended to run as one process, not concurrently. It creates 8 users, 2 ClientProfiles, 2 Customers, 1 linked Farmer, 1 Cooperative, 6 requests (owned/unowned and multiple statuses), 3 batches, 2 QC tests, 1 waste collection, 1 impact record, 1 partnership inquiry, and clearly labelled demo notification/audit markers.

### Account data semantics

- `User` is the login identity, role, password hash, and account status.
- `ClientProfile` classifies an authenticated CLIENT (FARMER, EXPORTER, etc.) and stores onboarding attributes.
- `Customer` is the CRM/business record used by product requests. A client User may link to one Customer; it is not the authentication profile.
- `Farmer` is an optional operational supplier record. A FARMER client is not automatically an active supplier. The farmer demo is deliberately linked to demonstrate supplier activation; the exporter demo is not.

## Authentication and security

Authentication uses a signed JWT in an HttpOnly cookie; the frontend sends requests with credentials. Do not store the session token in localStorage or return it in browser-facing JSON. Configure a strong `JWT_SECRET`, exact `CLIENT_URL`, HTTPS, and production cookie settings at deployment. Public registration always creates CLIENT accounts; staff access is invitation/admin controlled. Suspended or disabled accounts cannot log in.

Staff invitation tokens are random, stored only as hashes, expiring, and single use. In development, the application may log/report an activation URL when email delivery is not configured; that means **generated/queued**, not delivered. In production, configure Resend and run the worker. Never log plaintext invitation tokens or passwords in production.

## Environment

Backend values are documented in `backend/.env.example`: `DATABASE_URL`, `DEMO_SEED_ENABLED`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `REDIS_URL`, `EMAIL_PROVIDER`, `EMAIL_FROM`, and `RESEND_API_KEY`. Keep `DEMO_SEED_ENABLED=false` outside an intentional local demo-seeding session. Use `EMAIL_PROVIDER=resend` with a verified sender and real Resend key in production. Frontend uses `VITE_API_BASE_URL` from `frontend/.env.example`.

Do not commit `.env`. The checked-in examples contain placeholders only.

## Commands and verification

```bash
cd backend
npm test
npm run lint
npx prisma format
npx prisma validate
npm run db:generate
node --check prisma/seed.js
```

```bash
cd frontend
npm run lint
npm run build
```

Additional backend commands: `npm run start`, `npm run worker`, `npm run db:studio`, and `npm run db:seed`.

On Windows, `prisma generate` can fail with an `EPERM` rename error when a dev server, test runner, editor extension, or Prisma Studio holds the query-engine DLL. Stop the relevant process normally, close Prisma Studio, then rerun generation. If it remains locked, restart the terminal/editor or Windows. Do not kill unrelated processes or delete generated engines as a workaround.

# -AvocaFresh