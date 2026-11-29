# API screenshots for `ERPSYS Collab Documentation.docx`

`png/fig-NNN-<endpoint>.png` fills the "INSERT SCREENSHOT HERE" placeholder above Figure NNN
(only figures that had no image yet). Every image shows a real request sent to a local ERPSYS API
and its real response. Only the window around it is a Thunder Client-style template (`thunder.html`,
colors sampled from the figures already embedded in the docx). Nothing is masked: codes, tokens and
cookies come from a throwaway database with demo accounts, which is wiped on every run.
`results.json` keeps the raw status, timing, headers and body behind each image.

Images are 2680x840 (1340x420 at 2x), the same width as the embedded figures.

## Reproduce

1. Throwaway replica set (the API uses transactions):
   `mongod --replSet rs0 --port 27019 --dbpath <empty dir>`, then `rs.initiate()` with host `127.0.0.1:27019`.
2. From the repo root: `apps/server/node_modules/.bin/tsx docs/paper/screenshots/api/launch.mjs`.
   It blanks every key from the real `.env`, starts the API on `:3001` with demo values
   (`SU_PIN=482915`, demo Google client id), writes outgoing email to `mail.jsonl` instead of sending it,
   and refuses every other external call.
3. `pip install requests pymongo pillow playwright && python -m playwright install chromium`
4. `python capture.py` wipes the database, seeds accounts through the API, runs every case, renders.
   The sign-in limiter (20 per 5 min) makes it pause; a full run takes several minutes.
   `python capture.py --render-only` re-renders from `results.json`.

Seeding uses the API except where production needs Google or R2: staff accounts
(`registrar@`, `adviser@`, `mark.santos@student.`) are inserted as Google would create them,
`admin@buksu.edu.ph` is marked email-verified, and Fig 177's waiting student is one inserted queue row
(joining the line needs five officer-verified uploads, which need R2).
Authenticated requests carry `Cookie` and `Origin: http://localhost:5173` (Better Auth refuses
cookie-bearing POSTs without a trusted Origin); both are shown in the Headers count.

## Not generated (need your action)

| Figure | Why |
|---|---|
| 14, 168 | Google sign-in / calendar consent needs a real Google authorization code. |
| 170 | Calendar sync success needs a calendar connected through real OAuth. |
| 92 | File content needs a completed upload in Cloudflare R2. |
| 202 | Creating the profiling form needs a Google Forms refresh token. |
| 30, 31 | `POST /api/auth/admin-gate/password` no longer exists in the current working tree (it is in HEAD). The API returns 404. Update the docx section or restore the endpoint. |

## Where the live response differs from the docx table

| Figure | Docx says | API returned |
|---|---|---|
| 167 | 412 | 403 `Forbidden.` for a student (the adviser call succeeds, so 412 never appears with Google configured) |
| 225 | 404 | 403 `Forbidden.` for an administrator (the route only admits the officer surface) |
| 17, 19 | 200 only | 200 with `null` / `{ "success": true }` when signed out: the "invalid" request is not refused |
| 171, 172 | — | 200 with `NOT_CONNECTED`: calendar not linked, so this is not a full sync/disconnect |
| 166 | — | Consent URL contains the demo client id `erpsys-demo.apps.googleusercontent.com` |
