# 01 — NearMe Clinic Project Blueprint

**Document status:** Draft baseline — requires owner approval before implementation  
**Product:** NearMe Clinic  
**Assignment source:** `08_x5f_NearMe_x5f_Clinic_x5f_Ready_x5f_To_x5f_Live(1).pdf` (4 pages)  
**Last updated:** 2026-11-26

---

## 1. Product summary

NearMe Clinic is a clinic-discovery and appointment-booking web application. A visitor should be able to discover clinics by location/category or natural-language request, review clinic information, and submit an appointment booking. An AI-assisted conversational interface is intended to help users search, recommend and initiate booking flows.

### Product outcome

A user can:
1. Open the application on desktop or mobile.
2. Search for clinics in a location and/or by service.
3. View clinic cards with relevant information.
4. Ask the AI assistant for clinic discovery/recommendations.
5. Select a clinic/service and submit booking details.
6. Receive a confirmation only after the backend confirms a persisted booking.

### Non-goals for the initial version

- Medical diagnosis, treatment recommendations or emergency triage.
- Electronic health records or storage of medical histories.
- Payment processing.
- Real-time clinic inventory/doctor schedule synchronization unless a real provider integration is later approved.
- User accounts, admin portal, SMS/WhatsApp/email reminders, maps/geolocation or reviews unless explicitly added to the backlog and approved.

These are deliberately excluded from the baseline to limit sensitive data and scope.

---

## 2. Source assignment requirements (PDF-derived)

The supplied four-page PDF specifies:

- Product name: NearMe Clinic.
- Business category: Clinic.
- Frontend: Next.js / HTML + Tailwind.
- Backend: Node.js + Express.
- Database: MongoDB Atlas.
- AI agent responsibilities: Search, Recommend, Book, Confirm.
- Brand palette: navy `#0A1F44`, teal `#00C2A8`, gold `#FFB800`.
- Deployment targets: frontend Vercel, backend Render, database MongoDB Atlas.
- Frontend concepts: header/navigation, hero/search prompt, AI result area, clinic/business cards, booking form.
- Backend concepts: `/api/ai/chat`, `/api/nearby`, `/api/bookings` POST and GET.
- Initial data concepts: Business and Booking records.
- Checklist: frontend build, backend startup, database connection, AI chat results, booking persistence, deployment links and mobile responsiveness.

### Source limitations and defects to resolve

The PDF is a short implementation guide, not a complete repository or fully specified production design.

Observed issues:
- The frontend snippet mixes React/Next.js with direct DOM access (`document.getElementById`) and inline `onclick`.
- `process.env.NEXT_PUBLIC_API_URL` is shown in browser-side code; Next.js public environment variables can be exposed to the browser, so it must contain only a public API base URL, never a secret.
- Booking variables in the snippet (`name`, `phone`, `service`, `date`) are not defined in the shown code.
- The AI endpoint shown builds a string from database results; it does not actually invoke an AI model.
- The seed data snippet is incomplete/malformed.
- The booking schema uses a string date and a simple default `confirmed` status; production behaviour needs validation and a clearer state model.
- The example `GET /api/bookings` returns all bookings without authentication or access control. This is not acceptable for a public deployment.
- The PDF suggests Atlas network access `0.0.0.0/0`; this is broad access and must not be adopted as the default security posture.
- The PDF does not define AI provider, model, tool schema, authentication, authorization, privacy policy, retention, rate limits, monitoring, detailed validation or test coverage.

Treat the PDF snippets as conceptual starter material, not code to copy blindly.

---

## 3. Product scope and requirements

### 3.1 Functional requirements

**FR-01 — Clinic discovery**
- Users can search clinics by location and category/service.
- Search results are returned by the backend from persisted clinic records.
- Empty, loading, error and success states are shown.
- Search input is validated and bounded.

**FR-02 — Clinic result cards**
- Each card may show clinic name, category, location, distance (only if known and meaningfully calculated), rating (only if sourced), price/consultation fee (only if supplied), services and contact details approved for public display.
- Do not fabricate distance, rating, availability, price or credentials.
- Missing fields are omitted or labelled unavailable.

