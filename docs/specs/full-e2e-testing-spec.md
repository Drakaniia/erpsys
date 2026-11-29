# Full end-to-end testing

Status: **phases 0-1 implemented (harness + 22-resource API matrix); phases 2-8 pending**
Date: 2026-11-22
Owner: repository owner
Related: [acceptance criteria](acceptance-criteria/README.md) · [end-to-end rehearsal](acceptance-criteria/end-to-end.md) · [`API_ENDPOINTS.md`](../../apps/server/API_ENDPOINTS.md) · [`load/README.md`](../../load/README.md) · [`docs/paper/screenshots/api/README.md`](../paper/screenshots/api/README.md)

## 1. Problem

The repository has no automated end-to-end coverage. What exists today:

| Thing | State |
|---|---|
| Vitest | `pnpm test` runs 4 test files (server service, three web units). The ~32k-line suite was removed in `998f084`. |
| Browser automation | Only `docs/paper/screenshots/api/capture.py` (Python + Playwright), used to render API screenshots. Not a test suite; not wired to CI. |
| API contract | `apps/server/tests/` holds one file; the route-level contract tests and `tests/helpers/fakeDb.ts` no longer exist. |
| Manual coverage | `docs/specs/acceptance-criteria/` — ~5 role files with numbered IDs (`STU-20`, `QUE-01`, `ADM-34`, …), every result `NT`. |
| CI | `.github/workflows/ci.yml` runs `pnpm check`, `pnpm test` (comment says so, it does not actually run it), and the web build + bundle budget. No database, no browser. |
| Disposable-API harness | `docs/paper/screenshots/api/launch.mjs` already boots the API against a throwaway replica set with blanked credentials, captures Brevo mail to JSONL, and refuses other external calls. |

So the product's real cross-role behavior — a student applying for assessment, an SBO officer verifying it, a student joining a faculty queue, an adviser enrolling them, an admin editing configuration — is only verified by a human clicking through the app. A regression in any of those flows ships silently.

## 2. Goal

One command, from a clean checkout, drives the **shipped build** of both apps through the real HTTP API, a real MongoDB replica set, and a real Chromium browser, covering:

1. **API-level end-to-end**: every `/api/v1` resource, exercised over HTTP with real database state and real role authorization.
2. **Browser UI journeys**: every route in `apps/web/src/app/router.tsx` and every console tab for all four roles — student, SBO officer, enrollment officer (instructor surface), administrator.

The suite must go green in CI on a PR for a smoke subset and run the full set nightly, without any real Google, Cloudflare, Brevo or R2 account.

## 3. Non-goals

- Restoring the deleted Vitest unit/widget suite (explicitly out of scope; separate effort).
- Firefox, WebKit, mobile viewports, visual-regression snapshots.
- Load/performance testing (`load/` already owns this).
- Live third-party integration testing (real OAuth consent, real R2 bucket, real emailed codes).
- Replacing the manual acceptance files; they stay as the human checklist and the source of test IDs.
- Modifying `pnpm test` (Vitest) semantics.

## 4. Decisions

Every choice below came from the interview; rationale is included so a later reviewer does not re-litigate it.

