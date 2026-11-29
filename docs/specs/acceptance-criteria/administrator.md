# Administrator acceptance criteria

**Route:** `/admin` with 13 query-selected tabs. **Access:** `ADMIN` only. All results initially **NT**.

**Safety:** Use a non-production environment and disposable accounts/departments/years/forms. Do not execute purge, year activation, integration export/disable, credential reset, or authenticator reset against real presentation data without a restore point and explicit test owner. Never paste credentials or exported `.env` content into evidence.

**Setup:** Two admin accounts, verified/unverified users in every role, active/blocked accounts with and without activity, an active year plus an empty year, open/empty queues, editor sessions for lock tests, and integration-specific test credentials.

## 1. Console access, navigation, and refresh

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-01 | Open `/admin` and all 13 tabs; reload valid/invalid `tab` URLs. | Overview, Users, Students, Passwords, Departments, Adviser Mapping, Academic Years, Requirements, Profiling Form, Chatbot Knowledge, Integrations, Reports, Audit Log open correctly; unknown tab falls back to Overview. | NT |
| ADM-02 | Use number shortcuts `0–9`, `H`, `?`, and tab arrows/Home/End. | Mapped tabs open (Students/Passwords/Audit Log have no number); keyboard selection/focus and horizontal overflow work. | NT |
| ADM-03 | Visit with no active year, including direct year-gated tab URLs. | Profiling Form and Reports tab buttons are disabled; direct URLs show the child’s no-active-year empty state rather than a shell redirect. | NT |
| ADM-04 | Use global **Refresh** on each tab, including while refreshing. | Registered tab data refetches, control spins/disables, and unrelated edits are not silently submitted. | NT |
| ADM-05 | Open another admin/user in a second session and edit the same resource; trigger `409 TS_ABORTED`. | Active-editor warnings/save blocks appear where implemented; stale writes are rejected and the current record can be reloaded. | NT |
| ADM-06 | Attempt admin routes/APIs signed out and as every non-admin role. | Client redirects to appropriate home/login and server rejects protected operations. | NT |

## 2. Overview — `?tab=overview`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-07 | Inspect headline, In line now, Being served, Not yet verified, step chart/legend/tooltip/screen-reader table, Queue movement, Department lines, Account mix, Latest admin changes. | Values reflect active-year source data and visual/table representations agree; loading/empty variants are meaningful. | NT |
| ADM-08 | Select account-role rows, Department lines, Audit log, and Activate academic year where offered. | Users opens with the chosen role filter; other controls open the correct tab/action. | NT |
| ADM-09 | Compare no active year, no submissions/accounts/actions/queue activity, and populated states; induce overview request failure. | Current panels/empty copy match the state; no fabricated zero/chart success appears. Record the actual failure behavior because no dedicated overview Retry panel is defined. | NT |
| ADM-10 | Leave visible/background and make a submission, queue change, or admin change elsewhere. | Polling/focus updates relevant counts/recent actions consistently without duplicate panels. | NT |