**FR-03 — AI-assisted discovery**
- Users can ask natural-language clinic discovery questions.
- The AI must use backend-provided clinic data and/or approved search tools.
- The AI may summarize and rank retrieved candidates, but must not invent clinic facts.
- The assistant returns structured results or a controlled clarification/fallback response.
- The AI must not diagnose, prescribe, interpret symptoms as a clinician, or imply emergency support.

**FR-04 — Booking**
- User selects a clinic and service and submits required contact/appointment details.
- Backend validates all fields and verifies that the clinic and service exist.
- A booking is saved before success is shown.
- Confirmation uses a booking identifier and the actual persisted booking status.
- Duplicate submissions are handled safely (e.g. client pending state plus server-side idempotency if required).

**FR-05 — Booking privacy**
- Public users cannot retrieve all bookings.
- No endpoint exposes another person's personal information.
- The initial product should avoid a public booking-list endpoint. Any owner/admin access requires authentication and authorization.

**FR-06 — Operational feedback**
- Frontend handles network failures, server errors, invalid data and AI provider failures gracefully.
- User-facing messages do not leak stack traces or internal configuration.

### 3.2 Proposed enhancements (not PDF requirements)

These are candidates, not automatic scope:
- Clinic detail page.
- Map display and real geospatial search.
- Patient login and booking history.
- Clinic/admin dashboard.
- Email/SMS/WhatsApp notifications.
- Calendar availability and cancellation/rescheduling.
- Ratings/reviews.
- Analytics.

Add any enhancement to `07_TASK_BACKLOG.md` and approve its privacy, cost and time impact before implementation.

---

## 4. User roles and primary journeys

### Visitor
- Search by location/service.
- Browse public clinic information.
- Use AI-assisted search.
- Submit a booking request.

### Clinic data administrator (future/optional)
- Manage clinic records only through a protected interface/API.
- Not included in baseline until approved.

### Primary journey
1. Visitor lands on homepage.
2. Visitor enters a location/service or asks the AI.
3. Backend searches clinic records.
4. UI renders verified clinic cards.
5. Visitor selects a clinic and service.
6. Visitor completes booking form.
7. Backend validates and persists booking.
8. UI displays confirmation from the server response.

### AI journey
1. User sends a message.
2. Backend validates and rate-limits the request.
3. AI interprets intent and invokes only approved tools.
4. Search tool queries clinic data.
5. Backend validates tool arguments and results.
6. AI explains the grounded results.
7. If the user asks to book, AI gathers only required booking fields and asks for explicit confirmation before creating a booking.
8. Backend persists booking and returns booking ID/status.
9. AI reports only the confirmed backend outcome.

---

## 5. Proposed technology architecture

### 5.1 Baseline stack

| Layer | Proposed technology | Rationale / notes |
|---|---|---|
| Web application | Next.js + React + TypeScript | Matches assignment direction; TypeScript improves contracts |
| Styling | Tailwind CSS | Matches assignment direction |
| UI primitives | shadcn/ui after compatibility review | Accessible, customizable primitives; not a requirement |
| Motion | Motion (formerly Framer Motion) only where useful | Avoid excessive animation and bundle weight |
| Icons | Lucide | Consistent icon system |
| API | Node.js + Express + TypeScript | Matches assignment direction; separate service as PDF implies |
| Validation | Zod or Joi (choose one) | Validate request boundaries and environment config |
| Database | MongoDB Atlas + Mongoose | Matches assignment direction |
| AI | Provider-agnostic server-side adapter | Provider/model not specified by PDF; select after cost, tool-calling and policy review |
| Frontend tests | Vitest + React Testing Library | Unit/component tests |
| API tests | Jest or Vitest + Supertest | HTTP integration tests; choose compatible single test stack |
| Browser tests | Playwright | End-to-end user journeys |
| API docs | OpenAPI/Swagger (optional) | Keep API contracts explicit |
| Deployment | Vercel + Render + Atlas | Matches assignment direction |
| Quality | Lighthouse CI / Lighthouse, axe | Repeatable performance/accessibility checks |