| Area | Decision | Why / rejected alternative |
|---|---|---|
| Scope | API-level **and** browser UI, all four roles | API gets exhaustive contract/authorization coverage; UI proves wiring. Deleted unit suite explicitly excluded. |
| Runner | Playwright Test (TypeScript) | Traces, retries, projects, `webServer`, `storageState`, parallel workers. Cypress/Python rejected for weaker multi-context and artifact story. |
| Database | Throwaway local MongoDB replica set, one per run | Transactions require a replica set. Atlas rejected (real data). Fake DB rejected (does not prove indexes, transactions, timestamp ordering). |
| Integrations | Stub everything | Deterministic, offline, no secrets in CI. |
| Auth | Seeded sessions + one real UI sign-in spec | Sign-in is slow and rate-limited; every other spec reuses `storageState` per role. |
| Seeding | Direct Mongo fixtures, run-tagged | Deterministic, fast, exercises real indexes. API-driven bootstrap is itself a contract test but too slow. |
| Layout | Playwright only; `e2e/api` + `e2e/ui` | One server lifecycle, shared seed helpers, one report. |
| Parallelism | Parallel workers, unique data per spec | Per-run tag prefixes; no shared mutable student records. |
| Locators | Accessible role/text only | Forces accessible markup and matches user-visible behavior. `data-testid` is **not** added to app code. |
| App under test | Built bundle, one origin (`SERVE_WEB=true`) | Tests the artifact that ships; no Vite proxy in the path. |
| Browsers | Chromium desktop only, 1440×1000 | Matches the presentation setup; runtime and flake budget. |
| CI | PR smoke, full nightly | Fast feedback on PR, exhaustive signal nightly. |
| Known issues | `test.fail()` inside covered flows | Suite goes green now, turns red when the behavior is fixed. |
| Uploads | Local fake S3 stand-in, real presigned PUT | Real browser→storage→finalize path including quota, HEAD and delete. `page.route` rejected: bypasses the pipeline. |
| Admin step-up | Real PIN → emailed code → TOTP | Seeds a known TOTP secret and reads the code from captured mail. Pre-unlocked rows rejected as unfaithful. |
| Smoke contents | Auth/guards, Step 1 round trip, queue+enrollment, return/resubmit+admin edits, admin account lifecycle | The presentation-critical spine. |
| Cleanup | Drop the `erpsys_e2e_` database | Refuses to run against an unguarded database name. |
| Runtime | No hard budget | Correctness over speed; durations are reported. |
| Artifacts | Trace + screenshot on failure, HTML report | Video off (size); all artifacts gitignored. |
| Retries | 0 local, 2 in CI with `failOnFlakyTests` | Local failures are never masked; CI flakes still turn the job red. |
| Repo integration | Root `e2e/` + `playwright.config.ts` | Matches the flat monorepo; root scripts orchestrate both apps. |
| API breadth | Every `/api/v1` resource, core matrix | 22 resource sections; per-resource happy, authz, validation, one 409. |
| Student depth | All six steps with their real input paths | Uploads, Google Form completion, camera-or-upload mugshot, consent scan. |
| Global singletons | Serial project that runs after parallel projects | The active year, requirements and integration switches are single documents. |
| Optional areas | Chat, calendar, reports/PDF, transfers, notifications+audit, previews | All stub-backed. |
| Concurrency | One representative stale-`ts` 409 per guarded resource | Full rule matrix rejected as duplicate coverage of `lib/db/timestamp-ordering`. |
| PDF assertions | Filename + `%PDF` magic + page count | Text assertions deferred. |
| Stub fidelity | Deterministic canned payloads | Recorded real payloads rejected as brittle. |
| Guardrails | Meta-tests + strict config | Catches silent zero-test runs and only/skip leaks. |
| Docs in this change | **Only this spec file** | AGENTS.md / docs index updates happen with the implementation. |

## 5. Architecture

### 5.1 Processes and ports

All ports are overridable through environment variables; defaults:

| Process | Port | Notes |
|---|---|---|
| API + built SPA | `3000` | `SERVE_WEB=true`; serves `apps/web/dist`. Single origin for cookies and OAuth-style redirects. |
| Fake S3 | `9400` | Path-style S3 stand-in for R2. Browser and server both reach it. |
| MongoDB | `27020` | `--replSet e2e`, temporary dbpath; or `E2E_DATABASE_URL`. |

`BETTER_AUTH_URL` and `PUBLIC_SITE_URL` are `http://localhost:3000`. Cookies ignore ports, so the run must never share a database with `pnpm dev`; the database-name guard is the enforcement.

### 5.2 Playwright projects

```
setup      → writes e2e/.auth/<role>.json storage states (no browser)
api        → e2e/api,   parallel, request fixture only
ui         → e2e/ui,    parallel, chromium desktop 1440×1000
serial     → e2e/serial, workers: 1, depends on [api, ui]  (singleton mutations)
smoke      → e2e/ui + e2e/api, grep /@smoke/, used by CI on PRs
```

`serial` runs **last** via `dependencies`, so a spec that activates a different academic year cannot race a student spec that expects the seeded active year. Each serial spec also snapshots and restores the documents it mutates in `afterEach`.

`smoke` is a tag filter, not a separate directory: `@smoke` in the title of the presentation-spine specs. PR CI runs `--project=smoke`.

### 5.3 Directory layout

```
playwright.config.ts
e2e/
  api/                     # one spec per API resource (see §6.1)
  ui/                      # role journeys (see §6.2)
  serial/                  # singleton mutations (see §6.3)
  meta/                    # collection guards, zero-test guards
  fixtures/
    domain.ts              # step codes/roles/labels imported from server dist (see §5.7)
    seed.ts                # run-tagged fixture builder
    uploads.ts             # small PNG/PDF bytes + fake-S3 keys
    matrix.ts              # endpoint matrix rows per resource
  support/
    boot.mjs               # env scrubbing + fetch stubs, then import server dist
    fake-s3.mjs            # path-style S3 stand-in
    mongo.ts               # replSet start/stop, database guard, drop
    auth.ts                # session mint + storageState writer
    api.ts                 # typed request helper (role, method, path, body, ts)
    mail.ts                # read mail.jsonl, extract OTP/code/invite links
    pdf.ts                 # download capture + page count
    rules.ts               # retry policy, waits, no-external-call assertion
  .auth/                   # generated (gitignored)
  .artifacts/              # mail.jsonl, logs, seed.json (gitignored)
  report/                  # HTML report (gitignored)
  test-results/            # traces/screenshots (gitignored)
```

