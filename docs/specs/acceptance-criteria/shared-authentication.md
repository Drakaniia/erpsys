# Shared, public, and authentication acceptance criteria

**Scope:** All public/authentication routes, shared shell controls, redirects, account linking/recovery, and cross-role behavior. All results are initially **NT**.

**Setup:** Disposable accounts for Student, SBO Officer, Enrollment Officer, and Admin; one unregistered Google account; valid and expired password-reset/email-code links where the local environment supports them; one incomplete student profile; a multi-surface SBO account. Never place passwords or secrets in this document.

## 1. Entry points, public documentation, and routing

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SHR-01 | Open `/` while signed out. | Redirects to `/login`; no protected content appears. | NT |
| SHR-02 | Open `/` while signed in as each role. | Redirects to Student, SBO Officer, Enrollment Officer, or Admin home respectively. | NT |
| SHR-03 | Open `/docs` signed out. Select the ERPSYS logo and Sign in. | Documentation loads; both controls go to `/login`; lazy-loading state is understandable. | NT |
| SHR-04 | Exercise every documentation group/section link, mobile **Browse documentation**, FAQ disclosures, and **Skip to documentation**. | Anchors reach the named section, disclosure opens/closes, active-section highlighting follows scrolling, and skip focus works. | NT |
| SHR-05 | On auth screens select **How ERPSYS works** and browser Back. | `/docs` opens and Back restores the expected auth route without losing unrelated state. | NT |
| SHR-06 | Open an unknown URL signed out and signed in. | Redirects through `/` to login or role home; no visible not-found page is expected. | NT |
| SHR-07 | Open an internal legacy `#/student?...` URL and an unsafe/external-looking hash. | Valid internal hash routes to the SPA destination; unsafe values are not treated as internal navigation. | NT |
| SHR-08 | Directly open each protected route signed out, including a query string. | Redirects to login with an internal intended destination; after compatible sign-in, destination is restored. | NT |
| SHR-09 | Open `/student`/`/queue`, `/officer`, `/instructor`, `/admin` under every role. | Student: student/queue; SBO Officer: officer + student/queue; Enrollment Officer: instructor; Admin: admin. Other surfaces redirect to role home. | NT |
| SHR-10 | Attempt protected API reads/writes without a session and with an incompatible role. | Server rejects unauthorized access; client visibility is not the only protection. | NT |
| SHR-11 | As a student with no profile, open each protected and allowed completion route; complete the profile. | Nonallowed paths go to `/complete-profile`; allowed routes remain available; the saved internal destination resumes after completion. | NT |

## 2. Sign in — `/login`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| AUTH-01 | Inspect initial sign-in and loading states. | Email, Password, Forgot password, Sign in, Create an account, and integration-dependent Google/Turnstile controls appear; session loading is indicated. | NT |
| AUTH-02 | Submit empty fields, malformed email, and missing password. | Browser/client validation prevents submission with relevant field feedback. | NT |
| AUTH-03 | Sign in with incorrect credentials and then correct them. | Failure uses generic recovery guidance without disclosing account details; correcting input clears stale errors; success enters `/loading` then the correct surface. | NT |
| AUTH-04 | During a credential failure with Google enabled, use the additional Google recovery action. | Starts the available Google recovery path without losing the intended console destination. | NT |
| AUTH-05 | Activate Sign in repeatedly and interrupt network access. | Pending state prevents duplicate submission; network/verification/expiry/challenge errors show their defined recovery messages. | NT |
| AUTH-06 | Select **Continue with Google** for eligible, unregistered, already-linked, and not-yet-linked sessions. | Eligible/linked users continue; account-link confirmation appears where required; unregistered/error cases reach defined recovery rather than a blank screen. | NT |
| AUTH-07 | In **Link Google Account?**, use Cancel and Link Account. | Cancel makes no change; Link Account starts linking and returns through the correct session route. | NT |
| AUTH-08 | Select **Forgot password?** and **Create an account**. | Opens `/login/forgot-password` and `/login/register` respectively. | NT |
| AUTH-09 | Visit `/login`, registration, forgot, and reset while already authenticated. | Authenticated users are redirected to their role home instead of seeing those forms. | NT |
| AUTH-10 | If Turnstile is enabled, test load, successful challenge, expiry, timeout, load error, and **Retry**. | Sign-in waits for a valid one-use token; expiry/failure prevents an invalid submission; Retry obtains a usable challenge without duplicate widgets. | NT |

## 3. Student registration — `/login/register`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| REG-01 | Inspect form with available academic years. | Full name, student number, academic year, course/year, email, password/strength, confirmation, optional Turnstile/Google, Create account, and Sign in are available; active year preselects. | NT |
| REG-02 | Submit each required field empty, then use malformed/non-numeric student number and invalid email. | Relevant inline errors appear and account creation does not run. | NT |
| REG-03 | Try the disallowed `@student.buksu.edu.ph` registration email pattern. | Validation rejects it as defined by the current registration schema. | NT |
| REG-04 | Test passwords below/above bounds, missing uppercase/lowercase, and mismatched confirmation. | Shared password rules and match validation prevent submission; strength feedback follows input. | NT |
| REG-05 | Search/select courses, Back, change course, and choose year; use keyboard selection. | Course/year picker shows only configured options, changing course resets incompatible year, and selections remain visible. | NT |
| REG-06 | Submit invalid/stale academic-year or course IDs after catalogue changes. | Selection must exist in the loaded catalogue; server rejection is shown inline without creating a partial account. | NT |
| REG-07 | Submit valid details once and while pending. | One account is created, success shows “Creating your account…”, `/loading` opens, and saved placement/profile data is correct after reload. | NT |
| REG-08 | Trigger duplicate-email and other server errors, then correct input. | Inline server error appears; form values remain recoverable; subsequent valid submission works. | NT |
| REG-09 | Load with no open/active year and no configured years. | Placement/submission is blocked with explanatory alert; no invalid account is created. | NT |
| REG-10 | Use optional Google sign-up and the Sign in link. | Google follows the current registration/sign-in path; Sign in returns to `/login`. | NT |

