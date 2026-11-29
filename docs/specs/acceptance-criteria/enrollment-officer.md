# Enrollment Officer acceptance criteria

**Route:** `/instructor` (UI title: Enrollment Officer Console). **Access:** `ENROLLMENT_ADVISER`. All results initially **NT**.

**Setup:** Adviser with no assignment, one assigned department/year range, and transfer scenarios with another adviser; students with all five steps verified and with missing steps; waiting/serving/completed queue entries; active academic year. Use disposable departments and enrollments for destructive checks.

## 1. Console navigation, URL state, and shared tools

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-01 | Open `/instructor`; select Students, Reports, each assigned department, Manage, and department Queue/Enrolled subtabs. | Correct panel/heading/code/year/waiting count appears; URL `dept`, tab, view, range, and search state persists as implemented; switching department clears incompatible state. | NT |
| INS-02 | Test no assignment, invalid/missing `dept`, initial queue loading, no active year, no selected department, and assignment-saved queue loading. | Correct fallback/empty/loading guidance appears; deep-linked department is not erased before queue data resolves. | NT |
| INS-03 | Use tab arrows/Home/End and shortcuts `0`, `1–N`, `S`, `J/K/↑/↓`, Enter, Escape, `?`. | Correct tabs/rows/actions are selected; typing and open dialogs suppress shortcuts; disabled service cannot be triggered by keyboard. | NT |
| INS-04 | Open notifications, Keyboard shortcuts, Console Help, Calendar banner, transfer notices, and auto-close notices. | Current information/actions appear; notices can be dismissed without changing queue data except the explicitly named Reopen action. | NT |
| INS-05 | Trigger queue load failure and use **Retry**; leave visible then background/foreground. | Error is clear and Retry recovers; polling/focus refreshes queues, serving locks, counts, and notifications consistently. | NT |

## 2. Department directory, assignment, and transfers — Manage

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-06 | Inspect department directory with no departments, populated active/inactive/owned entries, loading, and error + Retry. | Codes/names/year ranges/owners/assigned status are accurate; loading/empty/error states are usable. | NT |
| INS-07 | Create department with blank, >120, duplicate, and valid name; retry while pending. | Required/length/conflict errors appear; one valid department/code is created and assignment result is accurately reported. | NT |
| INS-08 | Rename inline using unchanged, blank, duplicate, valid name; Save and Cancel. | Save is disabled for unchanged/blank/busy/blocked; valid new name persists after reload while code behavior remains consistent; Cancel makes no change. | NT |
| INS-09 | Assign an unowned department, select year levels, unassign, and switch while already assigned. | At least one level is required in the assignment modal; one-department-at-a-time rule holds; switch/unassign confirmation appears; assignment opens the new department and no unintended old assignment remains. | NT |
| INS-10 | Edit department **Year levels**, including empty selection; test levels outside the program. In the separate Edit-assignment modal, try no selection and an unchanged selection. | Department offerings accept empty as all levels; only valid levels persist in roster/student choices. Assignment Edit requires at least one level and disables Save when unchanged. | NT |
| INS-11 | Delete a disposable department using Cancel then confirm; repeat with active queue entries. | Cancel preserves it; eligible delete succeeds; server rejects deletion with active entries and retains data. | NT |
| INS-12 | Request transfer for an occupied department; inspect pending state then **Cancel request**. | Request identifies owner and requested levels; current assignment remains; pending status survives reload; cancellation removes only that request. | NT |
| INS-13 | As current owner Accept and Decline separate incoming requests; leave one unanswered until its deadline; repeat after concurrent change. | Accept transfers the requested levels and owner retains other levels; Decline preserves ownership; the dialog states that unanswered requests transfer automatically at the deadline; stale responses fail safely. | NT |
| INS-14 | Change year levels while serving a student who becomes ineligible; inspect optimistic/cache and server state after reload. | Served entry is released back to waiting as implemented, counts remain consistent, and no student is silently enrolled or lost. | NT |
| INS-15 | Attempt rename/levels/delete without required ownership and with an active-editor/stale-edit conflict. | Server and UI reject unauthorized/stale writes with guidance; existing department data remains intact. | NT |

