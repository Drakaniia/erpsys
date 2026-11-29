# ERPSYS — Project Presentation Film (`TheEnrollmentRecord`)

A 96-second, 1920 × 1080, 30 fps BukSU Institutional Keynote presentation film for the College of Technologies project defense. All six live UI scenes mount the real production React pages (`StudentPage`, `OfficerPage`, `QueuePage`, `InstructorPage`, `AdminPage`, and live Workers AI `ChatTab`) — not static screenshots. No live server, database, or external API key is needed to preview or render.

From the repository root:

```sh
pnpm --filter web film:studio
pnpm --filter web film:render
```

The render script writes `media/ERPSYS-The-Enrollment-Record.mp4`. Both commands run `film/prepare.mjs` first to synthesize the 96-second stereo keynote score + tactile UI sound effects (`sfx-click.wav`, `sfx-stamp.wav`, `sfx-chime.wav`, `sfx-whoosh.wav`), copy the COT–SBO seal and UI icons, and check for an optional ElevenLabs voiceover file.

## ElevenLabs Voiceover Drop-In

See [VOICEOVER_SCRIPT.md](./VOICEOVER_SCRIPT.md) for the exact timed narration script (~230 words).

Once generated in ElevenLabs, drop the file at:

```text
apps/web/film/public/voiceover.mp3
```

Re-run `pnpm --filter web film:studio` or `pnpm --filter web film:render`. `prepare.mjs` automatically detects the file, adds it to the timeline, and ducks the background score beneath the voiceover.

## 5-Act Structure (`2880` frames @ `30 fps`)

- `00:00 – 00:08.5` — **Act 1A:** The Paper Bottleneck (~1,500 COT students, 6 manual steps, lost slips & blind queues)
- `00:08.5 – 00:14.0` — **Act 1B:** Introducing ERPSYS (BukSU COT–SBO seal press & 4 role consoles)
- `00:14.0 – 00:52.0` — **Act 2:** Live 6-Step Real-UI Flow (`Student` → `SBO Officer` stamp → `Faculty Queue` → `Adviser` confirm & roster → `Admin` overview & completion report)
- `00:52.0 – 01:08.0` — **Act 3:** Live Student AI Assistant (`ChatTab` streaming Workers AI reply) & Connected Campus Ecosystem (Google Forms, Google Calendar, Cloudflare R2, Workers AI)
- `01:08.0 – 01:20.0` — **Act 4:** Security, Concurrency & Auditability (4-role RBAC, private R2 evidence, Basic Timestamp Ordering, 3-step Admin Step-Up, audit logs)
- `01:20.0 – 01:36.0` — **Act 5:** Grounded Campus Impact, Stakeholder Benefits & Defense End Card (`Live Demonstration Next`)