## 4. Profile completion, recovery, codes, and connected accounts

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ACCT-01 | At `/complete-profile`, test derived student number, manual numeric number, year, course/year, and Save and continue. | Derived number is read-only; manual input validates; all placement fields are required; save persists and resumes the allowed destination. | NT |
| ACCT-02 | Submit profile completion with invalid placement and with a server/stale-edit failure. | Inline/server error is visible, no false success occurs, and corrected retry saves once. | NT |
| ACCT-03 | Open `/login/forgot-password`; use its staff/admin guidance and **Back to sign in**. | Guidance is displayed; Back returns to login. No reset-email submission is expected from this page. | NT |
| ACCT-04 | Open `/login/reset-password` without a token and with an invalid/expired token. | Invalid-link state is shown; new password cannot be applied. | NT |
| ACCT-05 | With a valid token, test invalid/mismatched and valid passwords. | Shared password rules apply; success updates the password, returns to login, and old password no longer authenticates. | NT |
| ACCT-08 | At `/settings/accounts`, inspect identity/providers; link Google using Cancel then confirmation. | Cancel leaves accounts unchanged; confirmation links the correct account, reloads state, and resumes valid destination/role home. | NT |
| ACCT-09 | Trigger linking conflict/OAuth errors and use `/auth/error` recovery actions available for that state. | Password sign-in, Connect Google, Skip, or Return to sign in appear only as appropriate and lead to a usable session/recovery state. | NT |
| ACCT-10 | If email integration is enabled, request/enter an email verification code; test invalid, expired, and correct codes. | State/errors update correctly; successful verification persists and any warned credential/session clearing occurs. | NT |
| ACCT-11 | Sign in through `/loading` to a destination incompatible with the account; use Continue and Choose another account. | Wrong-console dialog explains mismatch; Continue enters own console; Choose another account signs out and preserves the intended destination. | NT |
| ACCT-12 | Sign in as a Google adviser with Calendar available/unavailable. | Successful connection proceeds to instructor; failure still provides a usable console path with Schedule warning. | NT |

## 5. Shared application shell, menus, notifications, and dialogs

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| UI-01 | Use **Skip to content**, role-home link, and console headings on every surface. | Focus reaches main content; home opens the correct surface; document title/description/canonical path match the page. | NT |
| UI-02 | As multi-surface SBO, open surface switcher, select each surface, outside-click, and Escape. | Menu marks the current surface, navigates correctly, and closes without accidental action. | NT |
| UI-03 | Open profile menu; inspect avatar/initial, name, email, and role; outside-click/Escape. | Identity matches the session and menu closes predictably. | NT |
| UI-04 | Open **Console Help** on officer/instructor; use Help/Close Help, Show highlight, Highlight when available, callout dismissal, and reopening. | Correct surface guide opens, highlights available targets, and seen state is scoped to account/surface. | NT |
| UI-05 | As officer-capable user open **My stamp**; test blank/80+ character names, valid/invalid signature upload, Cancel, Save, Done, and uploads disabled. | Validation/errors appear; saved name/signature persist; cancel makes no change; existing signature remains visible when new uploads are off. | NT |
| UI-06 | Use Sign Out as student/officer/admin and with no instructor queue activity. | Session ends, in-flight/query/persisted caches clear, login shows signed-out toast, and protected Back navigation fails. | NT |
| UI-07 | As instructor with queue open, waiting students, or active service, use Sign Out; Cancel then confirm. | Confirmation identifies consequences; Cancel preserves session/queue; confirm unassigns/closes intake as described, leaves queued students incomplete, and signs out. | NT |
| UI-08 | Simulate sign-out network failure and sign out in another tab. | Failure shows retry guidance without false success; other tab clears session snapshots/query state. | NT |
| UI-09 | Expire a session while using a protected page. | Redirects to login with expired-session toast; reason parameter is removed after display. | NT |
| UI-10 | Open notifications; use bell, Close, outside/Escape, View, report action, and left-swipe dismissal. | Unread badge/current items display; opening marks read; View follows recognized step targets; empty state says All caught up; report action does not dismiss/read-change unexpectedly. | NT |
| UI-11 | For shared confirmations, test Cancel, confirm, backdrop/Escape, busy, and repeated click. | Correct destructive/warning styling and labels appear; busy prevents duplicate submission and dismissal where implemented. | NT |
| UI-12 | For shared modal/dropdown controls, test Tab trap, focus restore, arrows, Home/End, Enter/Space, Escape, typeahead, multi-select Clear, and pagination sizes. | Keyboard and pointer behavior match visible selection; pagination changes page/size without impossible page values. | NT |
| UI-13 | Trigger an API timeout/server failure, ordinary 4xx, `409 TS_ABORTED`, and step-up-required `403`. | Supported transient reads retry; ordinary client failures are not blindly retried; stale-edit error asks reload; protected operation opens step-up and retries only after success. | NT |

## Shared presentation sign-off

- [ ] All applicable route and role checks are P or have an accepted, documented limitation.
- [ ] Authentication, sign-out, deep links, and profile completion were repeated in a fresh browser profile.
- [ ] External Google/Turnstile/email states used for the demo were verified immediately beforehand.
- [ ] No credentials, session tokens, real reset codes, or personal account data are included in evidence.
