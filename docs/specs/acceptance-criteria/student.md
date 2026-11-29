# Student acceptance criteria

**Routes:** `/student`, `/queue`, plus `/complete-profile` covered in Shared. **Access:** `STUDENT` and `SBO_OFFICER` may enter the student surface; mandatory in-app profile gating applies to `STUDENT`. All results initially **NT**.

**Setup:** One new student, one draft student, one submitted/returned student, and one enrollment-ready student; configured active year/departments; safe JPEG/PNG/WebP/PDF and invalid/oversized files; a second browser for officer decisions. Use only disposable records.

## 1. Progress and navigation — `/student`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| STU-01 | Open Progress with a complete profile. | Name, optional student number, verified count out of six, progress bar, and six ordered steps match server data. | NT |
| STU-02 | Select Progress, Chat when enabled, and Profile; reload each URL. | `tab` selects the correct panel; invalid tab defaults to Progress; non-Progress selection clears open step. | NT |
| STU-03 | Open steps by row and by `?step=1`…`?step=6`/recognized code. | Steps 1–5 open the correct sheet/panel; Enrollment opens `/queue`; invalid values do not create a false screen. | NT |
| STU-04 | Close a mobile step by Close, backdrop, Escape, and downward drag; repeat desktop close. | Sheet closes, `step` URL state clears, focus restores, and mobile Tab remains trapped while open. | NT |
| STU-05 | Expand each **Requirement preview**, including Consent sample documents. | Current step instructions and sample images display without changing submission state. | NT |
| STU-06 | Inspect outside-domain, no-active-year, and newly seen-year states; reload the new year. | Explanatory banners are accurate; seen-year ID persists locally so the reset notice is not repeatedly shown. | NT |
| STU-07 | With steps 1–5 verified, use **Join the queue**; with Enrollment verified inspect **You’re enrolled**. | Ready banner enters queue; enrolled banner is informational and no join action remains. | NT |
| STU-08 | While WAITING/IN_PROGRESS use desktop queue chip and notification bell. | Queue chip opens `/queue`; fresh position displays or stale position says checking; notifications open. | NT |
| STU-09 | Test initial loading and request failure on Progress and Profile; use **Retry**. | Six-row/profile skeletons appear; initial failures show the relevant message; Retry loads data without duplication. | NT |
| STU-10 | Leave the page visible, background/foreground it, and change a step from another account. | Student data/notifications/queue refresh by polling/focus; related status/count/stamp views agree after update. | NT |

## 2. Profile completion and enrollment record

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| STU-11 | Trigger mandatory profile gate; try Close, backdrop, and Escape. | Gate cannot be dismissed before required valid data is saved. | NT |
| STU-12 | Test missing, non-numeric, valid, duplicate, and server-rejected student numbers. | Required/numeric errors appear; duplicate/server errors remain visible; only accepted number persists. | NT |
| STU-13 | Select year, course, and offered year level; change course and test legacy unoffered unchanged level. | Invalid combinations block save; changed course resets level; unchanged legacy level may save with explanatory note. | NT |
| STU-14 | Save mandatory/edit forms, then reload and open instructor/admin roster. | Saved student number/year/course/level persist, gate closes, success toast appears, and roster sees the same record. | NT |
| STU-15 | With no record use **Add course & year level**; with records use header **Update** and current-record **Edit**. | Same edit form opens; past records have no Edit and remain history; cancel/close makes no change. | NT |
| STU-16 | Use Progress **Course & year level … Change**, select offered level, Cancel, then Save. | Only year level changes, course stays unchanged, consequences are shown, and saved value survives reload. | NT |
| STU-17 | Attempt record change while queued or after completed enrollment. | Current server rule rejects it with leave-queue/admin guidance; queue/enrollment data is not corrupted. | NT |
| STU-18 | In the separate student-number prompt, test Save, errors, and **Dismiss**. | Valid Save persists; Dismiss currently clears the error rather than permanently hiding the prompt—record this exact observed behavior. | NT |
| STU-19 | Test profile/enrollment saves with no year, no configured year, or no offered levels. | Save is disabled/rejected with appropriate contact-office guidance. | NT |

## 3. Assessment — step 1

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| STU-20 | Open Assessment with zero and multiple configured requirements. | Numbered requirements/payments match admin content; empty state says no requirements listed. | NT |
| STU-21 | Choose valid optional proof, remove pending proof, choose invalid/oversized proof, and preview existing proof. | Pending file can be replaced/removed; validation errors are clear; live proof opens lightbox. | NT |
| STU-22 | Select **Apply for assessment**, then Cancel/backdrop/Escape; reopen and confirm **Apply**. | No application occurs on cancel; confirmation lists requirements; confirmed application uploads pending proof then submits once. | NT |
| STU-23 | Reload APPLIED state and inspect officer queue. | Read-only Application received state persists; one pending officer review exists; proof remains attached. | NT |
| STU-24 | Remove existing proof before apply and simulate upload/application/removal failures. | Success removes the intended proof; failure shows server/fallback error and avoids falsely reporting application; defined failed-apply cleanup runs. | NT |
| STU-25 | Open RETURNED and VERIFIED states; use **Apply again** where shown. | Returned feedback and reapply are available; verified stamp/metadata and evidence are read-only. | NT |