## 3. Office schedule and Google Calendar

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-16 | In a department select **Schedule**; inspect no-hours and existing schedules. | Schedule opens only with active year; Philippine-time guidance and current weekly/one-off/cancel rows are accurate; schedule alone does not open/close queue. | NT |
| INS-17 | Add/remove rows and test weekly weekday, one-off date, Cancel type, start/end, minimum duration, and off-grid values. | Required date/time rules and configured slot grid/minimum duration are enforced; Cancel type omits times; invalid rows cannot save. | NT |
| INS-18 | Save unchanged and changed schedules; close with unsaved changes using Cancel then Discard. | Save is disabled until valid dirty data exists; valid schedule persists after reload/student view; discard warning prevents accidental loss. | NT |
| INS-19 | Trigger load error + Retry, save error, active-editor block, and timestamp conflict; use **Reload saved schedule**. | Errors do not overwrite server data with stale drafts; conflict disables unsafe save and reload confirmation restores current saved schedule. | NT |
| INS-20 | If Calendar is available, use Open Google Calendar, Connect/Reconnect, Sync now, Disconnect, and pending-sync states. | Correct external account/calendar is targeted; busy/error/success feedback is accurate; connection state persists and disconnect stops future mirroring without deleting ERPSYS schedule. | NT |
| INS-21 | If Calendar is unavailable, inspect Schedule. | Calendar-specific actions are absent or guided appropriately; core schedule CRUD remains independent and usable. | NT |

## 4. Queue intake, sharing, and idle handling

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-22 | Inspect department header Open/Closed, waiting count, Your levels, Accepting students, Schedule, Share, Refresh. | Values match current assignment/server state; controls disable during conflicting mutations and refresh shows busy. | NT |
| INS-23 | Switch Accepting students on/off with empty queue; close with waiting students using Cancel then confirm. | Intake state persists for students; close confirmation gives exact waiting count; waiting students remain queued and see closed until reopen. | NT |
| INS-24 | Distinguish own open state, colleague-open state, and inactive/no-year states. | Availability control and status identify who opened the queue; no unauthorized colleague state is overwritten. | NT |
| INS-25 | With queue closed try **Share queue link**; open queue then use Share. | Share is disabled with Open queue to share guidance while closed; enabled share creates a current-year link. | NT |
| INS-26 | In share modal use selectable URL, Copy link/Copied, native Share when available, close/reopen, and open the link as a student. | Link resolves to the correct department/year; clipboard/native errors leave manual URL usable; student lands in the documented share flow. | NT |
| INS-27 | Simulate share mint failure and active-editor block. | Creating/error states are accurate; no invalid link is presented as successful; retry can mint once permitted. | NT |
| INS-28 | Leave an open queue idle, then respond **Still here**; repeat and choose close-all-queues; test activity/dialog suppression. | Prompt appears only under the configured idle conditions; Still here keeps queue open; close-all closes intake while retaining students; active service/close/remove dialogs suspend prompt. | NT |
| INS-29 | On auto-close notice use Dismiss and Reopen. | Dismiss only clears notice; Reopen restores intake for the correct department and student-visible state follows. | NT |

## 5. Waiting list and serving workflow

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-30 | Inspect waiting rows and >10 entries; paginate and keyboard-select rows across pages. | Position, name, number, year, joined time, and order are accurate; ten per page; selection moves onto the relevant page and shrinking count clamps page. | NT |
| INS-31 | Inspect first eligible, out-of-level, closed-queue, and colleague-locked rows. | Only the first eligible entry can be served; Not your level is non-actionable; closed Serve is disabled; other locks show Locked. | NT |
| INS-32 | Use **Serve** on eligible row and `S`/Enter; repeat while starting. | One IN_PROGRESS lock is created for the correct entry/adviser; busy prevents duplicate service; student sees IN_PROGRESS. | NT |
| INS-33 | Inspect own serving panel with all five verified and with missing steps. | Identity/join time, five-step checks, missing names/chips, and own/colleague lock are accurate. | NT |
| INS-34 | Try **Validate** with missing steps and with all verified. | Missing-step Validate is disabled with SBO guidance and server rejects bypass; all-verified Validate opens final confirmation. | NT |
| INS-35 | Use **Return to queue** and **Not present — move to end** on separate entries. | Return releases without enrollment and preserves expected position behavior; move-to-end returns that student to the end; student status updates. | NT |
| INS-36 | Use **Remove** on an unlocked waiting row; Cancel then confirm; use the advertised five-second Undo where available. | Confirmation identifies student/time/consequences; removal persists and student can rejoin while open; undo restores the same entry/position contract when invoked in time. | NT |
| INS-37 | Attempt Remove/Serve/position changes while busy, locked, closed, or after a concurrent status change. | Controls/server reject invalid operations; no duplicate entry, enrollment, or lost lock occurs; fresh queue state is displayed. | NT |

