# TRD: Food Pharmer · Health in Schools Portal (L1)

|                  |                                                                      |
| ---------------- | -------------------------------------------------------------------- |
| **Status**       | Draft v0.1                                                           |
| **Last updated** | 5 Dec 2026                                                           |
| **Related docs** | [PRD.md](PRD.md) (what & why) · [DESIGN.md](DESIGN.md) (look & feel) |

This document explains **how** the portal is built: which services we use, why, how data is stored, how each feature works under the hood, and the step-by-step plan to build and deploy it. Plain-English notes (💡) are included for non-technical readers.

---

## 1. Tech stack at a glance

| Layer                               | Choice                                                      | Why                                                                                                                                                                       | Cost to start                        |
| ----------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **Website framework**               | **Next.js** (latest stable, App Router) + **TypeScript**    | Most widely used React framework; pages and server logic live in one codebase; made by Vercel so deployment is seamless                                                   | Free                                 |
| **Styling / UI**                    | **Tailwind CSS** + **shadcn/ui** components                 | Fast to build a custom branded look; accessible, ready-made form, dialog and table components                                                                             | Free                                 |
| **Hosting**                         | **Vercel** (account exists ✅)                              | Every `git push` deploys automatically; preview link for every change; built-in cron jobs and analytics                                                                   | Free (Hobby), see §11                |
| **Database + Login + File storage** | **Supabase** (Postgres), region **Mumbai (ap-south-1)**     | One service for the database, email/password auth with OTP verification, and recipe image storage; friendly dashboard to view data like a spreadsheet; row-level security | Free tier                            |
| **Transactional email**             | **Brevo** (as Supabase's SMTP + for our own emails)         | Free plan allows **300 emails/day** (vs Resend's 100/day), enough for sign-up spikes when a whole school's staff joins at once; standard SMTP + API                       | Free (300/day)                       |
| **Video**                           | **Mux** (Video + Mux Player)                                | Adaptive streaming for weak school internet; **signed, expiring playback links** to enforce "class day only"; analytics                                                   | Pay as you go (small free allowance) |
| **Meet links**                      | **Google Calendar API** (OAuth, connected once by an admin) | Creates a calendar event with a real Google Meet link and emails invites; works with Gmail **or** Google Workspace                                                        | Free                                 |
| **QR codes**                        | `qrcode` (npm)                                              | Generates QR as SVG/PNG                                                                                                                                                   | Free                                 |
| **PDFs (certificates, posters)**    | `pdf-lib` + `@pdf-lib/fontkit` (in the browser)             | Draws names onto Food Pharmer's certificate PDF template; student names never leave the user's device                                                                     | Free                                 |
| **Excel / CSV reading**             | `read-excel-file` + `papaparse`                             | Lightweight, well-maintained parsers                                                                                                                                      | Free                                 |
| **Forms & validation**              | `react-hook-form` + `zod`                                   | Same validation rules on the form and on the server                                                                                                                       | Free                                 |
| **Dates**                           | `date-fns` + `date-fns-tz`                                  | Correct IST handling                                                                                                                                                      | Free                                 |
| **Code storage**                    | **GitHub** (account exists ✅), private repo                | Version history, backup, connects to Vercel                                                                                                                               | Free                                 |
| **Monitoring**                      | Vercel Analytics; Sentry (optional, P1)                     | Page views and errors                                                                                                                                                     | Free tiers                           |

💡 _In short: Next.js is the website, Supabase is the database and login system, Mux plays the videos, Brevo sends emails, Google creates Meet links, GitHub stores the code, and Vercel puts it all on the internet._

### Alternatives considered

- **Firebase** instead of Supabase: also good, but its NoSQL database makes admin reports and CSV exports harder; Supabase's SQL + table editor suits an admin-heavy app.
- **Clerk / Auth0** for login: polished, but another paid vendor; Supabase Auth already covers email + password + OTP.
- **Bunny Stream / YouTube** for video: cheaper or free, but weaker or no protected links (see PRD D4).
- **Server-side PDF generation**: would require uploading student names to our servers; browser generation is more private and costs nothing.

## 2. Architecture

