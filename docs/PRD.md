# PRD: Food Pharmer · Health in Schools Portal (L1)

|                  |                                                                           |
| ---------------- | ------------------------------------------------------------------------- |
| **Product**      | Food Pharmer Health in Schools: web portal for the school pilot programme |
| **Version**      | L1 (first release)                                                        |
| **Status**       | Draft v0.1, for review                                                    |
| **Last updated** | 5 Dec 2026                                                                |
| **Related docs** | [TRD.md](TRD.md) (how it's built) · [DESIGN.md](DESIGN.md) (how it looks) |

---

## 1. Background

Food Pharmer, led by Revant Himatsingka ("The Label Man of India", the _Label Padhega India_ movement), runs a **free pilot programme for schools** that teaches every child to read a food label.

The programme, as described in the pilot deck:

- **The class (1 hour, 2 periods):** a 30-minute recorded video class by Revant, played in the classroom and facilitated by a school educator, followed by 30 minutes of activities run by that educator.
- **Topics:** reading a food label · the marketing game (spotting misleading marketing) · understanding ingredients (daily / sometimes / avoid foods) · creative activities.
- **Educator training:** a 1-hour **live online** session (Google Meet) for the educators each school selects.
- **Operating principles:** awareness, not selling · no charge to the school · Revant teaches, educators lead · live online training · simple, secure video access through Food Pharmer's portal.
- **What schools get:** "Label Aware" student certificates, a family mission and parent note, a shareable event video, early-adopter recognition, and a seat at the policy table.

Today all of this is coordinated by hand. **This portal is the "portal" the deck promises:** one place where schools sign up, register for the pilot, book training, run the class video on class day, reach parents, and issue certificates.

## 2. Goals for L1

1. A school can go from **first visit → registered → training booked → class run → certificates issued** without emailing back and forth.
2. The class video is **only playable in classrooms on the school's scheduled class day**, through the portal.
3. **Parents** can watch the video at any time by scanning a QR code on posters and homework.
4. The Food Pharmer team has **one admin dashboard** to see every school, confirm trainings and manage content.
5. All sign-up data (name, school, position, phone, email) is **stored** and exportable.

### Non-goals (not in L1)

- Hindi or other languages (the site is built so they can be added later)
- Levels 2–4 of the programme (Label Aware → Health Pro)
- Uploading event photos/videos for the shareable video (handled over WhatsApp/email in L1)
- Phone/SMS OTP, payments, quizzes or student accounts
- Offline video copies (the team handles "special requests" manually, as in the deck)
- Native mobile apps (the website is mobile-friendly)

## 3. Users and roles

| Role                   | Who                                                                   | How they get an account                              | What they can do                                                                                                                                              |
| ---------------------- | --------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **School staff**       | Principal, vice principal, teacher/educator, coordinator, admin staff | Self sign-up                                         | Register school for pilot, join their school, request training, schedule class, play the class video on class day, download QR posters, generate certificates |
| **Parent**             | Parents/guardians of students                                         | Self sign-up (optional; the QR video needs no login) | Watch the parent video, browse recipes                                                                                                                        |
| **Food Pharmer admin** | Backend/programme team                                                | **Invite-only**: an existing admin invites by email  | Everything: view all users and schools, confirm/reschedule trainings, manage class days, manage recipes, invite admins, connect Google account, export data   |
| **Visitor**            | Anyone                                                                | No account                                           | Read the landing page, browse recipes, watch the parent video via QR                                                                                          |

> The very first admin account is created by the developer during setup.

## 4. User journeys

### 4.1 School journey (the main flow)

```
Landing page → Sign up (school staff) → Verify email (6-digit code)
  → Dashboard: "Register your school" OR "Join your school with a code"
  → Pilot registration form → School created (gets a School Code + QR)
  → Request training: propose 1–3 date/time options
  → [Admin confirms one] → Google Meet link auto-created → shown on dashboard + emailed
  → Training happens on Meet
  → Schedule class day(s)
  → On class day: open "Classroom" → video plays (only that day)
  → Download parent QR poster / homework slip → share with parents
  → Upload Excel/CSV of student names → download one PDF of all certificates
```

### 4.2 Parent journey

```
Sees poster / homework slip → scans QR → parent video page (no login)
  → watches video → sees "family mission" + link to healthy tiffin recipes
  → (optional) signs up as a parent
```

### 4.3 Admin journey

```
Invite email → set password → Admin dashboard
  → sees new schools, pending training requests
  → confirms a slot (or proposes another) → Meet link created and sent
  → marks training complete → monitors class days, QR scans, certificates
  → adds/edits recipes → exports user & school data as CSV
```

## 5. Functional requirements

Priority: **P0** = must have for L1 launch · **P1** = should have in L1 · **P2** = nice to have / later.

### 5.1 Landing page (public) — P0

- Hero: "Food Pharmer · Health in Schools · Pilot Programme", one-line pitch, chips (_Free for schools · 1 hour · 2 periods · Student certificates_), primary CTA **"Register your school"**, secondary **"Log in"**.
- About Revant / The Label Man of India (highlights + stats: 7M followers, 100M monthly views, 500+ talks).
- Why this programme: _It reaches home · Educators love it · Kids are captivated and learn_.
- Details of the class: 30 + 30 minute split, 4 topics, 1-hour live educator training.
- Operating principles (the 5 from the deck).
- Benefits of signing up (the 5 from the deck).
- How it works: the steps from 4.1 as a simple 5-step visual.
- Recipes teaser → link to recipes page.
- FAQ, contact (email/WhatsApp), footer with privacy policy and terms.

### 5.2 Sign up, log in, accounts — P0

- **Sign-up fields:** full name, email, phone (Indian mobile, +91), password, "I am a" (_School staff_ / _Parent_), school name, position (_Principal, Vice Principal, Teacher, Coordinator, Admin staff, Other_; for parents this shows as "Child's school").
- Consent checkbox: agree to Privacy Policy and Terms (needed under India's DPDP Act).
- **Email verification:** a 6-digit code is emailed; the account works only after the code is entered. Resend code is allowed after 60 s.
- **Log in:** email + password.
- **Forgot password:** emailed code/link → set a new password.
- **Profile page:** edit name, phone, position; email change needs re-verification.
- All sign-up data is stored and visible/exportable by admins.
- **Admin accounts** cannot be created from the public sign-up form, only by invite (5.10).

### 5.3 School registration for the pilot — P0

Shown to school staff who are not yet linked to a school.

- **Option A: Register your school** (usually the principal or coordinator). Fields:
  - School name, board (CBSE / ICSE / State / IB / Cambridge / Other), full address, city, state, PIN code
  - Principal name, email, phone
  - Grades taking part (multi-select), approximate number of students, number of sections
  - Educators to be trained (1–5): name, email, phone, position
  - Preferred class month (optional), anything else we should know (optional)
  - Checkbox: agree to the programme's operating principles
- On submit: a **School** record is created, with a unique **School Code** (e.g. `FP-7K2QX`) and a unique **parent QR link**. The person who registered becomes the school's lead contact.
- **Option B: Join your school.** Enter the School Code shared by a colleague; the account is linked to that school.
- A school can have many staff accounts. Admins can also link/unlink staff manually.
- Duplicate protection: warn if a school with a similar name in the same city already exists ("Ask your colleague for the School Code").

### 5.4 Teacher training scheduling (Request → team confirms) — P0

- School staff open **Training** and propose **1–3 preferred date/time options** (IST, 1-hour slots, at least 3 days ahead, 9 am–6 pm), plus optional notes.
- Status flow: `Requested → Confirmed → Completed` (or `Rescheduled` / `Cancelled`).
- Admin sees the request queue and either:
  - **Confirms** one of the proposed slots, or
  - **Proposes a different time** (school sees it and accepts, or proposes again).
- **On confirm, the system automatically:**
  1. creates a Google Calendar event with a **Google Meet link** on Food Pharmer's connected Google account,
  2. invites the school's lead contact, the listed educators and the assigned trainer,
  3. shows the Meet link, date and time on the school's dashboard (with "Add to calendar"),
  4. sends a confirmation email.
- Admin can reschedule (the Meet event updates) or cancel; the school is emailed both times.
- Admin marks training **Completed** after it happens. **P1:** reminder email 24 h before.

### 5.5 Class scheduling and classroom video — P0

- After training is **confirmed**, the school can schedule **class day(s)**: date (IST) plus optional grade/section label. Up to 5 class days per school in L1 (for schools with many sections).
- Class days can be changed until the day before. After that, only an admin can change them.
- **Classroom page:** on a scheduled class day, logged-in staff of that school see a big **Play class video** button (made for a projector/smart board: full-screen, high quality).
- **Access rule:** the class video plays **only from 00:00 to 23:59 IST on a scheduled class day**, only for logged-in staff linked to that school. On other days the page shows a countdown ("Your class is on 12 Jan, the video unlocks that morning") or "Class day has passed, contact us to schedule another".
- Video links are temporary and signed, so a copied link stops working within hours.
- Facilitator notes (PDF/download) for the 30-minute activity session shown next to the video. **P1**
- Admin can grant a one-off extra day (e.g. a projector failed on the day).
- Each play is logged (school, user, date) for reporting.

### 5.6 Parent QR code and parent video — P0

- Every school gets its **own QR code** that points to `…/p/<school-link>`. All QR codes open the same video; the per-school link lets us count scans per school.
- **The parent video is always available, with no login** (decision: always available).
- Parent page shows: the video, a short note to parents, the **family mission**, a link to tiffin recipes, and an optional "Create a parent account".
- School staff can download:
  - the QR code as PNG/SVG,
  - a ready-to-print **A4 poster** (PDF) with the QR, school name and Food Pharmer branding,
  - a **homework slip** (PDF, 4 per A4 page) with the QR.
- Scans are counted per school (no personal data stored).

> ⚠️ **Decision to confirm:** if the parent video is the **same full class video**, then anyone can watch the class through a QR link at any time, which weakens the "class-day only" rule. Options: (a) accept it, (b) use a shorter **parent edit** of the video, (c) open the parent video only after the school's class day. Current assumption: **(a)**, set up so we can switch to (b) or (c) without rebuilding.

### 5.7 Healthy school tiffin recipes — P0

- **Public page** (no login) listing recipes as cards: photo, name, prep time, tags.
- Filters: meal type (tiffin / snack / drink), diet (veg / egg / Jain / vegan), prep time (<15 / 15–30 / 30+ min), age group; search by name/ingredient.
- **Recipe page:** photo, why it's healthy (label-smart tip), ingredients with quantities, steps, prep/cook time, servings, a "swap this for that" tip, print-friendly view, share on WhatsApp.
- **Admin panel:** create / edit / unpublish recipes with photo upload. Draft vs published.
- Launch content: 10–20 recipes provided by the Food Pharmer team.

### 5.8 Certificate generator — P0

- For logged-in school staff linked to a school.
- **Upload** an Excel (`.xlsx`) or CSV file. Required column: **Student Name**. Optional: **Class/Section**. A downloadable sample file is provided.
- **Preview:** show the parsed list with row count, flag empty or duplicate rows, allow quick edits or removals before generating.
- **Generate:** one combined **PDF** with one certificate per page (A4 landscape), with student name, school name, date and certificate ID (optional), on the Food Pharmer "Label Aware" template.
- **Template:** Food Pharmer will supply the example certificate PDF (pending). Until then a brand-styled placeholder is used.
- Limit: up to 2,000 names per file.
- **Privacy:** student names are processed in the browser and **not stored on our servers**. We only log _that_ a batch was generated (school, count, date).
- P2: single certificate download, regenerate past batches.

### 5.9 Dashboards — P0

- **School dashboard:** status tracker (Registered → Training requested → Training confirmed → Trained → Class scheduled → Class done), next action card, Meet link, class days, quick links (Classroom, QR, Certificates, Recipes), School Code to share with colleagues, list of colleagues.
- **Parent dashboard:** parent video, family mission, recipes.

### 5.10 Admin panel — P0

- **Overview:** totals (users by role, schools by status, pending training requests, upcoming trainings and class days, QR scans, certificates issued).
- **Schools:** searchable list with status filter. School detail shows registration info, staff, training, class days, plays, scans and certificates, plus notes.
- **Training requests:** queue with confirm / propose new time / reschedule / cancel / mark complete; trainer assignment.
- **Class days:** calendar/list view, with the option to add an extra day.
- **Users:** list of all sign-ups with filters, **export to CSV**, deactivate user, link user to school.
- **Recipes:** CRUD (5.7).
- **Team:** invite admin by email, remove admin.
- **Settings:** connect/disconnect the Google account used for Meet links; set the class video and parent video (Mux IDs); edit the parent note and family mission text.

### 5.11 Emails — P0

Verification code · password reset · admin invite · training request received (to school + admins) · training confirmed with Meet link · training rescheduled/cancelled · class day scheduled. **P1:** training reminder (24 h before), class day reminder (1 day before).

## 6. Non-functional requirements

| Area              | Requirement                                                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Devices**       | Mobile-first (most teachers and parents use phones). Classroom page tested on laptop + projector and smart boards. Works on Chrome, Safari, Edge; Android 9+ and iOS 15+.                                          |
| **Speed**         | Landing page loads in under 2.5 s on 4G. Video uses adaptive streaming, so it adjusts to weak school internet.                                                                                                     |
| **Time zone**     | Everything shown and enforced in **IST (Asia/Kolkata)**.                                                                                                                                                           |
| **Privacy**       | Follows India's DPDP Act 2023: clear consent at sign-up, privacy policy, data stored in India region (Mumbai) where possible, minimal child data (student names never stored), users can ask for account deletion. |
| **Security**      | Passwords handled by the auth provider (never stored by us in plain text), role-based access, signed video URLs, admin invite-only, HTTPS everywhere.                                                              |
| **Accessibility** | Readable contrast, keyboard navigable, alt text on images, captions on videos (if provided).                                                                                                                       |
| **Availability**  | Hosted on managed cloud services; no servers to maintain.                                                                                                                                                          |
| **Scale (pilot)** | Designed for about 500 schools, 5,000 staff accounts and 100,000 parent video views without changes.                                                                                                               |

## 7. Success metrics (pilot)

- Number of schools registered → training confirmed → trained → class held (funnel)
- Time from registration to class day
- Class video plays on class days (per school)
- Parent QR scans and parent video views (per school)
- Certificates generated (students reached)
- Recipe page views

## 8. Decisions log

| #   | Decision            | Choice                                                                                   |
| --- | ------------------- | ---------------------------------------------------------------------------------------- |
| D1  | Brand look          | Match the pilot deck (black, mustard yellow, cream, bold condensed headlines)            |
| D2  | Login               | Email + password, with email verification by 6-digit code                                |
| D3  | Training scheduling | School requests time options → team confirms → Meet link auto-created                    |
| D4  | Video host          | Mux                                                                                      |
| D5  | Parent QR access    | Always available, no login                                                               |
| D6  | Certificates        | Excel/CSV upload → one combined PDF; template PDF from Food Pharmer (pending)            |
| D7  | Domain              | Free `*.vercel.app` for now; Food Pharmer subdomain later                                |
| D8  | Admin accounts      | Invite-only                                                                              |
| D9  | Recipes             | Added and edited by the team in the admin panel                                          |
| D10 | Language            | English only in L1                                                                       |
| D11 | Hosting plans       | Vercel Hobby + Supabase Free for now; a daily keep-alive job stops Supabase from pausing |
| D12 | Email provider      | Brevo (free: 300 emails/day) for OTP codes and notifications                             |

## 9. Open questions / inputs needed from Food Pharmer

| #   | Item                                                                                                                                                                               | Needed by     |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Q1  | Is Food Pharmer's Google account **Google Workspace** (e.g. name@foodpharmer.com) or a regular **Gmail**? (Both work; see TRD §6.) Which account should own the training calendar? | Phase 6       |
| Q2  | **Certificate template PDF** and signatures to use                                                                                                                                 | Phase 10      |
| Q3  | **Class video** file and **parent video** file (same or a shorter edit? see 5.6)                                                                                                   | Phase 7       |
| Q4  | **Recipe content**: 10–20 recipes with photos                                                                                                                                      | Phase 9       |
| Q5  | Parent note + family mission text; facilitator activity notes (PDF)                                                                                                                | Phase 8       |
| Q6  | Access to **foodpharmer.com DNS** (needed to send emails from a Food Pharmer address, and later for the subdomain)                                                                 | Phase 2       |
| Q7  | Logo files (SVG/PNG), official fonts if any, photos of Revant and classrooms we're allowed to use                                                                                  | Phase 3       |
| Q8  | Privacy policy and terms text (or approval of a drafted version)                                                                                                                   | Before launch |
| Q9  | Contact email / WhatsApp number to show on the site                                                                                                                                | Phase 3       |
| Q10 | Who are the trainers (names + emails) to invite to Meet events?                                                                                                                    | Phase 6       |