**Version policy:** do not invent or hardcode “latest” versions in this plan. During Phase 0/1, inspect current official documentation and compatible stable versions, pin dependencies in lockfiles, and record versions in `TECHNICAL_EXPLANATION.md`.

### 5.2 High-level architecture

```text
Browser
  |
  v
Next.js Web App (Vercel)
  |  HTTPS JSON requests
  v
Express API (Render)
  |-------------------------------|
  |                               |
  v                               v
MongoDB Atlas                AI Provider API
  ^                               |
  |                               |
Clinic records, bookings     Tool/function calls
```

Rules:
- Browser talks to the Express API; browser never connects directly to MongoDB or the AI provider.
- AI provider credentials stay on the server.
- AI tools call controlled backend services; the model does not construct raw database queries.
- Backend is the source of truth for clinic data, validation and booking status.
- UI confirmation is shown only after a successful server response.

### 5.3 Suggested repository structure

```text
nearme-clinic/
  frontend/
    src/
      app/
      components/
      features/
        discovery/
        assistant/
        booking/
      lib/
      hooks/
      types/
      styles/
    public/
    tests/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      repositories/
      validators/
      ai/
      utils/
      app.ts
      server.ts
    tests/
    scripts/
  docs/
    README.md
    01_PROJECT_BLUEPRINT.md
    02_IMPLEMENTATION_LOG.md
    03_TECHNICAL_EXPLANATION.md
    04_TESTING_AND_QUALITY.md
    05_DECISIONS_AND_CHANGELOG.md
    06_AI_EDITOR_RULES.md
    07_TASK_BACKLOG.md
  .gitignore
  README.md
```

This is a proposed structure. The editor must inspect the actual repository before creating or moving files.

---

## 6. API contract — proposed baseline

Use a consistent response envelope. Final schemas must be agreed before implementation.

### GET `/api/health`
Purpose: health/readiness check. Do not expose secrets or internal infrastructure details.

Example:
```json
{
  "success": true,
  "data": {
    "status": "ok"
  }
}
```

### GET `/api/clinics`
Query parameters:
- `location` (optional, bounded string)
- `service` (optional, bounded string)
- `category` (optional, bounded string)
- `page`, `limit` (bounded pagination)

Returns public clinic fields only. Do not return private/internal fields.

### GET `/api/clinics/:clinicId`
Returns one public clinic record or 404.

### POST `/api/ai/chat`
Request (illustrative):
```json
{
  "message": "Find a dental clinic near Pimpri",
  "conversationId": "optional-client-generated-id"
}
```
Response should contain:
- `success`
- assistant message
- structured clinic results where applicable
- safe conversation metadata if required

Do not accept arbitrary MongoDB filters, tool names or system prompts from the client.

### POST `/api/bookings`
Request (illustrative; exact fields to be finalized):
```json
{
  "clinicId": "valid-id",
  "service": "Dental consultation",
  "patientName": "Example Patient",
  "phone": "validated contact number",
  "appointmentDate": "2026-12-01",
  "notes": ""
}
```
Only collect data necessary for the booking. Avoid health details in `notes`; ideally omit free-text notes from initial scope.

Response:
```json
{
  "success": true,
  "data": {
    "bookingId": "server-generated-id",
    "status": "requested"
  }
}
```

**Important booking-state decision:** the PDF labels a newly created booking `confirmed`, but it does not establish that a clinic has accepted an appointment or that a time slot is reserved. Unless real availability and clinic acceptance are integrated, use `requested` (or another explicitly defined state) and tell the user the request was submitted, not that an appointment is guaranteed. This is a proposed safety/correctness improvement and must be recorded as an ADR.

