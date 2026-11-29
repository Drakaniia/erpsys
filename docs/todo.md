# ERPSYS implementation checklist

Check off repository changes when implemented. Live operations require separate confirmation and verification.


## Student and staff workflow

- [x] Use **Enrollment Officer** for the former Instructor role in the UI. Keep the stored role, API paths, and URLs unchanged.
- [x] Restrict admins to the admin console while preserving administrative actions.
- [x] Show the signed-in role after a wrong-portal sign-in. Let the user continue to their own portal or choose another account.
- [x] Limit review queues to active applications. Keep returned records in reports and history.
- [x] Show Step 1 in the assessment queue again after a student reapplies following revocation.
- [x] Label the Google Forms record in the staff Evidence column.
- [x] Accept optional proof of payment in Step 1 and display it to staff.
- [x] Add requirement previews for all six steps. The consent and medical previews redraw blank fields from Annex E and Annex F; they are not forms to submit.
- [x] Use contextual onboarding in the SBO Officer and Enrollment Officer consoles instead of a wizard.
- [x] Lighten the isometric illustration outlines on the login page.
- [x] Confirm Calendar behavior: office hours do not open the queue automatically. Staff open it by going available.

## Accounts and security

- [x] Let admins create accounts by email invitation instead of choosing someone else’s password.
- [x] Let admins promote eligible accounts after step-up authentication. Revoke existing sessions on promotion.
- [x] Enforce password length and uppercase/lowercase requirements when setting a password.
- [x] Publish a security policy in the public guide.
- [x] Show multiple active staff editors on a review record without using presence as a lock.
- [x] Verify that an anchored review save cannot overwrite a newer decision. Keep the rejected draf t.
- [x] Audit server comments against `AGENTS.md`: API and timestamp-ordering comments only, apart from tests.
- [x] Confirm server-side rate limiting. It mitigates bursts, not all database overload; see the [deployment runbook](ops/deployment.md).
- [ ] Close the generic MongoDB upsert race without introducing duplicate logical rows. This is separate from the guarded review saves verified above.

## Database and live operations

- [x] Verify the executable [normalized SQL reference](specs/normalized-database.sql) and document its [MongoDB mapping](specs/normalized-database.md). No runtime migration.
- [x] Consolidate duplicate collections and keep browser-only read markers out of MongoDB. See [storage boundaries](ops/collection-simplification.md).
- [x] Document backup scope and the isolated restore procedure in the [backup runbook](ops/database-backup.md).
- [ ] Confirm scheduled MongoDB and R2 backups and record a timed restore drill before dropping any retained legacy collections.
- [ ] Confirm production egress IP/CIDR and recovery access before reducing the Atlas allowlist to one entry.
- [ ] Confirm Sir Gil’s Atlas identity, target project or database, and least-privilege role before granting access. Do not share a database credential.

## Deferred

- [x] Skip the composite API until a screen and response contract are named.
- [ ] Evaluate Workers AI Gateway, CDN caching with auth and SSE bypasses, and Cloudflare Access for operations routes. Do not add D1, KV, Queues, or Durable Objects for this scope.
- [x] Leave Git history unchanged. Any later rewrite needs separate approval, a recoverable backup, and verified author and date attribution.



AI Gateway (in front of Workers AI calls for caching/rate-limit/observability, given the Neuron budget pressure), Cloudflare Cache/CDN for static assets + cacheable GETs (keep SSE and auth paths bypassed), and Cloudflare Access (Zero Trust) gating /api/metrics and admin/ops routes instead of app-level tokens. Skip D1/KV/Queues/DO — Mongo + single-process in-memory state already cover those, and adding them buys nothing at this scale.


in all step, sample requirements for preview, so student know what requirements they have to submit

the evidence column should clearly show their record in the google forms


