@AGENTS.md

## Project notes

- Requirements, architecture and design live in `docs/` (PRD.md, TRD.md, DESIGN.md). Keep them updated when decisions change.
- Brand tokens live in `src/app/globals.css` (`@theme` colours such as `ink`, `mustard`, `daily`; `font-sans`, `font-display`, `font-hand`; sticker radius and shadows). Don't hard-code colours.
- All dates and times are shown and enforced in IST (Asia/Kolkata).
- Run `npm run check` and `npm run build` before committing.
- Database: change tables only by adding a new numbered SQL file in `supabase/migrations/`, then run `npm run db:push` (needs `DATABASE_URL` in `.env.local`). Never edit a migration that has been applied.
- Team (admin) accounts: add from Admin → Team, or make an existing account a team account with `npm run team:add -- email`.
- Demo school login for trying the site as a school: `npm run test:school` (login saved in `test-school-login.local.txt`, not committed); remove with `npm run test:school -- --remove`.
- Codes and emails go through Brevo (`src/lib/email/`); only the live site emails real people. WhatsApp codes come later (change `deliver` in `src/lib/auth/codes.ts`).
- Class videos: juniors (Classes 1 to 4) and seniors (5 to 12), split in `src/lib/classes.ts`; `src/lib/mux.ts` and `src/app/actions/video.ts`; playing 80% marks the class day held.
- Certificates: drawn in the browser by `src/lib/certificates/draw.ts` (fonts and photo in `public/certificates/`); open once a class day is held. Student names and the school logo must never be sent to the server; `certificate_batches` only keeps counts.
- Sign-up and school form questions live in `src/content/signup-questions.ts` and `src/content/school-questions.ts`; answers are stored by question key in jsonb, so changing questions needs no migration.
- Problems on the live site are emailed to the team (`src/lib/alerts.ts`; to `ALERT_EMAILS`, or the contact address if empty). In server code, report a caught error with `reportProblem("where", error)`, not `console.error`. Errors in the browser are reported without their message, which could hold a student's name.
- Tests: `npm test` (rules, part of `npm run check`), `npm run test:pages` (public pages in Chrome, after a build), `npm run test:journey` (a school's whole journey on this computer; uses the real database and removes its own test school).
- The picture shown when a link is shared is `src/app/opengraph-image.jpg`. New public pages go in `src/app/sitemap.ts`.
