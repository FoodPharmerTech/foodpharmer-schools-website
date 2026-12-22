@AGENTS.md

## Project notes

- Requirements, architecture and design live in `docs/` (PRD.md, TRD.md, DESIGN.md). Keep them updated when decisions change.
- Brand tokens live in `src/app/globals.css` (`@theme` colours such as `ink`, `mustard`, `daily`; `font-sans`, `font-display`, `font-hand`; sticker radius and shadows). Don't hard-code colours.
- All dates and times are shown and enforced in IST (Asia/Kolkata).
- Run `npm run check` and `npm run build` before committing.
- Database: change tables only by adding a new numbered SQL file in `supabase/migrations/`, then run `npm run db:push` (needs `DATABASE_URL` in `.env.local`). Never edit a migration that has been applied.
- Team (admin) accounts: add from Admin → Team, or make an existing account a team account with `npm run team:add -- email`.
- Demo school login for trying the site as a school: `npm run test:school` (login saved in `test-school-login.local.txt`, not committed); remove with `npm run test:school -- --remove`.
- Sign-up and school form questions live in `src/content/signup-questions.ts` and `src/content/school-questions.ts`; answers are stored by question key in jsonb, so changing questions needs no migration.