```
                         ┌──────────────────────────── Vercel ────────────────────────────┐
  Teacher / Parent /     │  Next.js app                                                    │
  Admin (browser)  ───►  │   • Pages (React, server-rendered)                              │
                         │   • Server Actions / Route Handlers (/api/*)                    │
                         │   • Cron jobs (reminders)                                       │
                         └──────┬──────────────┬──────────────┬──────────────┬─────────────┘
                                │              │              │              │
                         ┌──────▼─────┐ ┌──────▼─────┐ ┌──────▼──────┐ ┌─────▼────────┐
                         │  Supabase  │ │    Mux     │ │   Google    │ │    Brevo     │
                         │ Postgres   │ │ video +    │ │ Calendar    │ │  email       │
                         │ Auth       │ │ signed     │ │ API → Meet  │ │              │
                         │ Storage    │ │ playback   │ │ links       │ │              │
                         └────────────┘ └────────────┘ └─────────────┘ └──────────────┘

  Certificates & posters: built inside the user's browser (pdf-lib) → downloaded directly.
```

- **Rendering:** public pages (landing, recipes, parent video) are server-rendered and cached for speed and SEO. Logged-in pages are rendered per request.
- **Secrets** (Mux signing key, Google client secret, Supabase service key, Brevo key) live only in Vercel environment variables and are used only on the server.

## 3. Roles and access control

Roles are stored on each user's profile: `school_staff`, `parent`, `admin`.

| Resource                                          | school_staff                   | parent      | admin            | visitor |
| ------------------------------------------------- | ------------------------------ | ----------- | ---------------- | ------- |
| Own profile                                       | read/update                    | read/update | all              | —       |
| Own school (details, staff, training, class days) | read; update if linked         | —           | all              | —       |
| Other schools                                     | —                              | —           | all              | —       |
| Class video token                                 | only on own school's class day | —           | always (preview) | —       |
| Parent video page                                 | ✅                             | ✅          | ✅               | ✅      |
| Recipes (published)                               | read                           | read        | full CRUD        | read    |
| Users list / CSV export                           | —                              | —           | ✅               | —       |

Enforced in **two places**: (1) Supabase **Row-Level Security (RLS)** policies on every table, and (2) checks in server code and **Next.js middleware** that redirects users from routes their role can't use (`/admin/*`, `/school/*`).

💡 _RLS means even if someone tampers with the website, the database itself refuses to hand over data they aren't allowed to see._

## 4. Data model (Supabase / Postgres)

All tables have `id uuid primary key`, `created_at`, `updated_at` unless noted. Times are stored in UTC (`timestamptz`) and shown in IST.

### `profiles` (one row per user, linked to Supabase `auth.users`)

| Column            | Type                                   | Notes                                                                    |
| ----------------- | -------------------------------------- | ------------------------------------------------------------------------ |
| id                | uuid                                   | = `auth.users.id`                                                        |
| full_name         | text                                   | required                                                                 |
| email             | text                                   | copy of auth email                                                       |
| phone             | text                                   | E.164, e.g. `+919876543210`                                              |
| role              | enum `school_staff \| parent \| admin` | default from sign-up choice; `admin` only via invite                     |
| position          | text                                   | Principal / Vice Principal / Teacher / Coordinator / Admin staff / Other |
| school_name_input | text                                   | what they typed at sign-up                                               |
| school_id         | uuid → schools                         | null until they register or join                                         |
| consent_at        | timestamptz                            | DPDP consent time                                                        |
| is_active         | bool                                   | admin can deactivate                                                     |

### `schools`

| Column                                           | Type            | Notes                                                                                      |
| ------------------------------------------------ | --------------- | ------------------------------------------------------------------------------------------ |
| name, board, address, city, state, pincode       | text            |                                                                                            |
| principal_name, principal_email, principal_phone | text            |                                                                                            |
| grades                                           | text[]          | e.g. `{6,7,8}`                                                                             |
| student_count, section_count                     | int             | approx                                                                                     |
| preferred_class_month                            | text            | optional                                                                                   |
| notes                                            | text            | from school                                                                                |
| join_code                                        | text unique     | e.g. `FP-7K2QX`, shared with colleagues                                                    |
| qr_slug                                          | text unique     | random, used in `/p/<qr_slug>`                                                             |
| status                                           | enum            | `registered, training_requested, training_confirmed, trained, class_scheduled, class_done` |
| lead_user_id                                     | uuid → profiles | who registered                                                                             |
| admin_notes                                      | text            | internal                                                                                   |