## 3. Users — `?tab=users`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-11 | Select **Add account**; test blank/over-limit name, invalid/over-limit email, duplicate, valid invitation, Cancel, and repeated Send. | Trimmed required name max 100/email max 254 validation applies; Cancel discards; one valid invitation is sent and one-time one-hour password-choice copy is accurate. | NT |
| ADM-12 | Inspect invited account and use invitation expired/valid links. | Invitation creates the intended pending account only once; expiry is enforced; successful password choice activates the account with correct role/default. | NT |
| ADM-13 | Search name/student number/email, filter each role/org, Refresh users, paginate 25/50/100, and reload. | Debounced filters and URL state persist; page resets appropriately; total/order/current slice are correct; out-of-range page is repaired. | NT |
| ADM-14 | Inspect active/blocked rows, selection/select-all, filtering after selection, loading/error/empty + Retry. | Identity/student number/role/blocked/org/joined values are accurate; selection covers only current page and prunes vanished rows; error/empty states recover. | NT |
| ADM-15 | Promote eligible Student to SBO; Cancel then confirm; reload and test officer sign-in. | Confirmation explains evidence/stamp/mugshot access; role persists, historical records remain consistent, and new access is effective. | NT |
| ADM-16 | Demote SBO to Student and attempt self-demotion. | Self-demotion is disabled/rejected; confirmed demotion preserves historical stamps as described and removes officer access. | NT |
| ADM-17 | Promote verified active non-admin to Admin; try unverified, blocked, already-admin, and without step-up. | Verified-email/preconditions and step-up are enforced; success revokes target sessions and grants admin role once. | NT |
| ADM-18 | Use bulk Promote/Demote/Delete with mixed eligibility and Clear selection. | Dialog identifies excluded rows; only eligible selected accounts change; count/selection and toasts reflect actual result. | NT |
| ADM-19 | Delete a no-activity account, an account with records, self, and last active admin. | No-activity account may be permanently removed by initial Delete; records-bearing account becomes blocked; self/last-admin protections hold. | NT |
| ADM-20 | Delete an Enrollment Officer with mapping/availability and inspect related data. | Warning matches effect: mapping/availability/calendar data are handled as described and protected history remains consistent. | NT |
| ADM-21 | Reactivate a blocked disposable account; Cancel, fail step-up, then confirm. | Role/linked records return, sessions revoke, canceled queues/removed calendar data are not falsely restored, and step-up is required. | NT |
| ADM-22 | Permanently purge blocked account using wrong/correct typed name; try active, self, and last admin. | Only blocked eligible account with case-insensitive trimmed name match can be purged after protection/step-up; irreversible related-record warning is accurate. | NT |
| ADM-23 | Simulate role/delete/reactivate/purge API failures and concurrent edits. | Error toast identifies failure, no false row state remains, active-editor/timestamp protection holds, and retries do not duplicate mutations. | NT |

## 4. Students — `?tab=students`

The roster controls are shared with Enrollment Officer; execute full filter/detail/pagination coverage there as well.

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-24 | Open Students; inspect initial **All departments**, scope buttons, academic-year default/options, and no-year state. | Admin begins college-wide; configured years including newest/active behave as implemented; data matches selected period. | NT |
| ADM-25 | Apply course/year/status buckets, step/state, enrolled, unassigned, search, sort, stats filters, Clear, and Load more. | Combined URL-backed filters, counts, unique cursor pages, sorting, and selection reset behave like the roster contract. | NT |
| ADM-26 | Open student/steps drawer and inspect every step/reply/queue timestamp; trigger error/empty states. | Correct student record loads, SBO evidence guidance is shown, and detail/list failures offer usable recovery. | NT |
| ADM-27 | Select students and use bulk/detail **Remind**. | Record the actual result. Current UI exposes the action, but its server mutation is instructor-only; do not accept a visible button as proof of a working admin reminder. | NT |
| ADM-28 | Select a roster queue-status link as Admin. | Record the actual result. Current target is `/instructor?dept=…`, which admin role guarding redirects away from; confirm no unauthorized queue access occurs. | NT |
| ADM-29 | Leave roster visible and change progress/queue elsewhere. | Polling/focus refreshes stats/rows without duplicates or stale selections; admin remains all-scoped server-side. | NT |

## 5. Passwords — `?tab=passwords`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-30 | Search with 0–1, 2+, matching, and nonmatching characters; induce search failure. | Search starts at two characters and returns at most the UI page of 20; loading/no-results guidance appears. Record actual error behavior because no explicit search-error panel is defined. | NT |
| ADM-31 | Select **Reset Password** for a Student; inspect selected identity and test password rules/strength/mismatch where applicable. | Correct modal opens; 12–128 characters with uppercase/lowercase and shared validation are enforced. | NT |
| ADM-32 | Cancel then confirm valid reset; sign in with old and new passwords. | Cancel preserves old password; confirmed reset closes/resets form, success toast appears, new password works and old fails. | NT |
| ADM-33 | Attempt reset for self and non-Student account, editor-blocked user, repeated submit, and server failure. | Self/non-Student are rejected by server; lock/pending prevent unsafe submit; failure toast is accurate and no false success occurs. | NT |