Root scripts added:

```json
"test:e2e": "pnpm build && playwright test",
"test:e2e:smoke": "pnpm build && playwright test --project=smoke",
"test:e2e:api": "pnpm build && playwright test --project=api",
"test:e2e:ui": "pnpm build && playwright test --project=ui",
"test:e2e:serial": "pnpm build && playwright test --project=serial",
"test:e2e:report": "playwright show-report e2e/report",
"check:e2e": "tsc -p e2e/tsconfig.json --noEmit"
```

`pnpm test` remains `vitest run`. New dev dependencies: `@playwright/test`, `pdf-lib`; `mongodb` is already a root devDependency.

### 5.4 Server boot (`e2e/support/boot.mjs`)

A JS wrapper, not a TS entry point, so the API runs from **compiled** output (`apps/server/dist/index.js`) with no `tsx` in the hot path.

1. Read the repository `.env`, blank **every** key it defines (same as `docs/paper/screenshots/api/launch.mjs`), then apply the E2E environment below. This is a security rule, not a convenience: the suite must never see a real credential.
2. Install the global `fetch` interceptor (§5.6).
3. Dynamically import `apps/server/dist/index.js`.

Environment:

| Variable | Value |
|---|---|
| `NODE_ENV` | `development` |
| `LOCAL_ONLY` | `false` (integrations must be live *paths*, with stubbed providers) |
| `PORT` / `SERVE_WEB` | `3000` / `true` |
| `DATABASE_URL` | `mongodb://127.0.0.1:27020/erpsys_e2e_<runTag>?replicaSet=e2e` |
| `BETTER_AUTH_SECRET` | Fixed 32+ char demo value |
| `BETTER_AUTH_URL`, `PUBLIC_SITE_URL` | `http://localhost:3000` |
| `ADMIN_EMAILS` | The seeded admin address |
| `SU_PIN`, `SU_EMAIL` | `482915`, the seeded admin address |
| `INTEGRATION_CREDENTIAL_KEY`, `CALENDAR_TOKEN_KEY` | Demo values |
| `R2_ENDPOINT`, `R2_BUCKET`, keys | `http://127.0.0.1:9400`, `erpsys-e2e`, demo keys |
| `R2_UPLOADS_ENABLED`, `R2_QUOTA_BYTES` | `true`, a small quota so the quota path is testable |
| `R2_FORCE_PATH_STYLE` | `true` — see §5.5 |
| `BREVO_API_KEY`, `MAIL_FROM` | Demo values (mail is captured) |
| `GOOGLE_*`, `CLOUDFLARE_*` | Demo values; responses are stubbed |
| `TURNSTILE_SECRET_KEY` | empty → `verifyTurnstile` returns success without calling Cloudflare |

`assertProductionEnv()` does not run under `NODE_ENV=development`.

The wrapper writes `.artifacts/boot.json` on listen (`pid`, `port`, `database`, `runTag`).

### 5.5 Fake S3 (`e2e/support/fake-s3.mjs`)

A ~150-line Node HTTP server that stores objects under a temporary directory keyed by `/<bucket>/<key>`:

- `PUT` stores the body and its `Content-Type`; `GET` streams it; `HEAD` returns length/type; `DELETE` removes it.
- `OPTIONS` answers CORS preflight (`*` origin, `PUT, GET, HEAD, DELETE`, `content-type`) because the browser PUTs cross-origin from `localhost:3000` to `127.0.0.1:9400`.
- Unknown object → `404`; missing bucket → `404`.
- Accepts any signature; a meta assertion records that each presigned URL carried `X-Amz-Signature`.
- `GET /__e2e/objects` returns keys and sizes for assertions; never part of the S3 surface.

**Required production-code change:** `apps/server/src/lib/storage/client.ts` hard-codes `forcePathStyle: false`, which makes the SDK build `https://<bucket>.<endpoint>/<key>`. A loopback endpoint would need wildcard DNS. Add an optional `R2_FORCE_PATH_STYLE` env flag (default `false`) and pass it through. Production behavior is unchanged; the E2E boot sets it to `true`. The alternative — patching `dns.lookup` inside `boot.mjs` so `<bucket>.localhost` resolves — avoids touching app code but is more fragile; it is the fallback if the flag is rejected (§12, Q1).

