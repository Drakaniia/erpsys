# Security testing guide

How to run the five tests listed on slide 9 of the final presentation (paper section 4.3).

**Before you start:** test only your own system. Use test accounts and a test database, because these requests can change data. Do not run them against real student data. Check your host's rules before running `nmap`, since some providers forbid scanning.

| Test | Where | How | Pass if |
| --- | --- | --- | --- |
| Network & Server Profiling | Your deployed host | `nmap -sV your-domain`, then review hosting settings | Only expected ports are open (usually 80 and 443, plus SSH if you administer the server that way) |
| SQL / NoSQL Injection | Local app (`pnpm dev`) | In Postman or curl, send `{"$ne": null}` where an `/api/v1` request expects text | 4xx error; no data returned or changed |
| Cross-Site Scripting (XSS) | Local app, in a browser | Enter `<img src=x onerror=alert(1)>` into names, feedback, answers and chat, then view each as every role that sees it | No popup; the input shows as plain text or is rejected |
| Cross-Site Request Forgery (CSRF) | Local app, Postman or curl | Replay a signed-in write request with the header `Origin: https://evil.example` | Rejected (401/403); nothing changes |
| SSL/TLS | <https://www.ssllabs.com/ssltest/> | Enter your public domain and tick "Do not show the results on the boards" (does not work on `localhost`) | Record the grade |

## Results

Record what actually happens, including failures.

| Test | Date | Tester | Result | Notes |
| --- | --- | --- | --- | --- |
| Network & Server Profiling | 2026-11-27 | Claude Code | Not tested on server | Local only: the app listens on 127.0.0.1. Assumption, not verified: only ports 80/443 are public on the deployed host. |
| SQL / NoSQL Injection | 2026-11-27 | Claude Code | Pass (local) | Operator objects got 400 on sign-in and department creation; a SQL string got 400; `q[$ne]` query keys were ignored; `q=.*` was treated as literal text. Not every endpoint was tried. |
| Cross-Site Scripting (XSS) | 2026-11-27 | Claude Code | Pass (local) | Payload in a student name and a department name; admin and student pages showed text, with no dialog. Chat, officer and adviser views, feedback and knowledge content were not tested. |
| Cross-Site Request Forgery (CSRF) | 2026-11-27 | Claude Code | Partial (local) | Better Auth returned 403 for a foreign `Origin`. `POST /api/v1/departments` with a foreign `Origin` returned 201. Browser protection relies on the `SameSite=Lax` cookie. |
| SSL/TLS | 2026-11-27 | Claude Code | Not tested | Assumption, not verified: valid certificate and TLS 1.2 or higher on the deployed host. |

Setup: local server with a throwaway MongoDB and third-party keys blanked. The browser checks used the existing `apps/web/dist` build. Also observed: the app itself sends no `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options` or `Strict-Transport-Security` header (a reverse proxy may add them; not checked).