## 6. Departments and adviser mapping

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-34 | Add department blank/valid/duplicate; inspect code/name/year levels/status/mappings; reload. | Required name and conflict validation applies; valid department persists once with derived code and defaults. | NT |
| ADM-35 | Inline Edit with blank/unchanged/duplicate/valid; Save/Cancel; test Year levels including empty selection. | Required/error handling and lock/timestamp rules apply; valid rename/offerings persist; empty levels means all. | NT |
| ADM-36 | Deactivate with Cancel then confirm; reactivate; try with active queue entries. | Confirmation explains history/queued effects; inactive department disappears from new student choices as designed; active queue constraints are enforced. | NT |
| ADM-37 | Open Adviser Mapping with no officers/no departments/populated mappings; use Retry after load failure. | Officer identity/current department-level chips and all empty/loading/error states are accurate. | NT |
| ADM-38 | Edit officer departments and per-department levels; Save/Cancel; reload officer console. | Active department toggles and allowed levels save; empty levels means all offered; console picks up changes without demoting the adviser. An empty overall assignment is saved through Remove all. | NT |
| ADM-39 | Use **Remove all** Cancel then confirm; inspect role, queue, and availability. | Confirmation is destructive; assignments clear without role demotion; availability/queue effects match current server behavior. | NT |
| ADM-40 | Test mapping >5 levels, inactive department, concurrent editor, and save failure. | Server schema/ownership rules reject invalid data; error is visible and previous mapping remains recoverable. | NT |

## 7. Academic Years — `?tab=academic-years`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-41 | Create year with missing labels, >30, duplicate, valid; toggle Activate immediately; Cancel. | Both trimmed labels required/bounded; conflict handled; valid year appears once and immediate activation follows the same active-year rules. | NT |
| ADM-42 | Edit active row and try editing non-active row; test blank labels and stale edit. | Only active year exposes Edit; valid labels persist to headers/reports; invalid/stale changes do not overwrite. | NT |
| ADM-43 | Delete empty and has-data years using available controls and direct API attempt. | Empty eligible year requires confirmation and deletes; has-data UI is disabled and server/model protection must be verified rather than inferred from the disabled button. | NT |
| ADM-44 | Open Activate for non-active year; inspect preview counts/previous year/archive/open queues; Cancel. | Preview matches real affected students/stamps/queues; activation does not occur on Cancel. | NT |
| ADM-45 | Attempt activation with any open queue, then finish/close queues and activate a controlled test year. | Open queue blocks with Finish current queues first and server rejects bypass; eligible activation creates one active year and resets current-cycle steps as described. | NT |
| ADM-46 | Reload student, officer, instructor, and admin after activation. | New active year/semester appears, year-gated tabs enable, previous stamps remain historical, and current student steps/queues match activation result. | NT |

## 8. Requirements — `?tab=requirements`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-47 | Add blank, >200, valid requirement using button/Enter; Cancel. | Blank inline error and server bounds apply; valid trimmed item appears once at step 1. | NT |
| ADM-48 | Click label to edit; commit Enter and blur; Escape/Cancel; blank edit. | Valid label persists; cancel restores display; blank edit does not silently save; active-editor/timestamp errors are visible. | NT |
| ADM-49 | Move up/down including boundaries and activate/deactivate items. | Order persists with boundary controls disabled; inactive item is hidden from students but retained in admin. | NT |
| ADM-50 | Delete via Cancel then confirm; simulate list/mutation failures. | Cancel retains item; confirmed delete removes it from students; errors/Retry do not leave false list state. | NT |
| ADM-51 | After each requirement change reload student Assessment and officer detail. | Current active ordered labels agree across admin, student, and review interfaces. | NT |

## 9. Profiling Form — `?tab=profiling-form`

This panel is shared with SBO Officer; run SBO-41 through SBO-47 as Admin too.

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-52 | Create/edit-preview/open-student-link/unlink under Admin and compare with SBO/student views. | Admin can perform the same currently implemented form management flow; metadata/link and student availability agree after reload. | NT |
| ADM-53 | Test active-year/Forms-off states and active-editor conflicts across Admin and SBO sessions. | Creation/editing is blocked appropriately and one session cannot silently overwrite/unlink another’s active work. | NT |