### 5.6 Network stubs

The fetch interceptor is allowlist-first: `127.0.0.1`/`localhost` pass through, everything else must match a canned rule or the call is **refused** (HTTP 500 with a marker body) and appended to `.artifacts/external-calls.log`. A meta-test fails if that log is non-empty.

| Host / path | Response |
|---|---|
| `api.brevo.com/v3/smtp/email` | `201 {messageId:"captured"}`; the request body is appended to `.artifacts/mail.jsonl` (the `mail.ts` helper reads OTPs, confirmation codes and invite links from it) |
| `api.brevo.com/v3/account` | `200` (integration credential probe) |
| `oauth2.googleapis.com/token` | `200` with access/refresh token and `expires_in` |
| `forms.googleapis.com/v1/forms/*` | Canned form definition and response set, keyed per fixture id |
| `www.googleapis.com/drive/v3/files/*/permissions` | `200` |
| `www.googleapis.com/calendar/v3/*` | Canned calendar list/event create; ids echo the request |
| `oauth2.googleapis.com/revoke` | `200` |
| `challenges.cloudflare.com/turnstile/v0/siteverify` | `200 {success:true}` (not reached while the secret is empty) |
| `api.cloudflare.com/client/v4/accounts/*/ai/v1/chat/completions` | `text/event-stream`: two `data: {"choices":[{"delta":{"content":"…"}}]}` frames then `data: [DONE]` |
| `api.cloudflare.com/client/v4/accounts/*/ai/models/search` | `200 {result:[]}` |
| `https://<32 hex>.r2.cloudflarestorage.com/*` | `HEAD` → `200` (R2 credential probe only — see §5.9) |
| anything else | Refused + logged |

The AWS SDK does **not** use global `fetch`; R2 object traffic reaches the fake S3 over HTTP and is therefore unaffected by this table.

### 5.7 Database lifecycle

`e2e/support/mongo.ts`:

- `start()`: if `E2E_DATABASE_URL` is set, use it (CI service container); otherwise spawn `mongod --replSet e2e --port 27020 --dbpath <tmp>` (Windows install is present at `C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe`), then run `replSetInitiate` and wait for `PRIMARY`.
- Guard: the database name must match `^erpsys_e2e_[A-Za-z0-9_]+$`. A remote host requires `E2E_ALLOW_REMOTE=1`; otherwise the run aborts before any write. This mirrors `load/safety.mjs`.
- `reset()` before the run: drop the database if present, then seed.
- `drop()` in `globalTeardown`; the temporary `mongod` is stopped. If `E2E_DATABASE_URL` points at a service container, only the database is dropped.

### 5.8 Fixtures (`e2e/fixtures/seed.ts`)

One `seedRun(tag)` call creates, all with `_id`s and labels prefixed by `e2e-<tag>`:

- **Academic year** (active), two departments with `yearLevels`, adviser assignments, adviser `presence` schedules with fresh `lastActiveAt`.
- **Staff**: SBO officer (stamp name/signature), enrollment officer (adviser), admin (`emailVerified`, `twoFactorEnabled`, `twoFactor` row with a fixed TOTP secret), second admin for step-up/promotion cases.
- **Students**, one per state so specs never share a mutable record:
  `registered` (no profile) · `profiled` · `applied` (Step 1 `APPLIED` + payment proof upload) · `returned` (with officer reply) · `fourVerified` · `fiveVerified` (queue-eligible) · `waiting` (queue row) · `served` (`IN_PROGRESS`) · `enrolled` (completion row) · `outsideOrg` · `transferPending`.
- **Uploads**: `upload` rows plus bytes written into the fake S3 with the production key shape, so `/api/v1/uploads/:id/content` serves them.
- **Integrations**: `integration` rows enabling `r2`, `email`, `googleForms`, `googleCalendar`, `cloudflareChat`, `googleAuth`, `betterAuth`; `turnstile` disabled. Chatbot knowledge document and profiling form settings.

Student emails must be `<digits>@student.buksu.edu.ph` (the derived-student-number rule); staff emails are `e2e-<tag>-<role>@buksu.edu.ph`. Student numbers are unique per fixture.

Sessions and passwords: `e2e/support/auth.ts` mints a Better Auth session the same way `load/seed.mjs` does — random token, `better-auth.session_token=<token>.<hmac(sha256, secret)>`, a `session` document with `expiresAt` — and writes one `storageState` per role. Staff passwords are stored with `hashPassword` from `better-auth/crypto` so the real sign-in spec can type them (verify the export at implementation; the fallback is the invite-token flow read from captured mail).

