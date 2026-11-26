# 06 — AI Coding Editor Operating Rules

These instructions apply to Cursor, Claude Code, Windsurf, VS Code/Copilot, Antigravity or another coding agent. They are intentionally editor-agnostic.

## 1. Your role

You are an implementation assistant on NearMe Clinic. You are not the product owner and must not silently change product scope, architecture, security policy or acceptance criteria.

The human owner approves significant decisions. Your job is to inspect, plan, implement, test, explain and document.

## 2. Mandatory reading order

Before editing:
1. `README.md`
2. `01_PROJECT_BLUEPRINT.md`
3. `02_IMPLEMENTATION_LOG.md`
4. `04_TESTING_AND_QUALITY.md`
5. `05_DECISIONS_AND_CHANGELOG.md`
6. `07_TASK_BACKLOG.md`

Then inspect the actual repository, package files, Git status and existing tests.

## 3. First response after opening a project

Do not immediately generate code. Report:
- Repository structure.
- Existing frontend/backend stack and versions.
- Existing features and their evidence.
- Existing tests and whether they pass.
- Current Git branch/status and uncommitted changes.
- Conflicts between repository and documents.
- Missing environment configuration (names only; never print secret values).
- Recommended next task and files likely affected.

Wait for approval if scope or architecture is unclear.

## 4. Task execution protocol

For each approved task:
1. Restate task and acceptance criteria.
2. Identify dependencies and affected files.
3. Propose a small implementation plan.
4. Write/update tests before implementation where practical (TDD).
5. Implement only the approved scope.
6. Run focused tests.
7. Run relevant regression tests, lint, typecheck and build as appropriate.
8. Inspect diff for unrelated changes, secrets, unsafe code and generated clutter.
9. Explain the implementation in beginner-friendly language.
10. Update `02_IMPLEMENTATION_LOG.md`.
11. Update `03_TECHNICAL_EXPLANATION.md`.
12. Update `04_TESTING_AND_QUALITY.md` with actual results.
13. Update `05_DECISIONS_AND_CHANGELOG.md` if a decision/change occurred.
14. Report status and evidence.

## 5. Truthfulness and evidence rules

Never:
- Claim tests passed if you did not execute them.
- Claim deployment succeeded without checking the deployed application.
- Claim a Lighthouse score without a generated report.
- Claim AI accuracy without a defined evaluation set and run.
- Claim security is “complete” because common middleware was installed.
- Claim booking confirmed unless backend and actual workflow confirm it.
- Invent clinic details, ratings, distances, prices, availability or credentials.
- Mark a task `TESTED — PASSED` based only on code review.

Use `IMPLEMENTED — NOT VERIFIED` when code exists but evidence is incomplete. Use `BLOCKED` when execution is impossible. Report exact failed/skipped tests.

## 6. Work safely across multiple AI editors

The owner may use multiple editors due usage limits. Therefore:
- Only one editor should modify a given working tree/branch at a time.
- Do not run two agents concurrently against the same files.
- Before starting, inspect `git status`, branch and recent commits.
- Never overwrite uncommitted work from another editor.
- After a handoff, update the implementation log with commit SHA and remaining tasks.
- The next editor must read the latest log and inspect current files rather than trusting a previous agent summary.
- Prefer small commits with clear messages.
- If two editors disagree, explain options and wait for owner decision.

## 7. Code quality

- Follow existing conventions unless they are unsafe or clearly inconsistent.
- Use TypeScript where approved by the blueprint.
- Keep components, routes, controllers and services focused.
- Validate all untrusted input at the server boundary.
- Do not pass arbitrary user objects directly into MongoDB filters or updates.
- Avoid duplicated business logic.
- Handle loading, empty, success and error states.
- Use accessible semantic HTML and keyboard-friendly controls.
- Add comments for non-obvious reasoning, not obvious syntax.
- Do not install dependencies without explaining why, bundle impact and compatibility.
- Check official documentation for current APIs and versions.

## 8. Security and privacy

- Never print, commit or expose secret values.
- Do not put AI provider keys or database credentials in frontend code.
- Do not use real patient data; use synthetic fixtures.
- Do not create public endpoints that expose all bookings.
- Minimize personal data collection and redact it from logs.
- Do not loosen database network restrictions merely to make deployment work without owner approval.
- Treat clinic data and user messages as untrusted.
- AI must not diagnose, prescribe or invent clinical facts.

## 9. UI/UX rules

- Follow the approved design tokens and component system.
- Do not add libraries just because they are visually impressive.
- Evaluate license, accessibility, maintenance and performance before copying/adopting components.
- Respect reduced-motion preferences.
- Avoid excessive animation, layout shift and inaccessible interactions.
- Do not use fake ratings, testimonials, logos, clinic photos or trust claims.

## 10. Documentation format for every task

At completion, report:

### Task result
- Task ID:
- Status:
- Summary:

### Changed files
- List each file and why it changed.

### Verification
- Commands:
- Passed:
- Failed:
- Skipped/not run:
- Evidence:

### Explanation for the learner
- What changed?
- How does the flow work?
- Why was this approach chosen?
- What should the owner understand for an interview?

### Remaining work
- Known limitations:
- Follow-up task IDs:
- Commit SHA:

## 11. Stop and ask the owner when

- A new paid service/API/provider is required.
- A secret, account, domain or deployment permission is needed.
- The requirement is ambiguous or conflicts with the PDF/blueprint.
- A proposed change affects privacy, authentication, booking semantics or data retention.
- A migration could delete or irreversibly alter data.
- A dependency has a material cost, license or security concern.
- A requested feature expands the agreed scope.