## 10. Chatbot Knowledge — `?tab=chatbot`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-54 | Inspect updater/time/version/word count and editor loaded/loading/error + Retry states. | Metadata matches current knowledge; editor is disabled until loaded/unlocked and failure does not invent content. | NT |
| ADM-55 | Use Bold, Italic, Underline, H1/H2/H3, Paragraph, bullet/numbered list, Undo, Redo, Clear formatting. | Each toolbar action changes only the intended selection/document and Save becomes enabled for dirty valid content. | NT |
| ADM-56 | Add/edit/remove links using empty, invalid protocol, valid HTTP/HTTPS/mailto; Apply and Cancel. | Only allowed protocols save; invalid input shows inline error; Cancel leaves content/link unchanged. | NT |
| ADM-57 | Paste HTML/script-ish content, attempt drop, and save; inspect sanitized output. | Unsafe markup is sanitized, drops are blocked, content remains bounded, and no script executes. | NT |
| ADM-58 | Save valid changes and reload student chat responses/knowledge metadata. | New sanitized HTML/version persists once, audit/knowledge queries refresh, and student assistant uses updated grounding where provider availability allows. | NT |
| ADM-59 | Change tabs with unsaved content; Cancel then Discard. Also reload/close browser with unsaved content. | Tab guard Cancel retains draft and Discard restores latest fetched document; record actual browser-unload behavior because only the tab-navigation guard is implemented. | NT |
| ADM-60 | Attempt >200,000-character content, concurrent edit, and save failure. | Server limit and lock/conflict handling reject unsafe writes; error preserves recoverable local draft without false version increment. | NT |

## 11. Integrations — `?tab=integrations`

### Navigation and switches

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-61 | Inspect row order/status/live count/last-change and select every integration; reload `integration` deep link and mobile **All integrations**. | Google sign-in, Forms, Calendar, Turnstile, R2, Workers AI, Email, Better Auth core appear in current order; selected detail/deep link/mobile back are correct. | NT |
| ADM-62 | Expand each setup guide/provider link and Core configuration; inspect Better Auth feature status. | Guidance matches selected provider; deployment-only names are read-only; Better Auth has no enable switch and status notes are accurate. | NT |
| ADM-63 | For each non-core integration switch off/on with success; use five-second Undo. | Optimistic state and busy are clear; effective flags update across pages/tabs; Undo restores prior enabled state without stale UI. | NT |
| ADM-64 | Disable Turnstile, R2, Forms, Calendar, Workers AI, Email, and Google sign-in individually in a controlled environment. | Displayed consequence matches actual dependent UI: challenge/uploads/profiling/calendar/chat/email/Google provider behavior changes without corrupting existing records. | NT |
| ADM-65 | Simulate switch API/step-up failure. | Optimistic switch rolls back, error appears, no false live status remains, and protected switch is not applied without authorization. | NT |

### Credential editing, validation, save, and reset

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-66 | Inspect every editable credential field/source/secret masking/plain editor/required status/custom key/provider link. | Database override → Custom `.env` → Default `.env` → Missing source is accurate; secrets never display plaintext in ordinary form state. | NT |
| ADM-67 | For each provider, edit required plain values and use **Replace** for secrets; Cancel. | Only intended fields become dirty; secret replacement starts empty; Cancel discards all local drafts and validation approval. | NT |
| ADM-68 | Use **Validate** with invalid and valid disposable credentials; edit after successful validation. | Dry run writes nothing; field/provider 422 and rate-limit errors are clear; exact validated fingerprint enables Save; any edit revokes approval. | NT |
| ADM-69 | Save without validation, after valid validation, and with changed values; inspect restart-required states. | Save is blocked unless dirty and validated; only changed plain/nonempty replacement secret values submit; stored override persists and status says when restart is needed. | NT |
| ADM-70 | Trigger stale-version 409, 429, provider failure, encryption-key unreadable state, and generic save failure; use Reload/Retry. | Correct recovery appears; stale data is not overwritten; retry does not bypass required validation or leak secret content. | NT |
| ADM-71 | Use **Reset to default**, cancel browser confirmation then confirm; verify precedence and enabled state. | Only database overrides clear; enabled switch is preserved; effective values fall back to Custom then original env; step-up is required. | NT |
| ADM-72 | Validate/save/reset each provider’s exact field set: Google client pair; Forms refresh token; Calendar token key; Turnstile keys/hostnames; R2 bucket/endpoint/key pair; Workers account/token; Brevo key/mail-from. | Required/optional rules apply per provider and shared Google prerequisites are respected; Better Auth exposes no editable credentials. | NT |
| ADM-73 | When restart/boot-override warning appears, use **Copy** for `sudo systemctl restart erpsys`. | Exact manual command is copied; UI does not claim to restart the server remotely. | NT |

