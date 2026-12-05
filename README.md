# Food Pharmer · Health in Schools

Web portal for the Food Pharmer _Health in Schools_ pilot programme: school sign-up and registration, educator training booking with Google Meet, the class-day video, parent QR codes, healthy tiffin recipes and certificate generation.

- **Product requirements:** [docs/PRD.md](docs/PRD.md)
- **Technical design and roadmap:** [docs/TRD.md](docs/TRD.md)
- **Visual design:** [docs/DESIGN.md](docs/DESIGN.md)

## Tech stack

Next.js (App Router, TypeScript) · Tailwind CSS · Supabase (database, auth, storage) · Mux (video) · Brevo (email) · Google Calendar API (Meet links) · hosted on Vercel.

## Run it on your computer

Requirements: Node.js 24 (see `.nvmrc`).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## Useful commands

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the local development server           |
| `npm run build`     | Production build (what Vercel runs)          |
| `npm run lint`      | Check code for common mistakes               |
| `npm run typecheck` | Check TypeScript types                       |
| `npm run format`    | Auto-format all files with Prettier          |
| `npm run check`     | Lint + typecheck + format check (same as CI) |

## How changes go live

1. Work on a branch, e.g. `git switch -c phase-2-database`.
2. Push it and open a pull request. CI runs the checks and Vercel builds a **preview link**.
3. Merge into `main`, and Vercel deploys to production automatically.

## Scheduled jobs

`vercel.json` runs `GET /api/cron/keep-alive` once a day, so the free Supabase project doesn't pause after 7 days of inactivity. It needs `CRON_SECRET` and the Supabase variables set in Vercel.