## 4. Evidence steps — Social Media, Mugshot, Consent / Medical

Profiling uses the dedicated workflow in section 5.

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| STU-26 | Open Social Media with configured and empty official-page lists; open each external link. | Page names/URLs match officer configuration, open safely in a new tab, and empty state directs to SBO. | NT |
| STU-27 | Use **Upload file** for each evidence step; test valid types, invalid type, >10 MB final size, and compressible large image. | JPEG/PNG/WebP/PDF acceptance and size/compression rules are enforced; selected files begin as pending entries. | NT |
| STU-28 | Test single-file versus Social Media multi-file behavior and pending **Remove upload**. | Single slot hides picker while occupied; multiple slot permits more; remove affects only the chosen item. | NT |
| STU-29 | Preview and remove existing live evidence; inspect expired evidence and expiry text. | Correct item opens/removes; expired items are excluded from live evidence and marked Expired; 24-hour draft-expiry guidance is visible. | NT |
| STU-30 | With R2 disabled, inspect empty and existing-evidence steps. | New upload controls are paused; existing attachments remain visible; no false upload success occurs. | NT |
| STU-31 | Use **Paste link**: empty, non-HTTPS, disallowed host, valid Drive/storage.to; Add, Open, Update, Remove link. | Required/HTTPS/host validation applies; one current link is saved/updated/removed and persists after reload. | NT |
| STU-32 | For Mugshot/Consent use **Camera**, permission denial, Capture, Retake, Use photo, and Use file upload. | Camera state and errors are clear; Use photo creates a pending JPEG and returns to Upload; tracks stop on exit; step is not yet submitted. | NT |
| STU-33 | Select **Submit for review** with pending and existing evidence; double-click and reload. | Pending upload completes before submission; one SUBMITTED state appears, success feedback shows, and officer sees the current evidence. | NT |
| STU-34 | Attempt submit with no/expired evidence and simulate upload/storage/server failure. | Submission is rejected with meaningful error; draft state is recoverable; no phantom attachment or false success remains. | NT |
| STU-35 | In SUBMITTED use evidence preview and **Cancel submission**; Keep submission, then confirm cancellation. | Evidence is read-only; Keep preserves submission; confirmed cancel returns to draft, retains uploads, and removes it from officer review until resubmitted. | NT |
| STU-36 | In VERIFIED attempt upload/delete/cancel and open evidence/external link. | No edit actions are available; stamp and submitted evidence remain accessible. | NT |
| STU-37 | In multi-item lightbox use Close preview, backdrop, Escape/Enter/Space, Previous/Next, arrow keys, and PDF item. | Correct item/index displays, navigation wraps, PDF uses document link/chip, and close restores the underlying step. | NT |

## 5. Profiling — step 3

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| STU-38 | Open Profiling with Google Forms off and with no configured form. | Respective temporarily unavailable/not set up guidance appears; no broken external action is offered. | NT |
| STU-39 | With a configured form select **Open the form**. | New-tab URL includes the prepared student email context; student can answer using the required school account. | NT |
| STU-40 | Check NOT_SUBMITTED, INCOMPLETE, COMPLETE, and UNAVAILABLE responses; expand **Your response**. | Status copy is distinct; missing required labels list; timestamp/answers/blank answers display; unavailable is not mislabeled missing. | NT |
| STU-41 | Use **Check submission** repeatedly and wait for automatic refresh after completing the external form. | Button disables while checking; latest matched response appears through refetch/poll without duplicate submissions. | NT |
| STU-42 | Review COMPLETE awaiting/returned states and VERIFIED with unavailable response. | Correct review/returned guidance and reply appear; verification remains unchanged if response preview becomes unavailable. | NT |
| STU-43 | Attempt server submission with unmatched email, not submitted, and incomplete form. | Server rejects invalid preconditions; current sheet does not expose a generic Submit for review button. | NT |

