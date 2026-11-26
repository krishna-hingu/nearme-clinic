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

### ADR-007 — Gemini model selection and error categorization
- **Status:** ACCEPTED
- **Context:** The deprecated `gemini-1.5-flash` model returns 404 for newly provisioned Gemini API keys. In addition, cloud AI providers may encounter transient 503 high demand or 429 rate limits.
- **Decision:** Use `GEMINI_MODEL` environment variable defaulting to `gemini-2.5-flash`. Maintain the `@google/generative-ai` SDK. Categorize errors into clear, secret-safe log messages (503, 429, 401/403, 404) and automatically fall back to local grounded search so user experience is never broken.
- **Consequences:** Compatible with current Google Gemini API infrastructure; no secret leakage in logs; seamless fallback continuity.

### ADR-008 — Unguessable booking reference format and PII exclusion in public tracking
- **Status:** ACCEPTED
- **Context:** Exposing internal MongoDB ObjectIds (`_id`) as booking references makes IDs guessable or enumerable and leaks database implementation details. Exposing patient phone numbers, full names, or consultation notes on a public lookup route would violate patient privacy.
- **Decision:** Generate an unguessable booking reference in format `NMC-XXXX-XXXX` (using 16 bits of cryptographic entropy per segment) indexed uniquely in MongoDB. Implement public tracking route `GET /api/bookings/:reference` with dedicated rate limiter (20 req/min) and project only non-sensitive fields (`bookingReference`, `clinicName`, `service`, `appointmentDate`, `status`, `createdAt`). Explicitly exclude `phone`, `patientName`, and `notes`.
- **Consequences:** Secure, professional tracking experience without requiring user accounts or risking patient data leakage.

### ADR-009 — Browser geolocation with 2dsphere indexing and disclosed sample boundary
- **Status:** ACCEPTED
- **Context:** Assessment requires testing real nearby clinic discovery. Initial implementation supported only text matching on city/locality names across 10 sample clinics in Pune and Mumbai.
- **Decision:** Implement optional GPS discovery using browser `navigator.geolocation` with explicit user consent via a "📍 Near Me" button. Add GeoJSON `Point` fields to the `Clinic` schema with a `2dsphere` index (sparse for backward compatibility). Calculate Haversine distance in km and sort nearest first. Maintain full manual text search fallback. Honestly disclose in empty states that the database is limited to verified clinics in Pune and Mumbai. Avoid introducing paid maps APIs.
- **Consequences:** True GPS spatial discovery without external paid dependencies or breaking changes. Honest and transparent UX.

## Changelog

### 2026-11-26 — Pre-Deployment Audit & Geolocation Enhancement
- Added GeoJSON `Point` coordinate fields and `2dsphere` index to Mongoose `Clinic` schema.
- Updated `seed.ts` with real geographic coordinates for 10 verified clinics in Pune and Mumbai.
- Added GPS spatial search with `$near` and distance calculation in `clinicRepository.ts`.
- Added "📍 Near Me" geolocation button to `SearchForm.tsx` with user permission check and error handling.
- Added distance badge (`X km away`) to `ClinicCard.tsx`.
- Updated Gemini model to `gemini-3.5-flash-lite` and verified real response live.
- Fixed ESLint errors in `LoadingState.tsx` and `page.tsx` (`npm run lint` passes with 0 errors).
- Verified 17/17 Jest tests and Next.js production build.

### 2026-11-26 — Task 2: Gemini API Integration + Booking Tracking
- Connected real Google Gemini API using `gemini-2.5-flash` with safe error categorisation and automatic fallback.
- Added `GEMINI_MODEL` to backend env schema and `.env.example`.
- Implemented secure `NMC-XXXX-XXXX` booking reference generation with unique database index.
- Added public rate-limited `GET /api/bookings/:reference` tracking endpoint with strict PII projection.
- Built responsive `/track` page in Next.js with status explanation badges, auto-lookup from URL params, and manual search.
- Updated `BookingForm` success screen with direct tracking button and booking reference display.
- Added "Track Booking" navigation link to desktop header and mobile menu dropdown.
- Expanded automated test suite from 13 to 17 tests, covering reference validation, tracking responses, PII exclusion, and AI query processing. All 17 tests passing.

### 2026-11-26 — Task 1: Improve Mobile Header Responsiveness
- Implemented responsive hamburger navigation header in `frontend/components/Header.tsx` preserving desktop layout.
- Added ARIA attributes, keyboard accessibility, window resize listener, and link-selection auto-collapse.

### 2026-11-26 — MVP Implementation & Verification
- Initialized Git repository with comprehensive `.gitignore` ensuring `.env` files and `node_modules` are excluded.
- Built complete Express + TypeScript backend with Zod validation, rate limiting, and clinic/booking models.
- Built Next.js 16 + React 19 + Tailwind v4 responsive frontend with brand color palette (`#0A1F44`, `#00C2A8`, `#FFB800`).
- Implemented grounded AI assistant with medical boundary safety filters.
- Implemented multi-step booking request modal with validation and persistence.
- Verified 13/13 backend tests and Next.js production build.
- Committed MVP baseline (`adb1874`).
