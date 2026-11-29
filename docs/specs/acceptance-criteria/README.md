# ERPSYS acceptance criteria and presentation checklist

## Purpose

This suite is a manual acceptance checklist for the **currently implemented ERPSYS web application**. It covers every registered route, every console section, user-visible controls, primary and alternate workflows, validation and error handling, and data persistence. It does not assert that any flow has passed: every result starts as **NT — Not tested**.

Use the role files separately or run the end-to-end script before a presentation. Expected results describe the behavior visible in the current implementation. A checkbox means the tester observed the expected behavior and recorded evidence; it is not a code-review approval.

## Documents

- [Shared, public, and authentication](shared-authentication.md) — routing, sign-in/up/out, account recovery/linking, documentation, shared menus, notifications, dialogs, and role access.
- [Student](student.md) — profile completion, six steps, evidence, profiling, chat, notifications, queue, and enrollment report.
- [SBO Officer](sbo-officer.md) — submission review, decisions, evidence, camera capture, SIMS, social links, profiling form, and reports.
- [Enrollment Officer](enrollment-officer.md) — departments, schedules, queue intake/service, enrollment/reversion, roster/reminders, transfers, and reports.
- [Administrator](administrator.md) — all 13 admin sections, account lifecycle, configuration, protected integration operations, and reports.
- [End-to-end presentation run](end-to-end.md) — ordered cross-role scenarios and final go/no-go checklist.

## Routes covered

The route table in `apps/web/src/app/router.tsx` is the coverage baseline.

| Route | Current destination or surface | Checklist |
|---|---|---|
| `/` | Login for signed-out users; role home for signed-in users | Shared |
| `/docs` | Public user documentation | Shared |
| `/login` | Credential and optional Google sign-in | Shared |
| `/login/register` | Student registration | Shared |
| `/login/forgot-password` | Contact-staff recovery guidance | Shared |
| `/login/reset-password` | Token-based password reset | Shared |

| `/loading` | Post-authentication routing and wrong-console recovery | Shared |
| `/auth/error` | Authentication/linking recovery | Shared |
| `/settings/accounts` | Connected accounts and email verification | Shared |
| `/complete-profile` | Required student profile completion | Shared and Student |
| `/student` | Progress, optional Chat, and Profile tabs | Student |
| `/queue` | Enrollment queue and shared queue links | Student |
| `/officer` | Nine SBO Officer tabs | SBO Officer |
| `/instructor` | Students, Reports, department tabs, and Manage | Enrollment Officer |
| `/admin` | Thirteen Administrator tabs | Administrator |
| `*` | Redirect to `/`; there is no visible 404 page | Shared |

## Test record

Record this once per test run:

- Date/time and tester:
- Local build/commit:
- Browser/device and viewport:
- Base URL:
- Active academic year and semester:
- Test accounts by role (use aliases, never passwords):
- Test departments and student records:
- Enabled integrations:
- Known non-production data reset point:

### Result codes

- **P — Pass:** All expected results were observed, including required persistence and error behavior.
- **F — Fail:** Any expected result was not observed. Record the actual result and defect reference.
- **B — Blocked:** A prerequisite or unavailable integration prevented execution. Record the blocker.
- **N/A — Not applicable:** The documented state cannot apply to this run; explain why.
- **NT — Not tested:** Default. No execution claim is made.

For each failed or blocked item, record **actual behavior, reproducible steps, browser console/network evidence, screenshot, and owner**. Do not mark a whole workflow P when only its opening screen was checked.

## General acceptance rules

1. **Control behavior:** Activate the named control by pointer and, where relevant, keyboard. Confirm visible feedback, correct destination or mutation, and no duplicate operation from double activation.
2. **Validation:** Test empty, malformed, boundary, and server-rejected input. A disabled button alone is not sufficient when the interface also defines an error message.
3. **Persistence:** After each create/update/delete/decision, reload and, where applicable, open the affected page in another role/account. Confirm the change survives and related counts/statuses agree.
4. **Errors:** Simulate denied permission, offline/network failure, and stale/concurrent edits where safe. The interface must preserve recoverable input and expose the documented error/retry path.
5. **Role isolation:** Test direct URLs, not only hidden navigation. Client redirects do not prove server authorization; protected API attempts must also be rejected.
6. **State coverage:** Exercise initial loading, populated, empty, and failure states. Test conditional controls in both their enabled and disabled conditions.
7. **Presentation safety:** Use disposable accounts and non-production files/forms. Do not export real credentials, purge accounts, activate a new year, or revoke real enrollment solely for a demonstration.

## Current-behavior checks that need special attention

These are documented observations, not executed-test findings:

- Forgot Password currently provides contact guidance; it does not send a reset email from that page.
- Unknown routes redirect rather than display a 404 page.
- Admin Students exposes reminder controls and queue links whose current authorization/routing may prevent completion. Run ADM-03 carefully and record the actual result.
- Student Number Prompt’s **Dismiss** currently clears its error rather than dismissing the prompt.
- Queue shared-link switching wording exists, but successful switching is not established by the current join call.
- `/queue` has no equivalent explicit initial-step error/Retry panel to the Progress tab.
- The report review provides **Open full page** and **Download PDF**, not a dedicated Print button.
- No admin UI for full database backup/restore or one-click server restart was found. Integration `.env` export is not a backup.

## Presentation completion rule

The application is ready to present only when:

- every presentation-critical scenario in the end-to-end file is P;
- every control to be demonstrated is P in its role file;
- there are no open critical/high failures in the demonstrated paths;
- blocked external integrations have been replaced by an explicit, rehearsed explanation rather than an untested live action;
- test data is clean, the active year is correct, and the presentation accounts can sign in;
- remaining failures and limitations are recorded with an agreed workaround.
