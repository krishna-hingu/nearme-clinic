# 07 — Task Backlog & Acceptance Criteria

## Phase 0 — Discovery and planning

### P0-01 Inspect repository
- Status: TESTED — PASSED
- Verified repository inventory, reported initial empty docs baseline, checked Git status, reported security checklist.

### P0-02 Approve product scope
- Status: TESTED — PASSED
- Owner authorized moving directly into MVP implementation with agreed defaults.

### P0-03 Design research and system tokens
- Status: TESTED — PASSED
- Brand palette incorporated: Navy `#0A1F44`, Teal `#00C2A8`, Gold `#FFB800`.

### P0-04 Architecture and API contracts
- Status: TESTED — PASSED
- Contracts finalized, ADR-001 through ADR-006 accepted and implemented.

## Phase 1 — Repository and tooling

### P1-01 Initialize/verify frontend
- Status: TESTED — PASSED
- Next.js 16 + React 19 + TypeScript + Tailwind v4 initialized, `npm run build` passed.

### P1-02 Initialize/verify backend
- Status: TESTED — PASSED
- Express + TypeScript + Zod + Helmet + CORS + Rate Limiting initialized, `npx tsc --noEmit` passed.

### P1-03 Test infrastructure
- Status: TESTED — PASSED
- Jest + ts-jest + Supertest configured. 13 tests created and passing.

### P1-04 Environment and Git safety
- Status: TESTED — PASSED
- `.gitignore` active, `backend/.env` and `frontend/.env.local` verified ignored by git.

## Phase 2 — Frontend foundation

### P2-01 Design tokens and app shell
- Status: TESTED — PASSED
- Responsive layout with sticky Header, Hero section, and branding.

### P2-02 Homepage/search UI
- Status: TESTED — PASSED
- Search form with location & service filters, loading skeletons, empty & error states.

### P2-03 Clinic card and results UI
- Status: TESTED — PASSED
- Render verified clinic cards with category pill, fee, rating, and booking button.

### P2-04 Assistant UI
- Status: TESTED — PASSED
- Conversational panel with auto-scroll, grounded clinic cards, and loading state.

### P2-05 Booking UI
- Status: TESTED — PASSED
- Multi-step modal (Form → Review → Confirmation), date validation, clear disclaimer.

## Phase 3 — Backend and database

### P3-01 Configuration and health
- Status: TESTED — PASSED
- `GET /api/health` tested and verified.

### P3-02 Clinic model and seed data
- Status: TESTED — PASSED
- `Clinic` Mongoose model with indexes and idempotent `seed.ts` script for 10 clinics.

### P3-03 Clinic discovery API
- Status: TESTED — PASSED
- `GET /api/clinics` with case-insensitive search, pagination, and data sanitization.

### P3-04 Booking model and API
- Status: TESTED — PASSED
- `POST /api/bookings` with Zod schema, clinic verification, and past date prevention. Public all-bookings route excluded.

## Phase 4 — Integrate discovery

### P4-01 Connect frontend to clinic API & GPS Discovery
- Status: TESTED — PASSED
- Frontend `lib/api.ts` connects `SearchForm` and `Home` page to `/api/clinics`. Supports text search (city/locality) and GPS coordinate search with browser permission, distance display, and manual fallback.

## Phase 5 — AI assistant

### P5-01 Select provider/model
- Status: TESTED — PASSED
- Google Gemini (model `gemini-3.5-flash-lite`) verified live via `GEMINI_MODEL` with `@google/generative-ai` SDK. Safe error categorisation (503, 429, 401/403, 404) without secret leakage, automatic fallback to grounded keyword search, and medical boundary safety gate.

### P5-02 Grounded clinic search & conversation
- Status: TESTED — PASSED
- Tested in `api.test.ts`. Medical diagnosis query rejected and redirected safely. Valid clinic discovery queries handled and grounded in real database clinic records.

## Phase 6 — Booking integration

### P6-01 Connect booking UI/API & Tracking
- Status: TESTED — PASSED
- Multi-step booking form calls `POST /api/bookings` and generates unguessable reference `NMC-XXXX-XXXX` with status `requested`.
- Public rate-limited tracking API `GET /api/bookings/:reference` implemented with PII exclusion (phone, notes, patient name omitted).
- Responsive `/track` page in Next.js enables status tracking by URL parameter (`?ref=...`) and manual input, with status guidance and links back to clinic search.
- "Track Booking" navigation link added to desktop and mobile navigation header.

## Phase 7–9 — Deployment & Production Quality

### P7-01 Security review
- Status: TESTED — PASSED
- Helmet, rate limiters, strict schema validation, CORS, gitignore verified.

### P9-01 Staging / Production deployment
- Status: NOT STARTED (Awaiting owner Atlas & cloud hosting credentials).