### 5.9 Authorization and stub limits

- Every API spec builds requests with `api.ts`, which attaches role cookies and asserts the response envelope shape (`data`, `ts` for `/api/v1`).
- Unknown-role and anonymous cases assert `401`/`403`; these are also the cross-surface guard tests.
- **R2 credential save is intentionally not covered as a success.** `probeR2` requires the endpoint to match `https://<32 hex>.r2.cloudflarestorage.com` and calls it with `fetch`, so it can be stubbed, but saving those credentials overrides `R2_ENDPOINT` in the running server and points the AWS SDK at a host that does not exist. The spec validates R2 credentials (stubbed probe) and covers save/restore on the email integration instead. This is a documented limitation, not a gap to paper over.

## 6. Test inventory

Every title carries its manual acceptance ID (e.g. `STU-20 assessment apply`) so the automated suite and `docs/specs/acceptance-criteria/` stay cross-referenced. `@smoke` marks the PR subset.

### 6.1 API specs (`e2e/api`, 22 files)

One file per resource section of `API_ENDPOINTS.md`, driven by rows in `fixtures/matrix.ts`:

| Spec | Matrix per row |
|---|---|
| `system.spec.ts` | health, ready, metrics, events (SSE), openapi, docs, 404 |
| `auth.spec.ts` | signup, sign-in, OTP, reset, admin-gate PIN/code/verify, two-factor |
| `chat.spec.ts` | stream + daily budget guard + student-only |
| `academic-years.spec.ts` | CRUD + activation preview/commit |
| `requirements.spec.ts` | CRUD per step |
| `reports.spec.ts` | roster, roster-stats, step-register, user-directory |
| `content.spec.ts` | chatbot knowledge, social links + ordering, profiling form, signup options |
| `me.spec.ts` | launch, overview, stamp, notifications, departments, enrollments, queue, schedule, record, profile, availability, calendar, evidence link |
| `students.spec.ts` | list/board/record/profile/mugshot/reminders |
| `submissions.spec.ts` | list/detail/verify/reply/active-editors |
| `transfers.spec.ts` | create/list/patch/cancel |
| `enrollments.spec.ts` | me/enrollments, department enrollments, completion + revert |
| `departments.spec.ts` | CRUD, year levels, takeover |
| `advisers.spec.ts` | list, patch, assignment |
| `schedules.spec.ts` | adviser schedule read/write |
| `queues.spec.ts` | open/close, list, serving start/end/move, removal/restoration |
| `queue-shares.spec.ts` | create, resolve token |
| `evidence.spec.ts` | create/delete, step submission, cancel |
| `storage.spec.ts` | session, complete, delete, session-status, content |
| `integrations.spec.ts` | list, toggle, credentials validate/save/delete, export, authenticators |
| `users.spec.ts` | list, invite, promote, reactivate, role/email updates, block, password reset |
| `audit-logs.spec.ts` | list, filters, pagination, legacy-row shape |

Each row encodes:

1. **Happy path** — correct role, valid body, expected `2xx` and envelope.
2. **Anonymous** — no cookie → `401`.
3. **Wrong surface** — each of the other three roles → `403` (route-dependent allowlists).
4. **Validation** — missing/blank/out-of-enum field → `400` with the zod message, no write.
5. **Concurrency** — one representative write per resource sends a stale `ts` → `409 { data: { code: "TS_ABORTED" } }` and the document is unchanged. A second case sends a never-issued `ts` → `400`.
6. **Persistence** — the assertion re-reads through the API, not from the response alone.

Matrix rows are data; the spec body is shared. A meta-test fails if a resource listed in `API_ENDPOINTS.md` has no matrix section, which is how "129 documented rows" stays honest without hand-maintaining a count.

### 6.2 UI specs (`e2e/ui`)

