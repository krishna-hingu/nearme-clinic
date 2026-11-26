# 03 — Technical Explanation & Learning Journal

**Audience:** Project owner / learner.  
**Purpose:** Explain the real codebase in plain language, including why it exists, how data moves and how to debug it.  
**Rule:** This document must describe implemented code, not imagined architecture. Mark planned sections clearly.

## 1. Current implementation status

No application code has been verified yet. The sections below are an explanation structure to be completed as implementation proceeds.

## 2. Product in plain language

NearMe Clinic helps a visitor find clinics and submit a booking request. The browser displays the interface. The backend validates requests, reads/writes the database and coordinates AI provider calls. MongoDB stores clinic and booking records. The AI assistant is an interface for supported discovery/booking actions, not a medical professional.

## 3. Architecture walkthrough

Update this diagram to match the actual implementation:

```text
User
 |
 v
Next.js / React UI
 |
 | HTTPS request (JSON)
 v
Express API
 |             \
 |              \--> AI provider adapter (server-side)
 v
Service layer
 |
 v
Mongoose models
 |
 v
MongoDB Atlas
```

For each implemented layer, document:
- What responsibility it owns.
- What it must not do.
- Which files implement it.
- What calls it.
- What it calls.
- How errors are handled.
- How it is tested.

## 4. Feature explanation template

Copy this section for every meaningful feature.

### Feature: [name] — [status]
**User problem:**  
**Expected behaviour:**  
**Files involved:**  
**Main components/functions:**  
**Data received:**  
**Data returned:**  
**Step-by-step flow:**
1.
2.
3.

**Why this design was chosen:**  
**Alternative considered:**  
**Validation and security:**  
**Failure cases:**  
**Tests:**  
**How to debug it:**  
**Interview explanation (60–90 seconds):**  
**What I can explain independently:**  
**What I still need to learn:**

## 5. Frontend learning notes

For each component:
- Is it a Server Component or Client Component, and why?
- What props does it receive?
- What state does it own?
- Where does data fetching happen?
- What happens during loading, empty, success and error states?
- How is the component accessible by keyboard and assistive technology?
- What tests cover it?

For forms:
- Controlled/uncontrolled approach and rationale.
- Client-side validation versus server-side validation.
- Pending/disabled state.
- Duplicate submission protection.
- Error display and success confirmation.

## 6. Backend learning notes

For each route:
- HTTP method and path.
- Request parameters/body.
- Validation schema.
- Controller responsibility.
- Service/repository responsibility.
- Database operation.
- Response contract.
- Expected errors and status codes.
- Tests.

Explain the request lifecycle:

```text
HTTP request
 -> middleware
 -> route
 -> validation
 -> controller
 -> service
 -> model/database
 -> response
```

Update if the actual project uses a different architecture.

## 7. Database learning notes

For each model:
- Purpose.
- Fields and types.
- Required/optional rules.
- Defaults.
- References/relationships.
- Indexes and the query they support.
- Privacy considerations.
- Example synthetic record.

Explain why the database stores each field and whether it is source data or derived data.

## 8. AI learning notes

Document:
- Provider and model actually selected.
- Why selected.
- System instructions and safety constraints.
- Tool/function schemas.
- How tool arguments are validated.
- How tool results are grounded.
- How confirmation is obtained before a booking write.
- Timeout/retry/fallback behaviour.
- Cost/token controls.
- Evaluation dataset and measured results.
- Known failure modes.

Clearly separate model-generated language from verified database facts.

## 9. Security learning notes

Explain each implemented control in simple language:
- Environment secrets.
- CORS.
- Request validation.
- Rate limiting.
- Authentication/authorization if present.
- NoSQL injection prevention.
- PII minimization and log redaction.
- Database network access.
- Error handling.

For every control, document the threat it mitigates and the test/evidence that verifies it.

## 10. Debugging journal

For each significant bug:
- Symptom.
- Reproduction steps.
- Root cause.
- Fix.
- Regression test.
- What was learned.

## 11. Interview preparation

For each feature, prepare:
1. A 30-second explanation.
2. A 90-second technical explanation.
3. A request/data-flow explanation.
4. One design trade-off.
5. One bug encountered and how it was fixed.
6. One limitation or next improvement.

Never claim to have manually authored or independently understood code that was AI-generated. Be accurate about what you planned, reviewed, tested, modified and can explain.
