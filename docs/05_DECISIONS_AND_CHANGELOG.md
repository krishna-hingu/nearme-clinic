# 05 — Architecture Decisions & Changelog

## Architecture Decision Records (ADR)

Use one ADR per significant decision. Decisions are `PROPOSED`, `ACCEPTED`, `SUPERSEDED` or `REJECTED`.

### ADR-001 — Separate Next.js frontend and Express API
- **Status:** PROPOSED
- **Context:** The assignment explicitly identifies Next.js frontend and Node.js/Express backend and separate Vercel/Render deployment.
- **Decision:** Keep frontend and backend as separate applications unless repository inspection reveals a strong reason to change.
- **Consequences:** Clear API boundary and independent deployment; requires CORS and API configuration.
- **Evidence/review:** Pending owner approval and repository inspection.

### ADR-002 — Server-side AI provider adapter
- **Status:** PROPOSED
- **Context:** PDF mentions `OPENAI_API_KEY` but does not provide an actual AI implementation or mandate a provider.
- **Decision:** Keep provider calls behind a backend adapter; choose provider/model after capability, pricing, privacy and tool-calling review.
- **Consequences:** Provider can be changed without coupling UI to vendor SDK; server must protect credentials and handle provider failures.
- **Evidence/review:** Provider selection pending.

### ADR-003 — Do not claim appointment confirmation without clinic acceptance
- **Status:** PROPOSED
- **Context:** PDF sets booking status default to `confirmed`, but describes no real clinic availability, schedule integration or clinic acceptance workflow.
- **Decision:** Use a request state such as `requested` until a real confirmation mechanism exists. UI must accurately say “request submitted” rather than “appointment confirmed”.
- **Consequences:** More honest product behaviour; may differ from literal PDF sample. Owner approval required.
- **Evidence/review:** Pending.

### ADR-004 — No public unrestricted booking-list endpoint
- **Status:** PROPOSED
- **Context:** PDF shows `GET /api/bookings` returning all records, including personal data.
- **Decision:** Do not expose this route publicly. Remove it or protect administrative access with authentication/authorization.
- **Consequences:** Protects booking privacy; admin functionality is out of baseline.
- **Evidence/review:** Pending.

### ADR-005 — Do not default MongoDB Atlas access to `0.0.0.0/0`
- **Status:** PROPOSED
- **Context:** PDF checklist suggests allowing all IPs.
- **Decision:** Prefer restricted network access/appropriate deployment networking and least-privilege credentials.
- **Consequences:** Safer database exposure; deployment networking must be configured correctly.
- **Evidence/review:** Pending.

## Decision template

### ADR-XXX — [Decision title]
- **Status:** PROPOSED / ACCEPTED / SUPERSEDED / REJECTED
- **Date:**
- **Context:**
- **Options considered:**
- **Decision:**
- **Why:**
- **Trade-offs/consequences:**
- **Security/privacy impact:**
- **Performance/cost impact:**
- **Owner approval:**
- **Evidence/review date:**

## Changelog

### 2026-11-26 — Documentation baseline created
- Created initial product blueprint, implementation log, technical explanation framework, testing/quality plan, AI editor rules, task backlog and ADR register.
- Based on the supplied four-page NearMe Clinic PDF.
- No application code has been implemented or verified by this documentation change.
