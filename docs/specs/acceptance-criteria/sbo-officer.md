# SBO Officer acceptance criteria

**Route:** `/officer`. **Access:** `SBO_OFFICER`; the SBO account can also enter the student surface. All results initially **NT**.

**Setup:** Officer account with a configured stamp; test submissions in pending, returned, and verified states for Assessment, Social Media, Profiling, Mugshot, and Consent; sample files and Google Form responses; a second officer/student browser for concurrency and persistence checks. Use disposable submissions only.

## 1. Console navigation, overview, and shared tools

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-01 | Open `/officer` and every tab: Overview, Assessment, Social Media, Profiling, Mugshot, Consent, Social Media Links, Profiling Form, Reports. | Correct section opens, URL `step` state persists on reload, invalid values fall back safely, and pending badges/counts match review data. | NT |
| SBO-02 | Use tab arrow keys/Home/End and shortcuts `0/H`, `1–5` steps, `6` social links, `7` profiling form, `8` reports, `J/K/↑/↓`, Enter, `S`, Escape, `?`. | Documented navigation/actions work; typing and open sheets/dialogs suppress inappropriate global shortcuts; overflow remains reachable. | NT |
| SBO-03 | Open Keyboard shortcuts, Console Help/onboarding, notification bell, and My stamp from the shared profile menu. | Correct popovers/guides open and close; bell shows current awaiting items; stamp settings are those saved for this officer. | NT |
| SBO-04 | Inspect Overview Hero, Step Desk, Clearance Rings, Review Pace, Decision Log, and all step-navigation actions. | Metrics/charts/log entries reflect the active year; selecting a step opens its review tab; screen-reader data agrees with visuals. | NT |
| SBO-05 | Test overview loading, no active year, empty activity, and request failure. | Defined skeleton/empty/error guidance appears; automatic retry does not duplicate panels or controls. | NT |
| SBO-06 | Leave overview and a step list visible, then background/foreground and create a submission as a student. | Polling/focus refreshes overview, bell, counts, and list consistently; badge caps at `99+` without changing the real count. | NT |

## 2. Assessment and SIMS

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-07 | Open Assessment; inspect the embedded SIMS panel and submission detail. | SIMS loads alongside Assessment; detail lists current requirements and warns to check SIMS balance before stamping. | NT |
| SBO-08 | Use SIMS **Open in new tab**, **Full screen**, **Exit full screen**, Escape, and Tab navigation. | External site opens safely; fullscreen toggles with focus/body-scroll handling; changing tabs retains the mounted panel without forcing it visible elsewhere. | NT |
| SBO-09 | Simulate SIMS/embed unavailable and compare its result with the ERPSYS submission. | External failure does not falsely verify or alter the ERPSYS step; reviewer can still inspect the submission and receives no invented balance result. | NT |

## 3. Submission list, filters, sorting, and pagination

Run the applicable cases for each of the five step tabs.

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-10 | Inspect populated submission table and cards; activate row/card, Enter, and **Review**. | Student identity/number, time, evidence/Form indicator, and New/Pending/Returned/Verified status are accurate; detail opens for the selected verification. | NT |
| SBO-11 | Switch **Table/Cards**, sort Student/Submitted/Status ascending/descending, and reload. | View, sort, and direction persist in URL; first/subsequent sort behavior is consistent; order matches the selected field. | NT |
| SBO-12 | Search by full/partial name and student number; clear it. | Debounced trimmed search updates results and resets page; no-match state offers Clear filters. | NT |
| SBO-13 | Apply Any/Has/No evidence and Any time/Today/Last 7/Last 30/This academic year. | Only matching submissions remain and URL state survives reload; evidence control is hidden for Profiling. | NT |
| SBO-14 | Toggle **Unread only** with read/unread/verified rows; open detail and return. | Opening marks that item read for this officer; verified items are not counted unread; client-side unread filtering does not misrepresent server totals. | NT |
| SBO-15 | Use **N new**, **Refresh**, and create incoming submissions while on another page/sort. | New indicator tracks newly appearing nonverified IDs as implemented; N new clears it; Refresh shows busy then Refreshed and updates data once. | NT |
| SBO-16 | Use previous/next, 25/50/100 per page, and shrink results below the current page. | Correct slice/total appears; filter/sort/page-size changes reset page; impossible pages are corrected; size/navigation hide when not needed. | NT |
| SBO-17 | Test initial loading, list request failure + Retry, unfiltered empty, filtered empty, and Assessment-specific empty copy. | Appropriate skeleton/error/empty content appears; Retry recovers without stale rows or duplicated requests. | NT |
| SBO-18 | Select a notification-bell item for another step. | Correct step tab and submission detail open; opening the item updates its read state. | NT |