## 6. Profile report, notifications, and chat

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| STU-44 | Inspect Profile details, current/past records, missing values, and outside-domain note. | Name/email/number and enrollment data match the session; past history is not editable; missing values use em dash. | NT |
| STU-45 | Before Enrollment verification inspect report availability; after verification use **Review enrollment report**. | Action appears only on the eligible current record; actual record loads and prepares a PDF preview. | NT |
| STU-46 | In report review use Open full page, Cancel, then Download PDF; repeat via enrollment notification. | Preview/metadata/authenticity note match record; Cancel downloads nothing; Download saves the same PDF; notification remains/read state is not unexpectedly changed. | NT |
| STU-47 | Simulate record unavailable/generation failure; use **Try again**. | Not-ready/failure guidance and retry work; pending prevents duplicate generation. | NT |
| STU-48 | Open notifications and use View for recognized-step and other notifications; dismiss rows and reload. | Bell/unread count and opening-mark-read behave as implemented; View opens recognized step or just closes otherwise; local swipe dismissal is not assumed to be server deletion. | NT |
| STU-49 | With Chat disabled, open `/student?tab=chat`; with enabled, use mobile Back to Progress. | Disabled chat falls back to Progress and tab hides; enabled mobile back returns to Progress. | NT |
| STU-50 | Send blank and valid prompts, each of six suggestions, and a user-bubble timestamp toggle. | Blank/active-reply sends are ignored; suggestions send immediately; valid user/assistant messages render and timestamp toggles. | NT |
| STU-51 | While replying use Stop, scroll away then **Jump to latest**, induce failure then **Retry**. | Streaming/typing/progress states appear; stopped partial response is labeled; Jump reaches latest; Retry repeats failed question without duplicate user message. | NT |
| STU-52 | Reload chat the same day, next local day, and as another user; test rate/size limits and provider unavailable. | Only same-user/same-day history (latest 50) restores; errors/rate limits are friendly; no other user’s history leaks. | NT |

## 7. Enrollment queue — `/queue`

| ID | Page/control and test action | Expected current behavior | Result |
|---|---|---|---|
| QUE-01 | Open queue with missing prerequisites. | Every nonverified pre-enrollment step is listed; Join is unavailable; server also rejects direct join. | NT |
| QUE-02 | Test no active year, department loading/error, no current record, closed queue, and unserved year level. | Each current empty/error/guidance state appears; **Go to my progress** or **Change my year level** returns correctly; no invalid Join is possible. | NT |
| QUE-03 | With ready/open/served department inspect details and select **Join queue**. | Recorded department, year, waiting count, schedule/opener where available are correct; faculty-presence confirmation opens. | NT |
| QUE-04 | In faculty dialog try Join unchecked, check it, Cancel/Escape, then **Confirm & Join**. | Join is disabled until attestation; cancel makes no entry; confirm creates one queue entry and reports success. | NT |
| QUE-05 | Reload while WAITING; inspect position, adviser/schedule, closed/unserved warnings, Back, and Leave. | Position/status are current or checking; Back is disabled with leave-first guidance; waiting Leave is available. | NT |
| QUE-06 | Leave using Cancel then confirmed **Leave**. | Cancel preserves spot; confirmation shows department/position; confirmed leave deletes the waiting entry, persists, and enables normal navigation. | NT |
| QUE-07 | Move to IN_PROGRESS and attempt Leave/Back. | Serving adviser/status displays; Leave is absent and Back remains disabled; student receives transition feedback. | NT |
| QUE-08 | Have enrollment completed; dismiss success with **Done**, reload, and inspect stamp. | Success identifies department/period; Done is remembered per academic year; final Enrolled state/stamp persists and no rejoin is offered. | NT |
| QUE-09 | Refresh/reload during an active queue session; dismiss **No need to refresh** by Got it/backdrop/Escape. | Hint explains automatic updates; dismissal works; polling/focus updates position without manual refresh. | NT |
| QUE-10 | Cause position regression and unexpected queue removal/closure; compare with self-initiated leave. | Appropriate warning/error feedback appears; self-leave does not produce an erroneous removal alert. | NT |
| QUE-11 | Open `/queue?s=<token>` with valid, invalid, failed, stale-year, already-enrolled, incomplete-prerequisite, and same-department states. | Correct toast/notice/modal appears; invalid/ineligible states cannot create an entry. | NT |
| QUE-12 | For matching share, use **Not now**, closed Join, and open **Join <department>**. | Not now removes share token without joining; closed Join is disabled; open share join uses its current direct-join behavior and persists once. | NT |
| QUE-13 | Open a share for another course and select **Go to my profile**. | Mismatch explains course conflict, no join occurs, and Student Profile/progress route opens for correction. | NT |
| QUE-14 | If **Switch queues?** appears, test Stay and Leave & join against existing queue state. | Stay preserves current entry; record whether Leave & join actually switches or is rejected by current single-entry server rule. Do not claim switch support without evidence. | NT |
| QUE-15 | Force initial steps request failure with no cached data on `/queue`. | Record current visible behavior; unlike Progress, no dedicated initial-step Retry panel is implemented. | NT |

## Student sign-off

- [ ] New registration → profile → all six steps → queue → enrolled has been run end-to-end with disposable data.
- [ ] Draft/submitted/returned/verified states persist correctly across reload and officer views.
- [ ] Upload, external-link, camera, and Google Forms fallbacks are rehearsed for the demo device.
- [ ] Queue share/switch and student-number Dismiss observations are explicitly resolved or excluded from the presentation.