## 6. Enrollment completion and reversion

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-38 | In confirmation inspect student, department, period, verified/missing steps, active editors, Cancel, move-to-end, and Confirm Enrollment. | Details match the served student; finality warning is clear; alternate actions do not enroll. | NT |
| INS-39 | Confirm valid enrollment once/repeatedly; reload student and instructor views. | One completed enrollment/stamp is created; queue entry leaves active service, Enrolled register updates, student sees success/report eligibility. | NT |
| INS-40 | Simulate completion failure/editor conflict and bypass with missing prerequisites or wrong adviser. | Failure does not show false completion; server enforces five steps, serving ownership, department, and concurrency rules. | NT |
| INS-41 | In Enrolled use Today/This AY/All, search, Load more, and Retry after error. | Counts/rows match range/search; debounced URL state persists; pagination appends without duplicates; empty/error copy is correct. | NT |
| INS-42 | Select rows/select all visible/Clear and inspect relative/absolute enrolled times and missing values. | Selection and indeterminate state are accurate; only visible rows are selected; student/server/date fields render correctly. | NT |
| INS-43 | Revert one enrollment; test reason presets and free text under 10, over 500, whitespace, valid; Cancel then confirm. | Reason is required and trimmed to 10–500 characters; confirmation explains return to queue #1; Cancel preserves enrollment. | NT |
| INS-44 | Complete single revert and reload student/queue/enrolled views. | Enrollment completion is reverted as described, student returns to queue #1 with reason/audit persisted, and no stale enrolled state remains. | NT |
| INS-45 | Bulk revert 1, multiple, and >50 IDs; apply one valid reason and resolve partial/editor failures. | Bulk selection/count and shared reason are correct; server enforces 1–50 unique IDs; outcomes are not misreported and failed/locked records remain identifiable. | NT |

## 7. Students roster and reminders

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-46 | Inspect Students default **My departments**, switch **All departments**, and use Show all departments when unassigned. | Scope controls which roster/departments are visible; unassigned guidance leads to the college-wide browse state. | NT |
| INS-47 | Apply academic year, multi-course/year/status buckets, requirement step/state, enrolled, Only unassigned, search, and Clear filters/search. | Results/statistics match combined filters; URL state survives reload; clear retains sort/direction; invalid/stale parameters are sanitized. | NT |
| INS-48 | Sort Student/Course/Year/Steps/Enrolled at as offered; click stats buckets/courses; Load more. | Order/filter chips and totals agree; changing filters resets cursor/rows/selection; cursor pages append unique rows. | NT |
| INS-49 | Open row/steps badge via pointer and Enter; use department queue link. | Drawer opens the correct student; queue link selects the correct department queue without losing roster data unexpectedly. | NT |
| INS-50 | Inspect drawer identity, period, all step states/timestamps, returned reply, and queue history; trigger load error. | Details match student record; evidence remains directed to SBO console; error and close/retry states are usable. | NT |
| INS-51 | Select rows/select all, Clear, and **Send reminder**; use single-student **Remind** in drawer. | Correct IDs/current academic year are sent; pending prevents duplicates; success clears selection/closes drawer and refreshes roster. | NT |
| INS-52 | Include completed, enrollment-verified, accountless, and out-of-department students; test zero/failed sends. | Server skips ineligible IDs and reports sent/skipped accurately; out-of-scope records are not notified; failure shows Couldn’t send reminders. | NT |
| INS-53 | Test roster polling/focus and no configured academic year/error/empty-filter states. | Fresh data replaces/merges without duplicates or stale selection; each defined empty/error state and Retry is correct. | NT |

## 8. Instructor reports and sign-out safety

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| INS-54 | Open Reports with/without active year; select Student Verification Record and Roster & Progress. | Correct catalogue and active-period metadata appear; no-year state prevents meaningless generation. | NT |
| INS-55 | For record report, search/select/remove multiple students under My/All scope and attempt another department’s student. | Picker states and selection work; 403 access guidance appears beside selection and no unauthorized record is exported. | NT |
| INS-56 | For Roster & Progress apply departments, levels, buckets, step/state, enrolled, unassigned, search, sort, and scope; compare preview with Students. | Filters and heading counts match roster; scope limits departments; no-match/cap warnings and URL persistence are correct. | NT |
| INS-57 | Generate, Open full page, Cancel, then Download each report; reload filters and selected students. | Actual PDF preview/metadata/filter echo/counts match; Cancel saves nothing; Download saves same blob; filters persist but picked students reset by design. | NT |
| INS-58 | Sign out with open intake/waiting/serving and cancel then confirm; sign back in. | Warning accurately states effects; cancel changes nothing; confirmed sign-out unassigns/closes availability, leaves students incomplete, clears cache, and subsequent assignment state matches server. | NT |

## Enrollment Officer sign-off

- [ ] Assignment → schedule → open/share queue → serve → validate → enroll passed with one disposable student.
- [ ] Return/move/remove/undo and single/bulk revert were checked for persistence on both student and officer views.
- [ ] Roster filters/counts/reminders and both PDF report types were compared with source records.
- [ ] Calendar, transfer, idle/auto-close, and sign-out safety behavior is either passed or explicitly excluded with a rehearsed explanation.