### `school_educators`

`school_id`, `name`, `email`, `phone`, `position` (the 1–5 educators to be trained).

### `training_requests`

| Column                          | Type            | Notes                                                                     |
| ------------------------------- | --------------- | ------------------------------------------------------------------------- |
| school_id                       | uuid            |                                                                           |
| requested_by                    | uuid → profiles |                                                                           |
| proposed_slots                  | jsonb           | `[{start, end}]` 1–3 options                                              |
| notes                           | text            |                                                                           |
| status                          | enum            | `requested, admin_proposed, confirmed, completed, rescheduled, cancelled` |
| confirmed_start / confirmed_end | timestamptz     |                                                                           |
| trainer_email                   | text            | assigned trainer                                                          |
| google_event_id                 | text            | to update/cancel the event                                                |
| meet_link                       | text            | `https://meet.google.com/xxx-xxxx-xxx`                                    |
| handled_by                      | uuid → profiles | admin                                                                     |

### `class_sessions`

`school_id`, `class_date` (date, IST), `label` (e.g. "Grade 6 A–C"), `created_by`, `source` (`school` / `admin_extra`). Unique on (`school_id`, `class_date`).

### `video_plays`

`school_id`, `user_id`, `class_session_id`, `played_at`: one row per play start (reporting).

### `qr_scans`

`school_id`, `scanned_at`, `ua_hash` (hashed user agent + day, only for de-duplication; no personal data).

### `recipes`

`slug` (unique), `title`, `summary`, `image_path` (Supabase Storage), `meal_type`, `diet[]`, `age_group`, `prep_minutes`, `cook_minutes`, `servings`, `ingredients` jsonb `[{item, qty}]`, `steps` jsonb `[text]`, `health_tip`, `swap_tip`, `is_published`, `created_by`.

### `certificate_batches`

`school_id`, `generated_by`, `student_count`, `generated_at`. **No student names.**

### `admin_invites`

`email`, `invited_by`, `token_hash`, `expires_at`, `accepted_at`.

### `settings` (single row, admin-only)

`class_video_playback_id`, `parent_video_playback_id`, `parent_note`, `family_mission`, `google_account_email`, `google_refresh_token_encrypted`.

All schema changes are written as **SQL migration files** in `supabase/migrations/` so the database can be rebuilt exactly (dev → production).

## 5. Authentication flow (email + password + OTP verification)

1. **Sign up:** form → server action → `supabase.auth.signUp({ email, password, options: { data: {...profile fields} } })`.
2. Supabase emails a **6-digit code** (we edit the "Confirm signup" template to show `{{ .Token }}` instead of a link). Emails go through **Brevo SMTP**.
3. User enters the code on `/verify` → `supabase.auth.verifyOtp({ email, token, type: 'email' })` → session created.
4. A database trigger copies the sign-up metadata into `profiles` (role forced to `school_staff` or `parent`; `admin` is never accepted from sign-up).
5. **Login:** `signInWithPassword`. **Forgot password:** `resetPasswordForEmail` → `/reset-password`.
6. Sessions are stored in secure cookies via `@supabase/ssr`; middleware refreshes them.
7. **Admin invite:** an admin enters an email → server creates an `admin_invites` row and emails a link → the invitee sets a password → role set to `admin`.
8. **Settings:** minimum password length 8, OTP expiry 10 min, rate limits on (Supabase defaults).

⚠️ Supabase's built-in email sender only delivers to your own team's addresses and is heavily rate-limited, so **custom SMTP (Brevo) is required before real users sign up**. For OTP codes to land in the inbox (not spam), the sending domain must be authenticated in Brevo (SPF/DKIM/DMARC DNS records), which means DNS access to `foodpharmer.com` (e.g. send from `no-reply@mail.foodpharmer.com`). See PRD Q6.

## 6. Training scheduling + Google Meet

### How Meet links are created