| Spec | Covers | `@smoke` |
|---|---|---|
| `sign-in.spec.ts` | register, real sign-in for all four seeded roles, wrong-console recovery, sign-out, session loss, guarded deep links | yes (`AUTH-01…12`, `UI-01…13`) |
| `student-profile.spec.ts` | profile gate, derived student number, consent/medical previews, reload persistence | — |
| `student-steps.spec.ts` | all six steps through their real paths: payment-proof upload, social screenshots, profiling form, mugshot (file + one camera case), consent scan; cancel; returned/resubmit | yes (Step 1 only: `STU-20…25`) |
| `student-queue.spec.ts` | prerequisite block, faculty-presence join, share-link join, position/status, leave/rejoin | yes (`QUE-01…15`) |
| `student-report.spec.ts` | enrollment stamp, report preview, PDF download | yes |
| `officer-review.spec.ts` | nine officer tabs, verify/return/reply, evidence viewer, active editors, mugshot display | yes (`SBO-*`) |
| `officer-settings.spec.ts` | social media links, profiling form, stamp, overview, reports | yes |
| `instructor-queue.spec.ts` | availability, intake + share link, serve, remove/undo, confirm enrollment, revert with reason | yes (`INS-22…57`) |
| `instructor-manage.spec.ts` | departments, students, schedule, enrolled, reports, transfers | — |
| `admin-users.spec.ts` | invite, promote with step-up, role change, block/reactivate, password reset | yes (`ADM-11…23`) |
| `admin-config.spec.ts` | academic years, requirements, departments, adviser mapping, social links, chatbot knowledge | yes (edit + restore) |
| `admin-integrations.spec.ts` | status, toggles, credential validate/save/delete, export, authenticator reset | yes (`ADM-47…81`) |
| `admin-reports.spec.ts` | enrollment summary, user directory, audit log, row caps | — |
| `chat.spec.ts` | open chat, stream a stubbed answer, budget/limit message | — |
| `calendar.spec.ts` | connect (stubbed consent), sync, disconnect | — |
| `notifications.spec.ts` | unread counts, read markers, cross-role notification | — |
| `docs.spec.ts` | public docs, route table, unknown route renders `NotFoundPage` | — |

Shared UI rules: fresh context per test (except seeded `storageState`), no `waitForTimeout`, web-first assertions only, downloads captured with `page.waitForEvent("download")`, uploads through the real file input (`setInputFiles`), and camera via Chromium flags (`--use-fake-device-for-media-stream`, `--use-fake-ui-for-media-stream`) in the single mugshot-camera case.

Note: `docs/specs/acceptance-criteria/README.md` still says unknown routes redirect to `/`; `router.tsx` now renders `NotFoundPage`. The spec asserts the current code and flags the manual doc drift in its comment (do not encode the stale claim).

### 6.3 Serial specs (`e2e/serial`)

These mutate global singletons and run after the parallel projects:

- `academic-year-activation.spec.ts` — activation preview, commit, consequences, restore.
- `requirements-edit.spec.ts` — edit a requirement, verify propagation to the student surface, restore.
- `integration-toggle.spec.ts` — toggle `googleForms` off/on with step-up, verify student/officer effect, restore.
- `admin-step-up.spec.ts` — PIN → captured code → TOTP, wrong-code attempts, lockout, reset.

Each runs `workers: 1`, snapshots the affected documents before the test and restores them in `afterEach`, including the integration `version`/attribution fields.

### 6.4 Expected failures

Documented current-behavior oddities, encoded with `test.fail("<ID> — <reason>; see docs/specs/acceptance-criteria/README.md")` at the point a spec reaches them:

| Behavior | Spec |
|---|---|
| Forgot Password only shows contact guidance; no reset mail arrives | `sign-in.spec.ts` |
| Student Number prompt **Dismiss** clears the error instead of dismissing the prompt | `student-profile.spec.ts` |
| Admin Students reminder / queue-link actions blocked by authorization or routing | `admin-users.spec.ts` |
| Queue share-link *switching* is not established by the current join call | `student-queue.spec.ts` |
| `/queue` has no initial-step error/Retry panel | `student-queue.spec.ts` |
| Report review offers Open full page / Download PDF, not Print | `student-report.spec.ts` |
| No admin backup/restore or one-click restart control | `admin-config.spec.ts` |
| `GET /api/v1/audit-logs` throws `Invalid time value` for rows missing `createdAt` | `audit-logs.spec.ts` (seeds one legacy row) |

Because `test.fail()` makes the run red when the assertion *passes*, fixing a behavior forces the annotation to be removed in the same change.

### 6.5 Meta and guard specs (`e2e/meta`)

- `manifest.spec.ts` — every spec file under `e2e/` is declared in `e2e/meta/manifest.ts` with a minimum test count; each file's `test(`/`test.describe(` count meets it. Catches a spec that silently collects zero tests.
- `environment.spec.ts` — `DATABASE_URL` name matches the guard; seed summary reports >0 users/sessions/steps/uploads; `.artifacts/mail.jsonl` exists after a mail-generating flow; `.artifacts/external-calls.log` is empty; fake S3 reports the expected object count; boot log says `SERVE_WEB=true`.
- `conventions.spec.ts` — no `test.only` anywhere; every `test.fail`/`test.skip` has an ID and a reason; no spec imports `apps/server/src` (dist imports only).

