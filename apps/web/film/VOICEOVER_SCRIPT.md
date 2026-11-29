# ERPSYS — Presentation Voiceover Script (ElevenLabs Ready)

- **Composition:** `TheEnrollmentRecord` (`1920 × 1080`, `30 fps`, `2880 frames` = `01:36`)
- **Target Pace:** ~145 words per minute (~230 words total, with natural pauses on transitions and stamp moments)
- **Suggested ElevenLabs Voice Direction:** Clear, warm, confident keynote narrator — steady institutional authority (e.g., *Adam*, *Antoni*, *Rachel*, or *Brian* at `Stability ~0.55`, `Similarity ~0.75`, `Style ~0.15`).

## How to Drop Your ElevenLabs Audio Into the Video

1. Generate the narration from the timed script below (either as one full `01:36` track, or adjust pauses between acts so each act matches its timecode).
2. Save the file as:
   ```text
   apps/web/film/public/voiceover.mp3
   ```
   *(Also supports `voiceover.wav` or `voiceover.m4a`.)*
3. Re-run `pnpm --filter web film:studio` (or `pnpm --filter web film:render`).  
   `film/prepare.mjs` automatically detects `voiceover.mp3`, mounts it onto the Remotion timeline, and ducks the background score from `85%` down to `24%` so your voiceover sits cleanly in front.

---

## Timed Scene-by-Scene Script

### Act 1A · The Paper Bottleneck (`00:00 – 00:08.5` | Frames `0 – 255`)
> *(00:00.5)* Every enrollment period, nearly fifteen hundred College of Technologies students navigate six clearance steps — all on printed paper sheets.
>
> *(00:04.0)* One lost slip erases earlier approvals. Unavailable desks mean repeat trips, blind queues, and hours of manual tallying.
>
> *(00:06.8)* What if every stamp, queue, and report lived in one verified record?

### Act 1B · Introducing ERPSYS (`00:08.5 – 00:14.0` | Frames `255 – 420`)
> *(00:09.2)* Meet **ERPSYS** — the Enrollment Requirements Processing System for Bukidnon State University’s College of Technologies.
>
> *(00:11.8)* One platform uniting students, SBO officers, enrollment advisers, and administration.

### Act 2A · Student Portal (`00:14.0 – 00:22.0` | Frames `420 – 660`)
> *(00:14.6)* Everything you are seeing is the real, running application. Mara tracks her six steps live, opens Profiling, and submits her final requirement online — no paper slip required.

### Act 2B · SBO Officer Console (`00:22.0 – 00:30.0` | Frames `660 – 900`)
> *(00:22.5)* On the SBO officer console, Lia reviews Mara’s synced form answers in real time and applies her attributed digital stamp. Every decision carries a name and a timestamp.

### Act 2C · Live Faculty Queue (`00:30.0 – 00:34.5` | Frames `900 – 1035`)
> *(00:30.4)* With five clearances verified, Mara automatically unlocks her department’s live faculty queue — first in line, with full visibility.

### Act 2D · Enrollment Adviser Console (`00:34.5 – 00:43.5` | Frames `1035 – 1305`)
> *(00:35.0)* Her adviser calls her forward in fair order, validates all five digital stamps in seconds, and confirms official enrollment directly onto the department roster.

### Act 2E · Administration Console (`00:43.5 – 00:52.0` | Frames `1305 – 1560`)
> *(00:44.0)* Meanwhile, leadership sees live step bottlenecks and department progress across the entire college — and generates clean completion reports in a single click.

### Act 3A · 24/7 Student AI Assistant (`00:52.0 – 01:01.0` | Frames `1560 – 1830`)
> *(00:52.6)* Need help outside office hours? Built directly into the student portal, ERPSYS includes a twenty-four-seven AI assistant powered by Cloudflare Workers AI — giving instant, SBO-grounded answers on demand.

### Act 3B · Connected Campus Ecosystem (`01:01.0 – 01:08.0` | Frames `1830 – 2040`)
> *(01:01.5)* Behind the scenes, ERPSYS connects Google Forms for profiling, Google Calendar for adviser office hours, private Cloudflare R2 for student evidence, and Workers AI — each toggleable with safe fallbacks.

### Act 4 · Security, Concurrency & Auditability (`01:08.0 – 01:20.0` | Frames `2040 – 2400`)
> *(01:08.6)* And it is engineered for real campus load. Four-role access control keeps evidence private — never public links.
>
> *(01:13.2)* Basic timestamp-ordering concurrency control prevents conflicting queue serves and stale overwrites, while three-step admin confirmation and full audit logs protect every sensitive change.

### Act 5A · Impact & Stakeholder Benefits (`01:20.0 – 01:29.5` | Frames `2400 – 2685`)
> *(01:20.6)* Across fifteen hundred students, six unified steps, and four dedicated consoles, ERPSYS eliminates lost clearance sheets, speeds up every handoff, and brings real-time clarity to students, officers, advisers, and leadership alike.

### Act 5B · Defense Close (`01:29.5 – 01:36.0` | Frames `2685 – 2880`)
> *(01:30.2)* One record. Every handoff. ERPSYS — built for Bukidnon State University’s College of Technologies. Let’s walk through the live system.

---

## Clean Plain-Text Copy (for Quick Paste into ElevenLabs)

```text
Every enrollment period, nearly fifteen hundred College of Technologies students navigate six clearance steps — all on printed paper sheets. One lost slip erases earlier approvals. Unavailable desks mean repeat trips, blind queues, and hours of manual tallying. What if every stamp, queue, and report lived in one verified record?

Meet ERPSYS — the Enrollment Requirements Processing System for Bukidnon State University’s College of Technologies. One platform uniting students, SBO officers, enrollment advisers, and administration.

Everything you are seeing is the real, running application. Mara tracks her six steps live, opens Profiling, and submits her final requirement online — no paper slip required.

On the SBO officer console, Lia reviews Mara’s synced form answers in real time and applies her attributed digital stamp. Every decision carries a name and a timestamp.

With five clearances verified, Mara automatically unlocks her department’s live faculty queue — first in line, with full visibility.

Her adviser calls her forward in fair order, validates all five digital stamps in seconds, and confirms official enrollment directly onto the department roster.

Meanwhile, leadership sees live step bottlenecks and department progress across the entire college — and generates clean completion reports in a single click.

Need help outside office hours? Built directly into the student portal, ERPSYS includes a twenty-four-seven AI assistant powered by Cloudflare Workers AI — giving instant, SBO-grounded answers on demand.

Behind the scenes, ERPSYS connects Google Forms for profiling, Google Calendar for adviser office hours, private Cloudflare R2 for student evidence, and Workers AI — each toggleable with safe fallbacks.

And it is engineered for real campus load. Four-role access control keeps evidence private — never public links. Basic timestamp-ordering concurrency control prevents conflicting queue serves and stale overwrites, while three-step admin confirmation and full audit logs protect every sensitive change.

Across fifteen hundred students, six unified steps, and four dedicated consoles, ERPSYS eliminates lost clearance sheets, speeds up every handoff, and brings real-time clarity to students, officers, advisers, and leadership alike.

One record. Every handoff. ERPSYS — built for Bukidnon State University’s College of Technologies. Let’s walk through the live system.
```