- We use the **Google Calendar API** `events.insert` with `conferenceData.createRequest` (`conferenceSolutionKey.type = "hangoutsMeet"`) and `conferenceDataVersion=1`. Google returns the event with a Meet link. `sendUpdates=all` makes Google email calendar invites to the school contacts, educators and trainer.
- **Connection:** an admin clicks **"Connect Google account"** in Admin → Settings once (Google OAuth, scope `calendar.events`). We store the **refresh token encrypted** (AES-256-GCM, key in Vercel env) in `settings`. All events are created on that account's calendar.
- **This works whether Food Pharmer uses Gmail or Google Workspace** (open question Q1):
  - **Workspace:** create the OAuth app as **Internal**, so no Google review is needed and tokens don't expire. ✅ Best.
  - **Gmail:** the OAuth app is **External**. It must be set to **"In production"** (not "Testing", where tokens expire after 7 days). Google shows an "unverified app" warning on the one-time connect screen; the admin clicks through it. That's fine because only our own admin ever connects.
- 💡 _How to check: if your team's email ends in `@gmail.com`, it's Gmail. If it ends in `@foodpharmer.com` and you open it in Gmail, it's Google Workspace._

### Flow

```
School: POST proposed slots ──► training_requests(status=requested) ──► email admins + school
Admin:  Confirm slot ─► server: Google events.insert (Meet) ─► save event_id + meet_link
                       ─► status=confirmed, school.status=training_confirmed ─► email school
Admin:  Reschedule  ─► events.patch (same Meet link) ─► email
Admin:  Cancel      ─► events.delete ─► email
Admin:  Mark done   ─► status=completed, school.status=trained
```

- Slot rules: 60 minutes, 09:00–18:00 IST, at least 3 days ahead, max 3 options.
- If Google fails (e.g. disconnected), the confirm is blocked with a clear error and admins are told to reconnect Google. Nothing is half-saved.

## 7. Class scheduling + video access (Mux)

### Video setup in Mux

- Upload the class video once in the Mux dashboard. Create **two playback IDs** on it (or two assets if a shorter parent edit is used):
  - **Signed** playback ID → classroom (requires a token).
  - **Public** playback ID → parent QR page.
- Admin pastes both IDs into Admin → Settings, so videos can be swapped without code changes.
- Optional: limit parent playback to max 720p to control cost (§11).

### Class-day gate

`GET /api/video/class-token` (server):

1. User must be logged in, `role = school_staff`, `is_active`, linked to a school.
2. Today in **Asia/Kolkata** must equal a `class_sessions.class_date` for that school (or the user is an admin).
3. If yes, sign a **Mux JWT** (RS256, `sub` = signed playback ID, `aud = "v"`, `exp` = min(now + 4 h, 23:59:59 IST today)) with the Mux signing key, plus a matching thumbnail token.
4. Log a `video_plays` row. Return tokens → `<MuxPlayer playbackId tokens={{ playback, thumbnail }} />`.
5. Otherwise return `403` with the reason (no class today / next class date), which the page shows as a countdown.

💡 _Even if a teacher copies the video link and shares it, it stops working within a few hours, and new links are only handed out on the school's class day._

## 8. Parent QR