## 4. Submission detail and evidence review

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-19 | Open detail; inspect student, number, step, submission time, status, and loading/error states; use Retry. | Data matches the selected submission; skeleton and initial error are distinguishable; Retry loads without changing selection. | NT |
| SBO-20 | Close via Close, backdrop, and Escape; tab through the sheet and nested dialogs. | Focus enters/traps/restores appropriately; Escape closes the topmost lightbox/composer before the sheet where implemented. | NT |
| SBO-21 | Review Assessment requirements and Profiling Google Form answers/blank response. | Current requirement labels, student email, submission time, answers, or No answers recorded are accurate. | NT |
| SBO-22 | Open external-link evidence and image evidence; use lightbox close/navigation. | Domain/link matches the submitted URL and opens safely; correct image expands and multiple-item navigation works without losing detail state. | NT |
| SBO-23 | Open detail simultaneously as two officers; begin stamp/reply/revoke/camera edits. | Presence identifies other viewers/editors; the officer who does not hold the relevant edit lease cannot mutate and receives guidance. | NT |
| SBO-24 | Attempt detail mutations after stale/concurrent changes and with network failure. | Error is announced, no false success remains, and fresh state can be retried without duplicating evidence or decisions. | NT |

## 5. Verify, send back, revoke, and mugshot capture

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-25 | On an unverified eligible submission select **Stamp as verified** or press `S`; Cancel then confirm. | Stamp dialog shows the current officer stamp/signature; Cancel makes no change; confirm creates one verified decision. | NT |
| SBO-26 | Reload student/officer views after stamping. | Verified status, stamp name/signature, officer, and time persist; list/overview/bell/student counts update and the action becomes Revoke stamp. | NT |
| SBO-27 | Test stamp with missing required review state/evidence, editor lock, and verify failure. | Server rejects invalid transitions; error is visible; no stamp or misleading student notification is created. | NT |
| SBO-28 | Select step-specific **Send back**; choose each available reason-chip type, optional note, Cancel/close, then Send. | Composer is step-specific; chip/note validation applies; successful send returns the submission and stores officer/time metadata. | NT |
| SBO-29 | Reload student returned step after Send back. | Returned status, chips/note/officer/time appear; student can correct/reapply/resubmit only that step; other stamps remain intact. | NT |
| SBO-30 | Test empty/oversize reply, more than allowed chips, duplicate Send, and server failure. | Server schema is enforced (up to 10 nonempty chips and note max 500); no false Returned status or duplicate reply appears. | NT |
| SBO-31 | On a verified disposable submission select **Revoke stamp**; Cancel then confirm. | Confirmation is explicit; successful revoke removes verified state according to current workflow and updates related views. | NT |
| SBO-32 | Reload after revoke and simulate revoke failure. | Persisted status/revocation data agrees everywhere; failure retains verified state and announces the error. | NT |
| SBO-33 | On unverified Mugshot select **Open camera**; deny permission, retry, capture, Cancel, and save an accepted photo. | Camera states/errors are usable; cancel does not decide the step; save uploads the JPEG then stores and verifies the mugshot through the current atomic workflow. | NT |
| SBO-34 | Simulate mugshot upload/save failure and editor conflict; reload. | Error is announced; defined 4xx cleanup discards the uploaded object where applicable; no false verified photo remains. | NT |

