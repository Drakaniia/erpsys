# End-to-end acceptance and presentation run

**Purpose:** Rehearse the complete ERPSYS story before presentation. This is an ordered, disposable-data test—not a claim that the workflows currently pass. Use the role files for every individual control and edge case; this file proves the cross-role data flow.

## Test manifest

Complete before starting:

- Build/commit and local URL:
- Browser(s), device(s), and viewport(s):
- Active academic year/semester:
- Demo course/department and year level:
- Student A (full happy path):
- Student B (return/resubmit and missing-step checks):
- Student C (second queue position):
- SBO Officer and Enrollment Officer:
- Administrator and second admin for step-up tests:
- Enabled integrations and verified external test accounts:
- Test files/form/record reset point:
- Evidence folder and defect log:

**Presentation-critical rule:** Any F or unresolved B in Scenarios 1–8 is a **no-go for that live flow**. Either fix and rerun it or remove it from the presentation and rehearse the documented limitation/workaround.

## Scenario 1 — Setup, configuration, and sign-in

**Goal:** The demo starts from a coherent current configuration.

1. Admin confirms the correct academic year, course/year offerings, Assessment requirements, social links, and linked Profiling Form.
2. Enrollment Officer confirms department assignment/year levels and posts a schedule.
3. SBO Officer confirms stamp name/signature.
4. Sign out every account; sign in each role through its intended entry.

**Accept when:**

- [ ] Each configuration value is identical in Admin and the relevant student/officer screen after reload.
- [ ] All accounts land only on their authorized surface; deep-link and wrong-console recovery work.
- [ ] Test data contains no real student records or secrets.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: ADM-34…53, INS-06…21, UI-01…13, AUTH-01…12, SBO-35…47.

## Scenario 2 — Register and complete the student profile

**Goal:** A new student can enter with valid placement.

1. Register Student A with a new disposable email and valid year/course/level.
2. Attempt the key invalid fields before the valid submission.
3. Complete any required profile gate; reload and open Profile.
4. Find Student A in the Enrollment Officer/Admin roster.

**Accept when:**

- [ ] Exactly one account/profile is created; student number/year/course/level agree in all three views.
- [ ] Mandatory completion cannot be bypassed; no empty or invalid placement is saved.
- [ ] Past/current record labels and student identity are correct.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: REG-01…10, ACCT-01…02, STU-11…19, INS-46…50.

## Scenario 3 — Assessment application and SBO decision

**Goal:** Step 1 moves from draft to review to verified, with persistence.

1. Student A reviews requirements, optionally attaches valid proof, and applies after confirmation.
2. SBO opens Assessment, checks SIMS using the available external workflow, and reviews the same submission.
3. Student B applies with intentionally incomplete evidence/details; SBO sends it back with a reason and note.
4. Student B corrects/resubmits; SBO verifies both eligible submissions.

**Accept when:**

- [ ] Student application appears once in the officer list; status and evidence match.
- [ ] Returned reason/note appears only on the intended step and the student can reapply without losing other steps.
- [ ] Verified stamp/officer/time persists on both accounts and counts/progress update.
- [ ] Editor locks, invalid transitions, and failures never produce a false stamp.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: STU-20…25, SBO-07…09, SBO-19…32.

## Scenario 4 — Evidence and Profiling steps

**Goal:** Steps 2–5 accept their actual input paths and complete review.

1. Student A opens official Social Media pages, uploads multiple valid screenshots, and submits.
2. Student A opens the configured Google Form, submits with the required account, checks response, and confirms required answers/status.
3. Student A supplies Mugshot and Consent using file upload; rehearse camera on the presentation device if it will be shown.
4. Test invalid file/link and no-evidence submission; use Cancel submission and verify it leaves the officer review list.
5. SBO reviews evidence/Form answers, sends one disposable item back, then verifies the corrected items; capture one disposable mugshot if that path will be demonstrated.

**Accept when:**

- [ ] Each step uses its actual implemented path; Profiling is not treated as a generic evidence upload.
- [ ] File/link/camera validation and cleanup work; no expired/pending/phantom item becomes evidence.
- [ ] Officer sees the same current files/answers; returned and verified states persist on both sides.
- [ ] Final count is five of six and **Join the queue** appears.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: STU-26…43, SBO-19…47.

## Scenario 5 — Queue join, live status, and serving

**Goal:** The final step uses the correct department line and service order.

1. Before all five verifications, Student C attempts queue entry and records the prerequisite block.
2. Enrollment Officer opens intake and creates/shares the queue link; Student A uses the normal join path and Student C the share path.
3. Student A confirms faculty presence; confirm position and department in student and officer views.
4. Test leave/cancel on a disposable waiting student and rejoin; test Remove/Undo if it will be shown.
5. Officer serves the first eligible student, demonstrates missing-step validation using an ineligible test record, then returns/moves entries as needed.
6. Leave one open queue idle long enough to rehearse Still there/auto-close only if it will be presented.

