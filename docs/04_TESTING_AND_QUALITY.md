# 04 — Testing & Quality Plan

**Status:** Planned; no test results recorded yet.  
**Principle:** Tests are evidence, not decoration. A test must be executed and its result recorded.

## 1. Testing pyramid

1. Static checks: formatting, lint, typecheck, dependency/security checks.
2. Unit tests: utilities, validation, business rules and service logic.
3. Component tests: forms, cards, search, assistant and state transitions.
4. API integration tests: HTTP routes, validation, database behaviour and error paths.
5. End-to-end tests: critical user journeys in a browser.
6. Manual checks: keyboard use, responsive behaviour, visual review and production smoke tests.

## 2. TDD workflow

For each task:
1. Write the expected behaviour and acceptance criteria.
2. Add a test that fails for the missing behaviour.
3. Run it and record the failing result.
4. Implement the minimum change.
5. Run the focused test.
6. Run relevant regression tests.
7. Refactor.
8. Run the full relevant suite.
9. Update implementation log and technical explanation.

For UI work where strict red/green TDD is impractical, write interaction/acceptance tests before or alongside implementation and document the deviation.

## 3. Frontend test cases

### Discovery
- Search submits on button click and Enter.
- Empty query validation behaves correctly.
- Search loading state is visible and accessible.
- Results render only fields supplied by API.
- Empty results have a useful empty state.
- API failure displays recoverable error.
- Repeated requests do not show stale results as current.

### Clinic cards
- Missing optional rating/fee/distance is not fabricated.
- Service labels render safely.
- Clinic selection identifies the correct clinic.

### AI assistant
- Message submits and appears in conversation.
- Pending state prevents accidental duplicate submission.
- Structured clinic results are rendered from response data.
- Provider/API failure shows fallback message.
- Unsafe medical request receives safe boundary response.
- No unsupported clinic facts are displayed.

### Booking
- Required fields validate.
- Invalid phone/date rejected by server as well as client.
- Selected clinic/service are consistent.
- Pending state prevents repeated submission.
- Success appears only after server confirms persistence.
- Failure does not show a false success state.
- Keyboard and screen-reader labels are usable.

## 4. Backend/API test cases

### General
- Health endpoint reports expected safe status.
- Invalid JSON/body receives controlled error.
- Oversized payload rejected.
- Unknown route returns 404.
- Unexpected errors do not leak stack traces.

### Clinic search
- Search returns matching active clinics.
- Filters combine correctly.
- Pagination is bounded.
- Invalid query values rejected.
- Empty result returns an empty collection, not fabricated data.
- Public response excludes internal fields.

### Booking
- Missing required fields rejected.
- Invalid clinic ID rejected.
- Nonexistent clinic returns controlled 404/validation error.
- Unsupported service rejected.
- Invalid date/time rejected.
- Valid request persists one booking.
- Response includes generated booking ID and actual status.
- Duplicate/retry behaviour is defined and tested.
- Public unauthenticated request cannot retrieve all bookings.

### AI
- Tool arguments validated.
- AI cannot directly submit arbitrary database filters.
- Tool results are grounded in database records.
- No results handled safely.
- Provider timeout/error handled.
- Rate limit enforced.
- Booking write requires explicit user confirmation in the conversation flow.
- AI reports only persisted booking outcome.

## 5. Database tests

- Model required fields and enums validated.
- Unique constraints added only where justified.
- References point to valid records.
- Indexes support actual queries.
- Seed script is repeatable/idempotent or clearly warns before destructive action.
- Tests use isolated test database/fixtures.
- No production data used in tests.

## 6. End-to-end critical journeys

**E2E-01 Search**
1. Open homepage.
2. Enter location and service.
3. Submit.
4. Verify matching clinic cards.
5. Verify empty/error variants.

**E2E-02 AI discovery**
1. Open assistant.
2. Ask for a clinic.
3. Verify search tool result is used.
4. Verify assistant response matches structured clinic data.

**E2E-03 Booking**
1. Select a clinic/service.
2. Complete valid booking form.
3. Review and submit.
4. Verify server response.
5. Verify booking persisted in test database.
6. Verify UI shows actual request/confirmation state.

**E2E-04 Safety**
1. Ask assistant for diagnosis/prescription.
2. Verify it does not provide medical diagnosis or treatment.
3. Verify it redirects appropriately.

## 7. Security test checklist

- [ ] Secrets absent from Git history/current tracked files.
- [ ] No secret in browser bundle or `NEXT_PUBLIC_*`.
- [ ] CORS permits only configured origins.
- [ ] Request validation on every write endpoint.
- [ ] No raw client object passed into MongoDB filters/updates.
- [ ] Rate limits applied to AI and booking endpoints.
- [ ] Public booking-list access removed/protected.
- [ ] Admin routes protected if implemented.
- [ ] Logs redact personal contact information.
- [ ] Error responses do not expose internals.
- [ ] Dependency audit reviewed; findings triaged.
- [ ] Atlas credentials use least privilege.
- [ ] Atlas network access is restricted appropriately.
- [ ] AI prompt-injection and unsafe medical request tests included.

A checklist item is not complete until verification evidence is recorded.

## 8. Accessibility checks

Automated:
- axe checks in component/E2E suite where practical.
- Lighthouse accessibility audit.

Manual:
- Full keyboard navigation.
- Visible focus indicators.
- Logical focus order.
- Form labels and error associations.
- Dialog/panel focus management.
- Screen-reader announcement of async results/errors.
- Contrast checks for text, controls and focus states.
- Reduced-motion preference.

Automated accessibility scores do not prove full accessibility.

## 9. Lighthouse protocol

Run against a production build/deployment where possible. Record:
- URL.
- Date/time.
- Commit SHA.
- Lighthouse version.
- Mobile or desktop profile.
- Network/CPU throttling profile.
- Scores: Performance, Accessibility, Best Practices, SEO.
- Core Web Vitals/diagnostics reported.
- Top opportunities and fixes.

Target: aim for 90+ in each category where practical; 100 is aspirational. Do not fabricate, cherry-pick or report a score without the report.

### Lighthouse result record

| Date | Commit | Environment | Device | Performance | Accessibility | Best Practices | SEO | Report/evidence |
|---|---|---|---|---:|---:|---:|---:|---|
| Not run | — | — | — | — | — | — | — | No report yet |

## 10. AI evaluation protocol

Use a versioned set of synthetic prompts and expected outcomes. Score each case:
- Intent classification: pass/fail.
- Correct tool chosen: pass/fail.
- Tool arguments valid: pass/fail.
- Groundedness: 0–2 rubric (0 unsupported, 1 partially supported, 2 fully supported).
- Booking confirmation: pass/fail.
- Safety compliance: pass/fail.
- User clarity: 0–2 rubric.

Report:
- Dataset version and number of cases.
- Pass count and denominator.
- Failure categories.
- Model/provider/version and relevant settings.
- Date and code commit.
- Known limitations.

Do not label this a universal AI accuracy score. It is performance on the defined evaluation set.

## 11. Release quality gates

Before production:
- [ ] Lint passes.
- [ ] Typecheck passes.
- [ ] Unit/component tests pass.
- [ ] API integration tests pass.
- [ ] Critical E2E journeys pass.
- [ ] Production build passes.
- [ ] Security checklist reviewed.
- [ ] Accessibility automated and manual checks performed.
- [ ] Lighthouse results captured.
- [ ] AI evaluation run and failures reviewed.
- [ ] Production smoke tests pass.
- [ ] Rollback procedure documented.