## 6. Social Media Links management

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-35 | Open Social Media Links with no pages and with pages; use **Add page**. | Empty guidance explains the student requirement; existing list shows current names/URLs and add form opens. | NT |
| SBO-36 | Submit blank name/URL, malformed URL, non-HTTP(S) URL, and valid HTTP/HTTPS values; use Save and Cancel. | Inline required/URL validation applies; valid trimmed values save once; Cancel discards local edits; failed save retains draft. | NT |
| SBO-37 | Edit a page, open its external link, and reload both officer and student Social Media step. | Changed name/URL persists and student sees the same current page list in a new tab. | NT |
| SBO-38 | Use Move up/down at middle and list boundaries. | Order changes once and persists; first/last movement is disabled; student order matches after refresh. | NT |
| SBO-39 | Remove using Cancel then confirmed **Remove**. | Cancel retains the link; confirm removes it from current configuration and student step without affecting unrelated history. | NT |
| SBO-40 | Simulate add/update/delete/reorder failure and concurrent edit. | Optimistic change rolls back or reconciles, error toast/guidance appears, and active-editor/stale-edit protection prevents silent overwrite. | NT |

## 7. Profiling Form management

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-41 | Open Profiling Form with no active year, Google Forms off/no form, and Forms on/no form. | Correct active-year/integration empty state appears; creation is offered only when permitted. | NT |
| SBO-42 | Create with blank/over-limit and valid title; repeat while pending. | Blank title disables submit; title max 200 is enforced; one Google Form is created and linked with visible pending/success/error feedback. | NT |
| SBO-43 | Inspect existing form metadata and embedded preview; use Refresh and Full screen. | Title/creator/date and live student-form preview match the linked form; refresh reloads it; fullscreen opens/closes safely. | NT |
| SBO-44 | Use **Edit questions**, then **Open editor**, return from Google, and inspect preview. | Two-stage opening works, active-editor protection applies, external editor opens, and preview refreshes on return. | NT |
| SBO-45 | Use **Open student link** and compare with the student Profiling action. | Same current responder form opens in a new tab and is available to students when integration/state allows. | NT |
| SBO-46 | Select **Unlink form**; Cancel then confirm. | Cancel preserves link; confirmation explains Drive/form responses remain; confirmed unlink persists and student Profiling becomes unavailable until replacement. | NT |
| SBO-47 | Disable Forms after linking and test create/unlink failures. | Existing form remains visible with student-unavailable warning; failures produce accurate toasts without falsely changing link state. | NT |

## 8. Officer reports

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| SBO-48 | Open Reports with and without an active year; select each catalogue entry. | Student Verification Record, Step Status Summary, and Step Verification Register are available only in the meaningful active-year state; selection/description is correct. | NT |
| SBO-49 | For Student Verification Record, search by name/number, use keyboard results, select several, remove one, and trigger no-match/search error. | Search states work; selected list/count is accurate; duplicates are not added; removing updates Generate eligibility. | NT |
| SBO-50 | For Step Status Summary, generate after overview loads and while unavailable. | Generated counts match overview; unavailable data shows the defined generation error rather than an empty successful PDF. | NT |
| SBO-51 | For Step Verification Register, try Generate without a step; then apply step, search, status, evidence, range, and sort. | Generate remains disabled with Choose a step; filters update the heading preview, returned/matched counts, no-match state, and URL. | NT |
| SBO-52 | Create a result exceeding the server row cap and inspect preview/PDF. | Truncation warning uses returned versus matched counts and appears consistently in panel, review, and PDF footer. | NT |
| SBO-53 | Use **Generate PDF**, Open full page, Cancel, then Download PDF for each report kind. | Preparing state prevents duplicates; review shows the real document, filename/size, period, generator, filters/counts; Cancel saves nothing; Download saves the previewed PDF. | NT |
| SBO-54 | Reload after configuring a report and after selecting record students; induce generation/403 errors. | Report kind/filters survive in URL; selected students intentionally reset; access guidance appears beside picker when applicable and other failures toast. | NT |

## SBO Officer sign-off

- [ ] Each of the five review workflows has at least one successful decision and one validation/failure check.
- [ ] Stamp/send-back/revoke outcomes were verified from the student account after reload.
- [ ] SIMS, camera, Google Forms, and PDF behavior is verified on the actual presentation device.
- [ ] Configuration changes were tested with disposable links/forms and restored to the intended demo state.