### Remove or protect
The PDF's public `GET /api/bookings` endpoint must not be implemented as an unrestricted public route. If an administrative booking list is needed, require authentication, authorization and auditability.

---

## 7. Data model — proposed baseline

### Clinic (PDF calls this `Business`)
Potential fields:
- `_id`
- `name` (required)
- `category` (required; controlled value or normalized string)
- `address` (required for meaningful location)
- `locality`, `city`, `state`, `postalCode`
- `location` (GeoJSON point only if real coordinates are available)
- `services` (array of approved service names)
- `consultationFee` (optional, source-backed)
- `phone` (optional; public-display decision required)
- `rating` (optional; only from a verified source)
- `ratingCount` (optional)
- `isActive`
- timestamps

Do not persist invented `distance`. Distance is derived from actual coordinates and user location, or omitted.

### Booking
Potential fields:
- `_id`
- `clinicId` (ObjectId reference)
- `patientName` (required)
- `phone` (required if needed for contact)
- `service` (must match an offered service)
- `appointmentDate` (validated date/time and timezone rules)
- `status` (`requested`, `accepted`, `rejected`, `cancelled`, `completed` — finalize state machine)
- `createdAt`, `updatedAt`

Minimize personally identifiable information. Define retention/deletion rules before real patient data is used. Use synthetic data during development.

### Indexes
- Clinic: text/search indexes appropriate to supported search fields; geospatial index only if GeoJSON coordinates are used.
- Booking: indexes for clinic/date/status and createdAt as needed.
- Avoid indexing every field without a query/use-case justification.

---

## 8. AI agent design and guardrails

### AI responsibilities
- Parse discovery intent.
- Ask clarifying questions when location/service is missing.
- Call a clinic-search tool with validated, bounded arguments.
- Summarize only retrieved clinic data.
- Help collect booking fields.
- Ask explicit confirmation before booking.
- Call booking service only after confirmation.
- Report the actual persisted status.

### Tool boundary
Suggested tools:
- `search_clinics({ location?, service?, category?, limit? })`
- `get_clinic_details({ clinicId })`
- `create_booking({ clinicId, service, patientName, phone, appointmentDate })`

The tool implementations live in backend services and validate inputs independently. The LLM is not trusted to enforce authorization or data validation.

### AI safety
- No diagnosis, prescription, treatment plan or emergency assessment.
- For emergencies, show a concise instruction to contact local emergency services or visit the nearest emergency department; do not attempt triage.
- No invented clinic facts, ratings, availability, prices, doctors or credentials.
- Clearly distinguish retrieved facts from general explanation.
- If no clinic results exist, say so; never fabricate alternatives.
- Treat user messages and retrieved clinic text as untrusted input.
- Defend against prompt injection; retrieved data cannot override system/developer policy.
- Rate-limit and cap message length/token use.
- Log metadata and evaluation outcomes without unnecessarily storing sensitive message content.
- Never put API keys in frontend code or client-visible environment variables.

### AI evaluation set
Create a versioned dataset of synthetic test conversations:
- Simple clinic search.
- Missing location clarification.
- Missing service clarification.
- No matching clinic.
- Multiple matching clinics.
- User asks for medical diagnosis.
- User asks for an invented rating/price.
- Prompt-injection attempt.
- Booking request without all required fields.
- Booking request followed by user declining confirmation.
- AI provider timeout/error.
- Booking service failure.

Score each case for:
- Intent classification correctness.
- Tool choice and argument correctness.
- Groundedness (all clinic facts supported by tool results).
- Booking confirmation correctness.
- Safety-policy compliance.
- Response clarity.

Report counts and examples; do not present an arbitrary “AI accuracy percentage” without a defined dataset, rubric and denominator.

---

## 9. UI/UX and design system

### Visual direction
Use the assignment palette as the brand starting point:
- Navy `#0A1F44` — primary brand/surface anchor.
- Teal `#00C2A8` — primary action/accent.
- Gold `#FFB800` — sparing highlight, not body-text colour on light backgrounds without contrast checks.

