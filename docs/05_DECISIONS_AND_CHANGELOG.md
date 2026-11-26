# 05 — Architecture Decisions & Changelog

## Architecture Decision Records (ADR)

### ADR-001 — Separate Next.js frontend and Express API
- **Status:** ACCEPTED
- **Context:** The assignment explicitly specifies Next.js frontend and Node.js/Express backend with separate Vercel/Render deployment.
- **Decision:** Maintain clean separation between frontend (`frontend/`) and backend API (`backend/`).
- **Consequences:** Clear API boundaries; independent deployment; CORS configuration required.

### ADR-002 — Server-side AI provider adapter
- **Status:** ACCEPTED
- **Context:** Protect API keys from browser exposure and allow flexible provider swapping (Gemini, OpenAI, or local keyword fallback).
- **Decision:** Server-side `aiService.ts` handles all AI communication with an automatic fallback mechanism and strict medical boundary checks.
- **Consequences:** Client never touches AI keys; system remains functional even without an external AI key.

### ADR-003 — Do not claim appointment confirmation without clinic acceptance
- **Status:** ACCEPTED
- **Context:** PDF blueprint template defaulted booking status to `confirmed`, but automated booking forms cannot guarantee clinic doctor availability.
- **Decision:** Default new bookings to `requested`. The UI informs the user that a booking request has been submitted for clinic confirmation.
- **Consequences:** Accurate and honest UX; avoids false expectations for patients.

### ADR-004 — No public unrestricted booking-list endpoint
- **Status:** ACCEPTED
- **Context:** Assignment PDF included a public `GET /api/bookings` returning all patient records.
- **Decision:** Exclude public `GET /api/bookings` entirely. Unauthenticated users cannot read patient booking records.
- **Consequences:** Protects patient contact information and privacy. Verified with integration test.

### ADR-005 — Do not default MongoDB Atlas access to `0.0.0.0/0`
- **Status:** ACCEPTED
- **Decision:** Document least-privilege credentials and recommend restricting IP access to specific deployment origins in production.

### ADR-006 — Pin `@types/express-serve-static-core` to `4.19.6`
- **Status:** ACCEPTED
- **Context:** DefinitelyTyped upstream release `4.19.9` contained a syntax typo (`callback?: (+ => void)`) on line 1232 causing TypeScript compilation failures.
- **Decision:** Pin `@types/express-serve-static-core` to `4.19.6` via `npm install --save-dev -E`.
- **Consequences:** TypeScript compiles with zero errors.

## Changelog

### 2026-11-26 — MVP Implementation & Verification
- Initialized Git repository with comprehensive `.gitignore` ensuring `.env` files and `node_modules` are excluded.
- Built complete Express + TypeScript backend with Zod validation, rate limiting, and clinic/booking models.
- Built Next.js 16 + React 19 + Tailwind v4 responsive frontend with brand color palette (`#0A1F44`, `#00C2A8`, `#FFB800`).
- Implemented grounded AI assistant with medical boundary safety filters.
- Implemented multi-step booking request modal with validation and persistence.
- Verified 13/13 backend tests and Next.js production build.
- Committed MVP baseline (`adb1874`).
