# CLC1101 Final Trainer

A local study app for the CLC1101 Introductory Chinese final, covering Lessons 1–5. It runs only on your own computer: there are no accounts and no server, and your progress is saved in the browser (localStorage).

## For the student

- Copy the downloaded Blackboard files into `courseware/` (keep the subfolder names from 1A).
  Or, if they are in a Google Drive folder shared as "Anyone with the link": `npm run fetch-courseware -- "<folder link>"` downloads them there for you.
- `npm install`, then `npm run ingest`, then `npm run dev`, then open http://localhost:3000 in Chrome.
- After adding or replacing any courseware file, run `npm run ingest` again.
- Phone (optional): `npm run dev -- -H 0.0.0.0`, then open `http://<laptop IP>:3000` on a phone on the same Wi-Fi.
- If audio doesn't work: install a Chinese (Simplified) voice (see the banner), or use Chrome.
- Recommended order tonight: follow the Home → Tonight's Plan buttons.

## Deploying (Vercel)

Nothing extra is needed: `build` downloads/indexes the courseware, and `next.config.ts` bundles `courseware/` and `data/` into the API routes.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run fetch-courseware -- "<Drive folder link>"` | Download a publicly shared Google Drive folder into `courseware/` (PDF/PPTX only, keeps subfolders, skips identical duplicates, safe to re-run). The link is never stored in the repo |
| `npm run prepare-data` | What `dev` and `build` run first: bundles stroke data, downloads the course Drive folder into `courseware/` if it is empty, and indexes it if the index is missing or older than the files |
| `npm run ingest` | Index `courseware/` (PPTX/PDF text, notes, images and audio). Writes `data/courseware-index.json`, refreshes the auto part of `DATA_REVIEW.md`, and writes the courseware cross-check to `data/courseware-review.md` (git-ignored: it quotes your course files) |
| `npm run dev` | Start the app at http://localhost:3000 (copies the hanzi-writer stroke data into `public/hanzi/` first) |
| `npm test` | Run the Vitest QA suite. It also refreshes `DATA_REVIEW.md` |
| `npm run review` | Regenerate only the auto section of `DATA_REVIEW.md` |
| `npm run build` | Production build |

`courseware/` and everything ingest produces are git-ignored, because they are your course files.

## Modules

These pages cover the courseware:

- Home / Tonight's Plan
- Courseware library + slide viewer
- Search
- Coverage

These pages are for practice:

- Writing (stroke order, recall, paper mode, theory)
- Flashcards (Leitner)
- Grammar (sentence builder / fill / fix)
- Cheat sheet & traps
- Listening (fixed, generated numbers/times/dates, minimal pairs)
- Pinyin
- Reading
- Oral (self-intro builder, Q&A)
- Mock exam
- Mistakes
- Quick drill
- Settings / Help

## Data rules

All Chinese comes from the teacher's review sheets (`src/data/*`, copied verbatim). Pinyin is displayed from that data, never from a library. `pinyin-pro` is used only in tests and dev scripts, to cross-check. Any doubts about the data go in `DATA_REVIEW.md`; nothing is fixed silently.