### Export and authenticator

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-74 | Expand **Export .env**, cancel/fail step-up, then **Show and copy**, **Copy**, and **Download** with disposable credentials. | Step-up gates plaintext export; no-store response is not query-cached; effective integration-only values copy/download with expected filename and core config is excluded. | NT |
| ADM-75 | Inspect exported-file handling and browser/network evidence. | No real secrets are included in tracked files/screenshots/logs; downloaded export is stored securely and deleted after the test. | NT |
| ADM-76 | Inspect Authenticator admins Set up/Not set up; reset self and another admin using Cancel and confirmation. | Correct step-up path applies (self may finish at email code; other admin requires full step-up); device forget/unlock state changes only after confirmation. | NT |
| ADM-77 | After reset, attempt old unlock and next unlock enrollment. | Old authenticator unlock no longer works; next protected operation enrolls a new device as described; unrelated admins remain unaffected. | NT |

### Admin step-up dialog

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-78 | Trigger a protected operation and complete PIN, password when configured, emailed code, and existing authenticator TOTP/backup code paths. | Steps occur in server-directed order, six-digit validation applies, success retries only the original protected request, and sensitive inputs are not persisted. | NT |
| ADM-79 | Test incorrect/expired PIN/password/email/TOTP, short inputs, Cancel/Escape, and repeated Checking submissions. | Gate error is visible, busy prevents duplicates, cancel does not perform the protected mutation, and retry remains possible. | NT |
| ADM-80 | Use **Resend code** before/after cooldown and test expired 10-minute code. | Resend respects 60-second cooldown; latest valid code works; expired code is rejected without advancing. | NT |
| ADM-81 | Complete first authenticator enrollment via QR/manual secret, **Copy backup codes**, and verification; test backup-code format. | Enrollment cannot be bypassed, copied codes are handled securely, valid device code completes enrollment, and backup codes work once within 8–12 character UI rule. | NT |

## 12. Reports — `?tab=reports`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-82 | Select Student Verification Record, Enrollment & Completion Summary, and User Directory with/without active year. | Correct catalogue/descriptions and active-year gating appear; selected report state persists in URL. | NT |
| ADM-83 | For record report, search/select/remove students, generate batch, and trigger search/record failure. | Picker keyboard/multi-select states work; one sheet per selected student is prepared; failures do not produce false PDFs. | NT |
| ADM-84 | Generate Enrollment & Completion Summary and compare by-department/step counts with Overview. | PDF and preview use the same current admin overview data; generator/period/description are correct. | NT |
| ADM-85 | For User Directory apply search, role, org, course, single year level, and every sort; test no matches/cap. | Heading rows, returned/matched counts, filters, and order match Users/source data; cap warning is consistent. | NT |
| ADM-86 | Use Generate PDF, Open full page, Cancel, Download; change report type and reload. | Preparing prevents duplicates; review/download uses real same blob; Cancel saves nothing; incompatible filters drop on kind change and picked students reset on reload. | NT |

## 13. Audit Log — `?tab=audit-log`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| ADM-87 | Search actor/email/path, filter every role and All/Create/Edit/Update/Delete, paginate 25/50/100, and Refresh. | Correct method mapping/results/order appear; filters reset page; previous data remains usable during fetch; global Refresh refetches. | NT |
| ADM-88 | Inspect When, Who, Role, Action, Target, Result, target tooltip/IP where provided, and failed status. | Entries correspond to actual protected mutations; HTTP ≥400 displays Failed · status; sensitive values/secrets are not exposed. | NT |
| ADM-89 | Test loading, no matches, failure + Retry; reload after local filters. | Defined states recover correctly; unlike Users, audit filter state is component-local and is not expected to survive reload in URL. | NT |
| ADM-90 | Perform representative create/edit/delete/integration decisions in another tab and locate their audit entries. | Actor/role/action/target/result and timestamp accurately record completed attempts, including failed operations where supported. | NT |

## Administrator sign-off

- [ ] Every one of the 13 tabs was opened and all presentation controls passed.
- [ ] Account role/block/reactivate/purge safeguards were tested only on disposable accounts, with last-admin/self protections verified.
- [ ] Year activation and integration operations have a restore point, test evidence, and no residual demo configuration damage.
- [ ] Admin Students reminders/queue links have actual outcomes recorded and known failures are excluded or fixed before presentation.
- [ ] No secrets, credential exports, backup codes, personal data, or live tokens are present in this checklist or its evidence.