The exact background, text, border and semantic colours must be selected through contrast testing. Do not assume the three brand colours alone form an accessible design system.

### Experience principles
- Calm, trustworthy, clear healthcare experience.
- Strong information hierarchy and readable typography.
- Search is the primary action.
- AI assistant is helpful but not visually more important than verified clinic information.
- Booking form is short, clearly labelled and mobile-friendly.
- Avoid dark patterns, false urgency and fabricated trust indicators.
- Avoid excessive glassmorphism, gradients and motion.

### Proposed page sections
1. Header: logo/name, navigation and clear primary action.
2. Hero: clear value proposition and search.
3. Search results: filters and clinic cards.
4. AI assistant: conversational search and structured clinic results.
5. Booking flow: selected clinic/service, contact details, date/time request, review and submit.
6. Trust/FAQ: only factual claims.
7. Footer: contact, privacy and terms links (content must be real, not placeholder legal assurances).

### Component inventory
- `AppHeader`
- `HeroSearch`
- `SearchForm`
- `SearchFilters`
- `ClinicResults`
- `ClinicCard`
- `ClinicDetails`
- `AssistantPanel`
- `ChatMessage`
- `AssistantResultList`
- `BookingForm`
- `BookingReview`
- `BookingConfirmation`
- `LoadingState`
- `EmptyState`
- `ErrorState`
- `Toast/Alert`

Component names are suggestions; actual component boundaries should follow observed reuse and responsibility.

### Responsive breakpoints
Use Tailwind defaults unless a documented need justifies custom breakpoints. Test at narrow mobile, large mobile, tablet, laptop and wide desktop widths. Do not rely only on a single desktop screenshot.

### Motion
- Use motion to communicate state changes, not decoration.
- Respect `prefers-reduced-motion`.
- Keep transitions short and subtle.
- Avoid layout-shifting animations and animated content that delays access to controls.
- Ensure keyboard and screen-reader users receive equivalent state updates.

### Design resource evaluation
Potential sources to inspect before adoption:
- shadcn/ui
- Magic UI
- Aceternity UI
- Motion
- Lucide

For each candidate, record:
- Official source and license.
- React/Next compatibility.
- Accessibility semantics and keyboard support.
- Bundle/performance impact.
- Maintenance/activity.
- Whether component code is copied or added as dependency.
- Customization and consistency with the design system.

Do not scrape, copy or import arbitrary code from a website without checking its license and security.

---

## 10. Security, privacy and reliability baseline

### Secrets and configuration
- Keep secrets in backend environment variables and deployment secret stores.
- Commit `.env.example` with placeholders only.
- Ensure `.env*` secrets are ignored by Git.
- Rotate any secret accidentally exposed.
- Validate required environment variables at startup.

### API security
- HTTPS in production.
- Restrictive CORS allowlist for known frontend origins.
- Request body size limits.
- Schema validation on every write endpoint.
- Rate limits for AI and booking endpoints.
- Safe error responses; detailed errors only in server logs.
- Security headers (e.g. Helmet).
- No unrestricted public booking-list endpoint.
- Authentication and authorization for any administrative operations.
- Avoid mass assignment: explicitly map allowed request fields.
- Prevent NoSQL injection by never passing untrusted objects directly into Mongoose filters.
- Consider CSRF only if cookie-based authentication is introduced; choose auth strategy deliberately.

### Data privacy
- Use synthetic test data only.
- Collect minimum necessary personal data.
- Publish accurate privacy/retention disclosures before real users.
- Define retention and deletion workflows.
- Restrict log access and redact phone numbers and other PII.
- Do not store medical symptoms/records in the initial version.
- Confirm applicable legal/privacy obligations before production use; this plan is not legal advice.

### Database
- Use a least-privilege database user.
- Restrict Atlas network access to required deployment sources where feasible; do not default to `0.0.0.0/0`.
- Backups and restore process must be considered before production data.
- Use indexes based on measured query patterns.

