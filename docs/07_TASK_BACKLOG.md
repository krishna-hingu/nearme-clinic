# 07 — Task Backlog & Acceptance Criteria

**Rule:** Work in order unless the owner explicitly reprioritizes. Do not start a task until dependencies and scope are understood.

Status vocabulary is defined in `02_IMPLEMENTATION_LOG.md`.

## Phase 0 — Discovery and planning

### P0-01 Inspect repository
- Status: NOT STARTED
- Inspect folders, package files, Git status, existing code and tests.
- Do not modify files.
- Acceptance:
  - Repository inventory documented.
  - Existing stack/version list captured.
  - Existing tests run where feasible.
  - Gaps/conflicts reported.
  - No secrets printed.

### P0-02 Approve product scope
- Status: NOT STARTED
- Review baseline requirements and proposed exclusions.
- Acceptance:
  - MVP features approved.
  - Out-of-scope features listed.
  - Booking semantics approved.
  - AI provider decision process agreed.

### P0-03 Design research and system tokens
- Status: NOT STARTED
- Inspect official sources for candidate UI libraries.
- Acceptance:
  - Resource comparison recorded with links, license, compatibility, accessibility and performance notes.
  - Design tokens documented.
  - No library installed before approval.

### P0-04 Architecture and API contracts
- Status: NOT STARTED
- Finalize folder structure, API response envelope, validation strategy and data model.
- Acceptance:
  - Architecture diagram matches planned implementation.
  - Endpoint request/response schemas documented.
  - Sensitive endpoints and access policy defined.
  - ADRs approved.

## Phase 1 — Repository and tooling

### P1-01 Initialize/verify frontend
- Acceptance:
  - Next.js/React/TypeScript setup verified.
  - Tailwind setup verified.
  - Lint, typecheck and production build commands work.
  - Lockfile committed.

### P1-02 Initialize/verify backend
- Acceptance:
  - Express/TypeScript setup verified.
  - Config validation and centralized error handling scaffolded.
  - Health endpoint tested.
  - Lint, typecheck and test commands work.

### P1-03 Test infrastructure
- Acceptance:
  - Frontend unit/component test setup.
  - Backend unit/API integration test setup.
  - Playwright setup for critical journeys.
  - Test environment does not use production database.

### P1-04 Environment and Git safety
- Acceptance:
  - `.env.example` contains placeholder names only.
  - Secret files ignored.
  - No secrets tracked.
  - README setup instructions accurate.

## Phase 2 — Frontend foundation

### P2-01 Design tokens and app shell
- Acceptance:
  - Brand palette incorporated accessibly.
  - Typography, spacing, radii, shadows and focus tokens defined.
  - Header, navigation and responsive shell implemented.
  - Keyboard navigation works.

### P2-02 Homepage/search UI
- Acceptance:
  - Search form works with Enter and button.
  - Loading, empty and error states exist.
  - Responsive layouts tested.

### P2-03 Clinic card and results UI
- Acceptance:
  - Cards render API-shaped data.
  - Missing optional fields are not fabricated.
  - Selection state is correct.
  - Component tests pass.

### P2-04 Assistant UI
- Acceptance:
  - Conversation display and input.
  - Pending/error states.
  - Accessible announcements.
  - Reduced-motion support.

### P2-05 Booking UI
- Acceptance:
  - Form validation and review step.
  - Pending, error and success states.
  - No false confirmation before API success.

## Phase 3 — Backend and database

### P3-01 Configuration and health
- Acceptance:
  - Environment variables validated.
  - Database connection lifecycle handled.
  - Health/readiness behaviour tested.

### P3-02 Clinic model and seed data
- Acceptance:
  - Schema validation and timestamps.
  - Synthetic clinic fixtures.
  - Repeatable seed script.
  - Indexes justified by queries.

### P3-03 Clinic discovery API
- Acceptance:
  - Search/filter/pagination validated.
  - Public fields allowlisted.
  - Empty/error cases tested.
  - No raw client query passed into MongoDB.

### P3-04 Booking model and API
- Acceptance:
  - Booking schema/state rules approved.
  - Clinic/service/date validated.
  - Persist-before-success verified.
  - Public all-bookings route absent/protected.
  - PII not exposed in logs.

## Phase 4 — Integrate discovery

### P4-01 Connect frontend to clinic API
- Acceptance:
  - Search UI uses real API.
  - Loading/empty/error cases work.
  - E2E search journey passes.

## Phase 5 — AI assistant

### P5-01 Select provider/model
- Acceptance:
  - Cost, privacy, tool calling, reliability and policy reviewed.
  - Provider and model recorded in ADR.
  - API key configured server-side only.

### P5-02 AI adapter and tool schemas
- Acceptance:
  - Provider adapter isolated.
  - Tool arguments schema-validated.
  - Timeout/error/rate-limit handling tested.

### P5-03 Grounded clinic search
- Acceptance:
  - AI calls approved clinic search tool.
  - Results are drawn from actual records.
  - No-result and prompt-injection tests pass.

### P5-04 Booking conversation
- Acceptance:
  - Assistant collects required booking details.
  - Explicit confirmation required before write.
  - Actual backend status returned.
  - AI evaluation cases pass at agreed threshold.

### P5-05 AI evaluation suite
- Acceptance:
  - Versioned synthetic dataset.
  - Rubric and denominator documented.
  - Results and failures recorded.
  - No unsupported accuracy claim.

## Phase 6 — Booking integration

### P6-01 Connect booking UI/API
- Acceptance:
  - Valid request saved.
  - Duplicate submit handled.
  - UI reflects actual status.
  - E2E booking journey passes.

## Phase 7 — Security and accessibility

### P7-01 Security review
- Acceptance:
  - Security checklist executed.
  - Findings triaged.
  - Critical/high findings resolved or explicitly blocked from release.

### P7-02 Accessibility review
- Acceptance:
  - Automated checks run.
  - Keyboard and form flows manually tested.
  - Issues fixed or documented.

## Phase 8 — Performance

### P8-01 Lighthouse baseline
- Acceptance:
  - Mobile and desktop reports captured.
  - Scores and diagnostics recorded with commit and environment.
  - No fabricated or cherry-picked metrics.

### P8-02 Performance improvements
- Acceptance:
  - Each change tied to measured issue.
  - Regression tests/build pass.
  - Before/after reports compared under similar conditions.

## Phase 9 — Deployment

### P9-01 Staging deployment
- Acceptance:
  - Vercel/Render/Atlas configured.
  - Secrets stored safely.
  - Smoke tests pass.
  - Rollback steps documented.

### P9-02 Production release
- Acceptance:
  - Release checklist complete.
  - Production URLs verified.
  - Search, AI and booking journeys smoke-tested.
  - Monitoring/logging checked.

## Phase 10 — Learning and delivery

### P10-01 Technical walkthrough
- Acceptance:
  - Owner can explain architecture and request flow.
  - Owner can explain key components, routes and models.
  - Owner can explain security and testing decisions.
  - Known limitations honestly stated.

### P10-02 Portfolio/interview summary
- Acceptance:
  - Accurate project description.
  - AI assistance disclosed honestly.
  - Screenshots/demo links are real.
  - Measured results are traceable to reports.