### 6.6 Smoke set

Tagged `@smoke` and included in `--project=smoke`:

1. Four-role sign-in + wrong-console + unauthorized deep links.
2. Student registers, completes profile, applies for assessment with a real upload.
3. Officer verifies Step 1; student sees the verified stamp after reload.
4. Officer returns Step 1 with a reason on a second student; student resubmits.
5. Five verified steps → queue joins → officer serves → confirms enrollment → student sees enrolled + report.
6. Admin edits a requirement, sees it on the student surface, restores it.
7. Admin invites a user, promotes with step-up, then blocks.

## 7. Conventions

- **No arbitrary waits.** `expect(locator).toBeVisible()`/`toHaveText()` only. `page.waitForLoadState("networkidle")` is forbidden (SSE keeps a connection open).
- **No absolute timestamps.** Assert relative/format, never "now equals".
- **No shared mutable records.** A spec creates or selects its own fixture; mutations go to `e2e-<tag>` records, never to `admin@buksu.edu.ph` or anything in the real `.env`.
- **No app-code test hooks** beyond the one `R2_FORCE_PATH_STYLE` flag. No `data-testid` additions, no `NODE_ENV` branches in the app.
- **Presence and sweeps.** Seeded `presence` rows get `lastActiveAt = now`; any spec that waits longer than `AVAILABILITY_IDLE_MS` must refresh presence. Uploads are finalized promptly so `sweepOrphanedUploads()` does not delete them.
- **Rate limits.** Seeded sessions bypass the sign-in limiter. Specs that do sign in stay well under 20 attempts per 5 minutes; a spec that must exceed it restarts the API or waits, documented inline.
- **Timestamps.** `api.ts` keeps the last `ts` per document and exposes `staleTs()` so the 409 cases are one line.
- **Test IDs.** Titles start with the manual ID (`STU-20 …`); if no manual ID exists, use the area and a short verb phrase.

## 8. Artifacts and reporting

Playwright config:

```ts
use: {
  baseURL: "http://localhost:3000",
  trace: "retain-on-failure",
  screenshot: "only-on-failure",
  video: "off",
  actionTimeout: 15_000,
  navigationTimeout: 30_000,
}
outputDir: "e2e/test-results"
reporter: [["list"], ["html", { outputFolder: "e2e/report", open: "never" }]]
forbidOnly: !!process.env.CI
failOnFlakyTests: !!process.env.CI
retries: process.env.CI ? 2 : 0
timeout: 90_000
expect: { timeout: 10_000 }
```

Add to `.gitignore`: `e2e/.auth/`, `e2e/.artifacts/`, `e2e/report/`, `e2e/test-results/`, `playwright-report/`.