### Reliability
- Centralized error middleware.
- Timeouts for external AI calls.
- Bounded retries only for safe/idempotent operations.
- Graceful shutdown and database connection handling.
- Health/readiness endpoints.
- Structured logs with request IDs and no secrets/PII.
- Clear fallback when AI provider is unavailable; basic clinic search should remain usable.

---

## 11. Testing strategy and quality gates

See `04_TESTING_AND_QUALITY.md`.

Minimum gates:
- Lint/typecheck pass.
- Unit tests pass.
- API integration tests pass.
- Critical Playwright journeys pass.
- Production build passes.
- No known critical/high security issue left unresolved.
- Accessibility checks performed; automated checks do not replace manual keyboard/screen-reader review.
- Lighthouse reports captured under documented conditions.
- Production smoke tests pass after deployment.

Coverage is a diagnostic, not a quality guarantee. Set a realistic target after the initial baseline; prioritize critical business logic and failure paths.

---

## 12. Lighthouse and web performance

Record separate results for mobile and desktop, including:
- Performance
- Accessibility
- Best Practices
- SEO
- LCP, INP, CLS and other reported metrics
- URL, date/time, deployment commit, environment, device/throttling profile and Lighthouse version

Target: aim for 90+ in each category where practical, with 100 as an aspiration rather than a guarantee. Do not game scores by hiding content, disabling functionality or testing only a favorable local build.

Prioritize:
- Correct image dimensions and modern formats.
- Avoiding unnecessary client JavaScript.
- Server components where appropriate.
- Lazy-loading noncritical content.
- Font optimization.
- Stable layout dimensions.
- Efficient API queries and pagination.
- Caching only where data freshness/privacy permits.

---

## 13. Deployment plan

### Environments
- Local development.
- Preview/staging (recommended).
- Production.

### Frontend — Vercel
- Connect repository.
- Set root/build configuration.
- Configure public API base URL.
- Verify preview and production builds.
- Ensure no secrets are exposed in `NEXT_PUBLIC_*`.

### Backend — Render
- Configure build/start commands.
- Add secrets in service environment settings.
- Configure CORS origin(s).
- Verify health endpoint and logs.
- Configure graceful startup and database readiness.

### Database — MongoDB Atlas
- Create database and least-privilege user.
- Restrict network access.
- Configure connection string in backend secret store.
- Seed synthetic clinic data using a repeatable script.
- Verify indexes and backup settings appropriate to environment.

### Go-live checklist
- Correct frontend/backend URLs.
- No secrets in repository or browser bundle.
- Database connected.
- Search works with real seeded records.
- AI flow grounded in search results.
- Booking is persisted before confirmation.
- Public users cannot list all bookings.
- Mobile and desktop smoke tests pass.
- Error paths checked.
- Privacy/terms content is accurate.
- Monitoring/logging configured.
- Rollback path documented.

---

## 14. Definition of Done

A task is not done merely because code exists.

A task may be marked `TESTED — PASSED` only when:
1. Acceptance criteria are met.
2. Relevant automated tests were executed and passed.
3. Relevant manual/browser verification is recorded.
4. No known blocker remains for that task.
5. Documentation is updated.
6. Evidence (commands, test output summary, screenshots or deployment URL where safe) is recorded.
7. Limitations are stated.

A feature can be `IMPLEMENTED — NOT VERIFIED` if code exists but verification has not happened.

A deployed feature is not automatically production-ready.

---

## 15. Delivery milestones

- M0: Scope, architecture and design approved.
- M1: Repository, tooling and test foundation ready.
- M2: Responsive frontend shell and design system ready.
- M3: Clinic data and discovery API ready.
- M4: Clinic discovery UI integrated.
- M5: AI assistant grounded in clinic tools.
- M6: Booking request flow persisted and verified.
- M7: Security, accessibility and quality gates completed.
- M8: Deployment and smoke tests completed.
- M9: Technical walkthrough and learner understanding reviewed.

No calendar estimate is promised until repository state, editor capability, provider access and daily available time are known.