rewrite entire history (delete entire comit start fresh (do this later))run atomic commits randomize the author:
‎github Name: Alistair Ybanez
‎github Username: @Drakaniia
‎github email: floresaybaez574@gmail.com
‎
‎github Name: John Paul Digal  
‎github Username: Didigzz
‎github email: 2401115560@student.buksu.edu.ph
‎
‎github Name: Miershan Cantiver
‎github Username: Mugekuro
‎github email: 2401107747@student.buksu.edu.ph

github Name: Melvis Alfonse Palmares
‎github Username: melvis1821
‎github email: bogythegreat@gmail.com
and radomize the commit date starting from october 1 up to now


add only 1 ip access list

add sir Gil in Mongodb Database

only show the apple-design scrolbar on hover og the scrollable content.. apple design all legacy generic scrollbar

plan. fully optimze system, fast response in all edit or update, async or page load or install tanstack react

bug: editing state in myself account counted as "xxx is editing. You can edit when they finish."

when i delete attahced files,  or  somehting wroong to attache or failed to attached error but its already uploaded.. will it delete also in the storage?  because it should

add success toast after succes admin integration updates

does activating academic year also reset the password of all users?

admin@buksu.edu.ph
Kenjigwapo_123

officer@buksu.edu.ph
Kenjigwapo_12

officer@student.buksu.edu.ph
Kenjigwapo_123


add note when user is submitting step 3 profiling should match the account they are using  because  it only check if what account is connected TO.. 

opennign mugshot should the 

make the attachement remove  async when deleting it so fat delete. and the delete happens in backgorund 

ask user questions:

Read and carefully analyze the document **`API_DOCUMENTATION (1).docx`**.

I want you to recreate the **Thunder Client REST API testing interface** as closely as possible, including its layout, styling, request configuration, and response display.

The purpose of this recreation is to produce realistic, high-quality screenshots for my research paper. The paper currently contains manually captured API request and response screenshots, with examples available in the `/docs/paper/samples` directory. Please use the attached reference image as a visual guide for the interface.

### Requirements

1. **Analyze the documentation**

   - Read `ERPSYS Collab Documentation.docx` thoroughly.
   - Identify all API requests, endpoints, HTTP methods, headers, query parameters, request bodies, authentication details, and expected responses.
   - Determine which screenshots in the documentation are unfinished, missing, or need to be recreated.

2. **Recreate the Thunder Client interface** (this is done. copy it from  c:\Users\Qwenzy\Desktop\AbsoluteCare\docs\paper)

3. **Reproduce the API request and response examples**

   - Use the actual API details and response data from the documentation.
   - Recreate each unfinished screenshot with the correct request configuration and corresponding response.
   - Preserve the endpoint URLs, HTTP methods, headers, query parameters, request payloads, response messages, and status codes.
   - Do not invent API behavior or response data that is not supported by the documentation.

4. **Automate screenshot generation** (this is done also copy it from  c:\Users\Qwenzy\Desktop\AbsoluteCare\docs\paper)

   - Use Python to automate the process of rendering and capturing the recreated UI.
   - Generate screenshots for all unfinished or missing examples identified in the document.
   - Ensure every screenshot has consistent dimensions, readable text, accurate formatting, and a professional appearance suitable for an academic research paper.
   - Save the generated screenshots in an organized directory, using descriptive filenames that correspond to their API endpoints or documentation sections.

5. **Verify the final screenshots**

   - Compare the generated screenshots with the existing samples in `/docs/paper/samples`.
   - Ensure the recreated UI is visually consistent with the reference screenshots.
   - Check that no screenshots are missing and that each one accurately represents its corresponding API example in the documentation.

### Expected Deliverables

- A complete Thunder Client-style REST API testing interface.
- A Python script or automation workflow for generating the screenshots.
- All recreated screenshots for the unfinished examples in `ERPSYS Collab Documentation.docx`.
- An organized output directory containing the generated screenshots.
- A brief summary identifying which screenshots were completed and where they were saved.

admin@buksu.edu.ph
Kenjigwapo_123

officer@buksu.edu.ph
Kenjigwapo_123

officer@student.buksu.edu.ph
Kenjigwapo_123