**Accept when:**

- [ ] Join requires active year, five verified steps, record/level eligibility, and open intake; direct API bypass is rejected.
- [ ] Normal faculty-presence join and share-link join each create only one correct entry; mismatched-course share cannot join.
- [ ] Position/status/schedule/adviser agree after polling and reload; waiting/in-progress Back/Leave restrictions hold.
- [ ] Only the first eligible entry can be served; out-of-level and colleague locks cannot be bypassed.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: QUE-01…15, INS-22…37.

## Scenario 6 — Complete enrollment, report, and revert

**Goal:** Enrollment is final, traceable, exportable, and reversible only with a reason.

1. Officer opens Validate for an all-five-verified served student and confirms enrollment.
2. Student dismisses success, reloads, and opens the Enrollment stamp and report review.
3. Generate and download the student report; compare every step, department, and period.
4. Officer locates the student in Enrolled; filter/search and revert with a valid reason.
5. Verify return to queue #1, then complete enrollment again if needed for final demo data.
6. Generate Enrollment Officer Roster & Progress and Admin Enrollment Summary; compare counts.

**Accept when:**

- [ ] Confirmation creates exactly one completed enrollment and no duplicate queue record; student sees final success/report eligibility.
- [ ] PDF preview and download match the live record; Cancel downloads nothing.
- [ ] Revert requires 10–500 character reason and returns the student to queue #1 with consistent audit/history everywhere.
- [ ] Roster/report counts agree with source records; no unauthorized record exports.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: INS-38…57, STU-44…47, ADM-82…86.

## Scenario 7 — Administration, integrations, and failure recovery

**Goal:** Administrative operations are protected and external failures have rehearsed outcomes.

1. Invite a disposable account, change its role, test verified-email/step-up requirements, then block/reactivate it.
2. Edit a disposable requirement/social link and verify propagation; restore the demo value.
3. Update Chatbot Knowledge with harmless disposable text, save/verify, then restore.
4. Validate disposable integration credentials; exercise stale version/invalid credential handling without saving bad values.
5. Only in an isolated environment, test one integration off/on and Undo plus one protected export with immediate secure deletion.
6. Trigger offline/server failure and stale edit on representative writes; sign out instructor with an active queue and cancel/confirm.

**Accept when:**

- [ ] Self/last-admin/unverified/step-up/editor-lock protections prevent unauthorized or unsafe changes.
- [ ] No stale/invalid configuration is presented as saved; integration state recovers to the intended demo baseline.
- [ ] Failures preserve recoverable data and expose accurate error/retry feedback.
- [ ] Sign-out consequences match the warning and no student is falsely enrolled.
- [ ] Result: NT · Evidence/defects:

Detailed IDs: ADM-11…23, ADM-47…81, SBO-35…47, UI-06…13.

## Scenario 8 — Final fresh-browser presentation rehearsal

**Goal:** Prove the exact sequence that will be shown, not a different test path.

1. Clear test-browser site data only if doing so will not remove needed demo state; sign in with the actual presentation accounts.
2. Run the exact clicks, forms, uploads, filters, reports, and role transitions planned for the presentation.
3. Repeat the student portion at the target mobile viewport and staff portions at the target desktop viewport.
4. Refresh after every major mutation and use a second role/browser to verify it.
5. Close every modal using its intended button; ensure no old toasts, test drafts, sensitive notifications, or account menus remain onscreen.
6. Leave the app on the intended opening page and verify network/external services one final time.

**Accept when:**

- [ ] The rehearsed path completes without unexplained errors, dead buttons, placeholder data, or improvised workarounds.
- [ ] All visible names/counts/files/forms/stamps/reports are correct and appropriate for the audience.
- [ ] Loading/empty/error states do not expose stale data from another account.
- [ ] Every demonstrated action has a passed role-file ID and evidence.
- [ ] Result: NT · Evidence/defects:

## Optional and integration-dependent scenarios

Do not include these in the live presentation unless their full role-file checks pass immediately beforehand:

- Google account linking/recovery, Turnstile timeout/retry, emailed codes, authenticator enrollment/reset.
- Google Calendar Connect/Sync/Disconnect and transfer Accept/Decline.
- Camera permission/capture, native Share, clipboard denied, mobile swipe/focus behavior.
- Bulk reminder/revert, queue removal undo, queue share switching, >25/50 row pagination/capped reports.
- Any admin reminder or roster queue-link action currently blocked by authorization/routing.

Record skipped items as N/A with a reason, not P.

## Final go/no-go record

- Critical/high failures open:
- Presentation flows blocked:
- External services unavailable:
- Accepted limitations and exact presenter wording:
- Data/configuration restored and verified by:
- Final decision: **GO / CONDITIONAL GO / NO-GO**
- Tester and date:

**Conditional GO** is valid only when every failed/blocked flow is removed from the presentation, the limitation has an agreed explanation, and all remaining live flows are fully passed.