CI uploads `e2e/report` and `e2e/test-results` on failure (and the full suite's artifacts nightly).

## 9. CI

### PR — `.github/workflows/ci.yml`, new `e2e-smoke` job

1. `actions/checkout`, pnpm, Node **24** (the server requires `24.x`; the existing job uses 22 and should be corrected while there).
2. MongoDB `mongo:7` service on 27017 with `--replSet rs0 --bind_ip_all`; a step runs `mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'` and waits for `PRIMARY`.
3. `pnpm install --frozen-lockfile`.
4. `pnpm exec playwright install --with-deps chromium`.
5. `E2E_DATABASE_URL=mongodb://127.0.0.1:27017/erpsys_e2e_ci pnpm test:e2e:smoke` (the `build` inside the script covers both apps).
6. Upload report/traces on failure.

### Nightly — `.github/workflows/e2e-full.yml`

`schedule: cron "37 2 * * *"` (off the hour), `workflow_dispatch`, and `push` to `main`. Same service container, runs `pnpm test:e2e`, `timeout-minutes: 60`, uploads artifacts always. `serial` runs after `api`+`ui` through project dependencies, so the job needs no orchestration.

`pnpm check` stays as is; `check:e2e` is optional in the job until the implementation is stable.

## 10. Risks

| Risk | Mitigation |
|---|---|
| `forcePathStyle` hard-coded → fake S3 unreachable | Add `R2_FORCE_PATH_STYLE` (default false). Fallback: `dns.lookup` patch in `boot.mjs`. |
| Browser PUT to fake S3 blocked by CORS | Fake S3 answers `OPTIONS` with permissive CORS; a `storage.spec.ts` case asserts it. |
| Sweeps close seeded presence / delete orphan uploads | Fresh timestamps at seed time; finalize uploads immediately; no >90 min waits. |
| Rate limiters (sign-in, chat, admin PIN) trip during long runs | Seeded sessions; unique accounts; explicit budgets in fixtures; PIN attempt budget is per run, not per spec. |
| SSE keeps connections open | No `networkidle`; assert on rendered text and `data:` frames via `request` where needed. |
| PDF page count drift | Assert ≥1 page and filename; exact page counts only in a dedicated report spec. |
| `serial` project disturbs later suites | Runs last via `dependencies`, restores singletons in `afterEach`. |
| Trace files bloat CI | `retain-on-failure`, 7-day artifact retention. |
| Legacy audit rows have no `createdAt` | Seeded legacy row in `audit-logs.spec.ts`, marked `test.fail`. |

## 11. Acceptance criteria for the implementation

The work is done when all of the following hold and are demonstrated, not asserted:

1. From a clean checkout on Windows and on the CI Ubuntu runner: `pnpm install && pnpm test:e2e` exits `0` and drops its `erpsys_e2e_*` database afterwards.
2. The run refuses to start if `DATABASE_URL` is not an `erpsys_e2e_` database, if Mongo is unreachable, or if the replica set is not primary.
3. `pnpm test:e2e:smoke` exits `0` in CI on a PR, and the job is required.
4. Every one of the 22 `/api/v1` resource sections in `API_ENDPOINTS.md` has matrix coverage; the manifest meta-test proves it.
5. Every route in `apps/web/src/app/router.tsx` and every tab in `OFFICER_TABS` / `ADMIN_TABS` / instructor views is visited by at least one passing spec; the coverage table in this spec is updated with the final file names.
6. All six student steps are exercised through their real input paths, including one real presigned upload and one camera capture.
7. A stale-`ts` write returns `409 TS_ABORTED` for every guarded resource, and a never-issued `ts` returns `400`.
8. `e2e/meta` proves: no `test.only`, manifest counts met, seed touched >0 documents, zero unstubbed external calls, fake S3 received the uploaded objects.
9. The eight expected failures are the only `test.fail()` annotations, each with an ID and a reason; the suite is green with them.
10. A failure in any UI spec leaves a trace and a screenshot under `e2e/test-results/`; the HTML report opens.
11. Locally, `retries` is `0` and no spec is order-dependent: `playwright test --project=ui -g "student"` passes in isolation as well as in the full run.
12. `pnpm test` still runs only Vitest and is unaffected; `pnpm check` still passes; `pnpm --filter web build` still passes.
13. Implementation adds documentation at the end: E2E commands in `AGENTS.md`, an entry in `docs/README.md`, and a link from `docs/specs/acceptance-criteria/README.md`. (Deliberately excluded from this spec-only change.)

## 12. Open questions

1. **`R2_FORCE_PATH_STYLE`**: approve the one-line production change (`lib/storage/client.ts` + `env.ts`), or prefer the `dns.lookup` patch that leaves app code untouched? Default in this spec: add the flag, default `false`.
2. **PDF library**: `pdf-lib` (small, page count) vs `pdfjs-dist` (heavier, also text extraction later). Default: `pdf-lib`.
3. **`pnpm check`**: include `check:e2e` in the root `check` script once the suite is stable, or keep it separate?
4. **Full suite on `main` pushes**: run nightly only, or also on every push to `main`? Default: nightly + `main`.
5. **Staging mode**: should an opt-in `E2E_BASE_URL` allow running the smoke set against a deployed origin (no local Mongo/seed), or stay strictly local? Default: local only for now.

## 13. Suggested implementation order

| Phase | Deliverable | Exit check |
|---|---|---|
| 0 | `playwright.config.ts`, `boot.mjs`, fake S3, Mongo lifecycle, fetch stubs, seed + auth helpers | One placeholder API spec and one UI spec pass; DB dropped |
| 1 | API matrix (`e2e/api` + `fixtures/matrix.ts`) | 22 resource files green, including 401/403/400/409 |
| 2 | Auth, role guards, student profile + Step 1 (`@smoke`) | Smoke set green locally |
| 3 | Remaining student steps, officer review, uploads, PDFs | Student + officer journeys green |
| 4 | Queue, enrollment, instructor manage, transfers | End-to-end enrollment story green |
| 5 | Admin users/config/integrations/reports | Admin surfaces green |
| 6 | Chat, calendar, notifications, docs, previews | Optional areas green |
| 7 | Serial singleton specs, expected failures, meta tests | Full suite green with annotations |
| 8 | CI smoke + nightly, AGENTS/docs updates | PR job green; nightly artifact uploaded |