- QR encodes `https://<domain>/p/<qr_slug>`. Using a slug (not the school's name or ID) means QR codes keep working if the domain changes, provided `/p/*` stays the same. **Important: print QRs only after the final domain is set up**, or keep the `vercel.app` address working permanently alongside the custom domain (Vercel supports both).
- `/p/[slug]` page: server-rendered, public, with the public Mux playback ID, parent note, family mission and a recipes link. It records a `qr_scans` row (de-duplicated per device per day).
- Downloads (generated in the browser): QR PNG/SVG, an A4 poster PDF and a homework-slip PDF (4 per page), built with `qrcode` + `pdf-lib`.

## 9. Certificate generator

All in the browser (`'use client'` component):

1. Pick file → `.xlsx` parsed with `read-excel-file`, `.csv` with `papaparse`. Find the "Student Name" column (case-insensitive; also accepts "Name").
2. Clean: trim, collapse spaces, drop empty rows, flag duplicates, max 2,000 rows, max 60 characters per name.
3. Load the certificate template PDF (from `/public/certificates/label-aware.pdf`, supplied by Food Pharmer) and brand fonts with `pdf-lib` + `fontkit`.
4. For each name: copy the template page and draw name (auto-shrink font to fit), school name, date, and optional certificate ID at fixed coordinates (defined in `certificate.config.ts`, tuned once the real template arrives).
5. Save → download `Certificates-<School>-<date>.pdf`. Generation runs in chunks so the page stays responsive.
6. POST `{ student_count }` to log a `certificate_batches` row.

Supports Indian names in Latin script. Names in Devanagari or other scripts need an extra font (P2).

## 10. Recipes

- Public `/recipes` (server-rendered list with filter params in the URL so filtered views are shareable) and `/recipes/[slug]`.
- Admin CRUD forms; images uploaded to Supabase Storage bucket `recipe-images` (public read, admin write), resized on upload to ≤ 1600 px, served through `next/image`.
- Pages are re-generated when an admin saves (on-demand revalidation), so they stay fast.

## 11. Environments, costs and limits

### Environments

| Env            | Website                                                   | Database                           |
| -------------- | --------------------------------------------------------- | ---------------------------------- |
| **Local**      | `http://localhost:3000` on your Mac                       | Supabase project `fp-schools-dev`  |
| **Preview**    | Auto link per GitHub branch/PR on Vercel                  | `fp-schools-dev`                   |
| **Production** | `fp-schools.vercel.app` → later `schools.foodpharmer.com` | Supabase project `fp-schools-prod` |

### Expected monthly costs (pilot)

**Decision (5 Dec 2026): run on the free plans of Vercel and Supabase for now.**

| Service  | Free tier covers                           | When you'd pay                                                                                                                                                                           |
| -------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel   | Hobby plan, free                           | Hobby is officially for non-commercial use, and cron jobs run at most once a day. Move to Pro (~$20/month) if usage or terms require it.                                                 |
| Supabase | 500 MB DB, 1 GB storage, 50k monthly users | Free projects **pause after 7 days of inactivity**. We prevent this with a **keep-alive cron** (below). There are no automatic daily backups on free, so admins do a monthly CSV export. |
| Brevo    | 300 emails/day                             | Paid plans if daily volume grows                                                                                                                                                         |

### Supabase keep-alive

- A Vercel Cron job (`vercel.json`) calls `GET /api/cron/keep-alive` **once a day** (the Hobby limit, and well within the 7-day pause window).
- The route checks the `Authorization: Bearer $CRON_SECRET` header that Vercel sends, then runs a tiny real query (`select id from keep_alive limit 1`) against Supabase, so the project registers database activity.
- The route returns `200` / `500`, so a failure shows up in Vercel's logs. Crons run only on the **production** deployment.
  | Mux | Small free allowance | Usage-based. **Parent views are the main cost.** Example: 10,000 parent views × 30 min ≈ 300,000 minutes streamed. At Mux's per-minute delivery rate that can be a few hundred dollars, so check current pricing on mux.com. Capping parent playback at 720p and using a shorter parent edit cut this a lot. |
  | Google Calendar API | Free | — |
  | GitHub | Free private repos | — |

Rough production total at launch: **~$45–70/month plus Mux usage.**

## 12. Security & privacy checklist

- RLS enabled on **every** table; policies tested with a non-admin account.
- Supabase **secret key** (formerly "service role key") used only in server code, never sent to the browser.
- Mux signing key, Google client secret, encryption key and Brevo key kept in Vercel environment variables only.
- Admin routes double-checked on the server (not just hidden in the menu).
- Rate limiting on sign-up, OTP resend, training requests and the class-token endpoint.
- Student names never uploaded; only counts logged.
- Privacy policy & terms pages; consent timestamp stored; "delete my account" request via the contact email (P1: self-serve).
- Database backups: Supabase Pro daily backups; plus a monthly CSV export by admin.
- Dependencies kept updated (GitHub Dependabot).

## 13. Project structure

```
fp-schools/
├─ docs/                     ← PRD, TRD, DESIGN (this folder)
├─ public/                   ← logo, images, certificate template, fonts
├─ src/
│  ├─ app/
│  │  ├─ (public)/           ← landing, recipes, /p/[slug], privacy, terms
│  │  ├─ (auth)/             ← login, signup, verify, forgot/reset password
│  │  ├─ school/             ← dashboard, register, join, training, classes,
│  │  │                         classroom, qr, certificates, profile
│  │  ├─ parent/             ← parent dashboard
│  │  ├─ admin/              ← overview, schools, training, classes, users,
│  │  │                         recipes, team, settings
│  │  └─ api/                ← video token, google oauth callback, cron
│  ├─ components/            ← ui (shadcn), brand, forms
│  ├─ lib/                   ← supabase clients, mux, google, email, dates, pdf
│  └─ emails/                ← React email templates
├─ supabase/
│  ├─ migrations/            ← SQL schema + RLS policies
│  └─ seed.sql               ← sample data for local dev
├─ .env.example              ← list of required settings (no secrets)
└─ README.md
```

### Environment variables

```
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
BREVO_API_KEY
EMAIL_FROM
MUX_TOKEN_ID
MUX_TOKEN_SECRET
MUX_SIGNING_KEY_ID
MUX_SIGNING_PRIVATE_KEY
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI
ENCRYPTION_KEY
CRON_SECRET
```

## 14. Testing approach

- **Type checking + linting** on every push (GitHub Actions).
- **Unit tests** (Vitest) for the logic that must be right: the IST class-day gate, slot validation, CSV/Excel parsing, join-code generation.
- **End-to-end tests** (Playwright) for the core journey: sign up → verify → register school → request training → admin confirm → schedule class → classroom (with a faked "today") → certificates.
- **Manual QA checklist** before launch: phones (Android Chrome, iPhone Safari), classroom projector, slow 3G throttle, printed QR scan test.

## 15. Build & deployment roadmap

Each phase ends with something you can see on a live link. We'll do them together, one step at a time.

| Phase                               | What we do                                                                                                                                                                                                       | You'll need                                |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| **0. Your Mac setup**               | Install Apple Command Line Tools (gives `git`), Homebrew, Node.js LTS, GitHub CLI; set your git name/email; install a code editor (VS Code or Cursor). _Checked on 5 Dec 2026: none of these are installed yet._ | Mac admin password                         |
| **1. Project start**                | Create the Next.js project, first commit, create a **private GitHub repo**, push, import into **Vercel**, first live deploy (`*.vercel.app`)                                                                     | GitHub + Vercel logins                     |
| **2. Database & email**             | Create Supabase dev + prod projects (Mumbai), run the first migration, configure auth (OTP template, password rules), set up Brevo + domain DNS, add env vars to Vercel                                          | Supabase + Brevo accounts, DNS access (Q6) |
| **3. Design system & landing page** | Brand tokens, fonts, components from DESIGN.md; build the full landing page                                                                                                                                      | Logo, photos (Q7), contact (Q9)            |
| **4. Accounts**                     | Sign up, OTP verify, login, forgot password, profile, role-based routing                                                                                                                                         | —                                          |
| **5. Pilot registration**           | Register school, join with code, school dashboard + status tracker                                                                                                                                               | —                                          |
| **6. Training + Meet**              | Google Cloud project + OAuth app, "Connect Google" in admin, request → confirm → Meet link, emails                                                                                                               | Google account (Q1), trainers (Q10)        |
| **7. Class day + video**            | Mux account, upload video, signed playback, class scheduling, classroom page                                                                                                                                     | Mux account, video file (Q3)               |
| **8. Parent QR**                    | `/p/[slug]` page, QR/poster/homework slip downloads, scan counts                                                                                                                                                 | Parent note, family mission (Q5)           |
| **9. Recipes**                      | Public pages + admin CRUD + image upload                                                                                                                                                                         | Recipe content (Q4)                        |
| **10. Certificates**                | Upload, preview, PDF generation on the real template                                                                                                                                                             | Template PDF (Q2)                          |
| **11. Admin panel**                 | Overview stats, users + CSV export, team invites, settings                                                                                                                                                       | —                                          |
| **12. QA & launch**                 | Tests, privacy/terms, prod database, upgrade plans, monitoring, launch checklist                                                                                                                                 | Policy text (Q8)                           |
| **13. Custom domain** (later)       | Add `schools.foodpharmer.com` in Vercel + a DNS record; update Supabase/Google redirect URLs                                                                                                                     | DNS access                                 |

### Git workflow (kept simple)

- `main` = what's live. For each phase, work on a branch (e.g. `phase-4-auth`), push it, check the **Vercel preview link**, then merge into `main`, which deploys to production automatically.
- Commit small and often, with clear messages ("Add sign-up form with OTP verification").
