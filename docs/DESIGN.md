# DESIGN.md: Food Pharmer · Health in Schools Portal (L1)

|                              |                                               |
| ---------------------------- | --------------------------------------------- |
| **Status**                   | Draft v0.1                                    |
| **Last updated**             | 5 Dec 2026                                    |
| **Source of truth for look** | _Food Pharmer – Health in Schools_ pilot deck |
| **Related docs**             | [PRD.md](PRD.md) · [TRD.md](TRD.md)           |

The website should feel like the pilot deck came to life: **bold, confident, a little playful**, black and mustard-yellow headlines on warm cream, real classroom photos, and "sticky-note" details such as nutrition labels and polaroids that nod to _Label Padhega India_.

---

## 1. Brand principles

1. **Loud headline, calm body.** Big, condensed, uppercase headlines grab attention; everything else is quiet and easy to read.
2. **Real, not stock.** Real classroom photos, real Revant, real food labels. No generic stock smiles.
3. **Teach, don't sell.** Never show brand logos or products promotionally (operating principle #1). Packets appear only as label examples.
4. **Teacher-proof.** Every screen has one obvious next action. Large tap targets. Nothing hidden.
5. **Made for India.** IST times, ₹, +91 phones, Indian school boards and grades, Indian food in recipes.

## 2. Colour

Sampled from the deck.

| Token             | Hex       | Use                                                                                 |
| ----------------- | --------- | ----------------------------------------------------------------------------------- |
| `--fp-black`      | `#0B0B0B` | Dark hero sections, primary text, dark buttons                                      |
| `--fp-yellow`     | `#F3CC56` | Brand accent: headline second line, primary buttons, highlights, card underlines    |
| `--fp-yellow-600` | `#D9A922` | Hover/pressed state of yellow buttons                                               |
| `--fp-yellow-ink` | `#8A6400` | Yellow-family **text** on light backgrounds (links, small labels). Passes contrast. |
| `--fp-cream`      | `#F8F7F4` | Default page background                                                             |
| `--fp-white`      | `#FFFFFF` | Cards, inputs                                                                       |
| `--fp-ink-700`    | `#3A3A38` | Body text on cream                                                                  |
| `--fp-ink-500`    | `#6B6A66` | Secondary text, captions                                                            |
| `--fp-line`       | `#E4E1D9` | Borders, dividers                                                                   |
| `--fp-grey-800`   | `#1C1C1C` | Raised surfaces inside dark sections (chips, cards on black)                        |
| `--fp-red`        | `#D6453D` | Errors; "avoid" foods; the hand-drawn circle around "Sugar"                         |
| `--fp-green`      | `#2F9E5B` | Success; "daily" foods                                                              |
| `--fp-amber`      | `#E8902A` | Warnings; "sometimes" foods                                                         |

**Rules**

- Yellow on black ✅ and black on yellow ✅ are the signature pairings.
- **Yellow text on cream/white only for very large display headlines (≥ 48 px)**, always paired with a black line, as in the deck ("THE LABEL MAN / OF INDIA"). For anything smaller use `--fp-yellow-ink`.
- At most one yellow primary button per screen.
- Status colours (red/amber/green) are always paired with an icon or label, never colour alone.
- **Dark mode:** not in L1. Dark _sections_ (hero, footer, classroom page) are part of the design.

## 3. Typography

The deck uses a heavy condensed display face, a clean grotesque body face and a brush-script accent. The closest free Google Fonts:

| Role              | Font                                     | Fallback              | Use                                                                                                                        |
| ----------------- | ---------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Display**       | **Anton** (400)                          | Impact, sans-serif    | Uppercase headlines ("FOOD PHARMER", "DETAILS OF THE CLASS"), big numbers ("30 min", "7M")                                 |
| **Body / UI**     | **Instrument Sans** (400, 500, 600, 700) | system-ui, sans-serif | Everything else: paragraphs, forms, buttons, tables                                                                        |
| **Accent script** | **Caveat Brush**                         | cursive               | Sparingly: "Pilot Programme" under the hero title, polaroid captions ("Label Detectives!"), one accent per section at most |

> If Food Pharmer has official font files, we swap them in. Only these three tokens change.

### Type scale (mobile → desktop)

| Token        | Font                | Size                                         | Line height | Notes                                                               |
| ------------ | ------------------- | -------------------------------------------- | ----------- | ------------------------------------------------------------------- |
| `display-xl` | Anton               | 48 → 96 px                                   | 0.95        | Hero title, uppercase                                               |
| `display-lg` | Anton               | 40 → 72 px                                   | 0.95        | Section titles, uppercase                                           |
| `display-md` | Anton               | 28 → 40 px                                   | 1.0         | Big stats, card numbers ("01")                                      |
| `h3`         | Instrument Sans 700 | 20 → 24 px                                   | 1.25        | Card titles                                                         |
| `body-lg`    | Instrument Sans 400 | 18 → 20 px                                   | 1.55        | Intro paragraphs                                                    |
| `body`       | Instrument Sans 400 | 16 px                                        | 1.55        | Default (never smaller on mobile)                                   |
| `small`      | Instrument Sans 500 | 14 px                                        | 1.45        | Captions, helper text                                               |
| `eyebrow`    | Instrument Sans 600 | 13 → 14 px, letter-spacing 0.12em, uppercase | 1.2         | "— AN INTRODUCTION FOR SCHOOLS", with a short yellow dash before it |
| `script`     | Caveat Brush        | 28 → 56 px                                   | 1.0         | Accent words                                                        |

**Headline pattern** (signature): two lines, line 1 in black (or white on dark), line 2 in yellow.

```
FOOD PHARMER          ← white / black
HEALTH IN SCHOOLS     ← yellow
  Pilot Programme     ← script, white/black, slightly rotated (-4°)
```

## 4. Layout, spacing, shape

- **Grid:** 12 columns, max content width **1200 px**, gutters 24 px; mobile padding 16–20 px.
- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Sections: 64 px tall on mobile, 96–128 px on desktop.
- **Radius:** 12 px cards, 999 px pills/chips/buttons, 16 px images, 8 px inputs.
- **Borders:** 1 px `--fp-line` on cards. **Signature card:** white card with a **4 px yellow bottom border** (deck page 4).
- **Shadows:** almost none. Only polaroid photos and sticky labels get a soft shadow (`0 8px 24px rgba(0,0,0,.18)`).
- **Background texture:** a subtle dot grid on dark sections (as on the deck cover), at 6% opacity.
- **Breakpoints:** `sm 640` · `md 768` · `lg 1024` · `xl 1280`.

## 5. Components

| Component                  | Spec                                                                                                                                                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Button: primary**        | Yellow fill, black text, pill, 48 px tall (44 min), Instrument Sans 600 16 px. Hover → `--fp-yellow-600`.                                                                                                                                               |
| **Button: dark**           | Black fill, white text, pill. On dark sections it inverts: white fill, black text.                                                                                                                                                                      |
| **Button: outline / chip** | Transparent, 1 px border (`--fp-line` on light, `#3A3A3A` on dark), pill. Used for the "1 hour · 2 periods" style info chips.                                                                                                                           |
| **Eyebrow**                | 24 × 4 px yellow dash + uppercase spaced label.                                                                                                                                                                                                         |
| **Feature card**           | White, 12 px radius, 1 px border, 4 px yellow bottom border, big Anton yellow number ("01") top-left, title `h3`, description `small`.                                                                                                                  |
| **Split stat block**       | Two halves, black / yellow, each with an Anton number ("30 min") + label.                                                                                                                                                                               |
| **Stat row**               | Anton numbers with thin vertical dividers ("7M · 100M · 500+").                                                                                                                                                                                         |
| **Polaroid**               | White frame (12 px sides, 48 px bottom), photo, Caveat Brush caption, rotated ±4°, soft shadow.                                                                                                                                                         |
| **Nutrition-label card**   | Black-bordered box styled like a "Nutrition Facts" panel, one row highlighted yellow, a red hand-drawn circle around a word. Decorative hero element; also the style for recipe "health tip" boxes.                                                     |
| **Round badge**            | Black circle, yellow ring, Anton "LABEL PADHEGA INDIA" stack.                                                                                                                                                                                           |
| **Status tracker**         | Horizontal stepper (vertical on mobile): Registered → Training requested → Confirmed → Trained → Class scheduled → Class done. Done = black dot + check; current = yellow dot with pulse; future = grey outline.                                        |
| **Next-action card**       | Black card on the dashboard with a yellow eyebrow ("NEXT STEP"), one sentence and one primary button.                                                                                                                                                   |
| **Form fields**            | 48 px tall, white, 1 px border, 8 px radius, label above (500), helper text below; focus = 2 px black ring + yellow outer glow; error = red border + message. Phone field with fixed "+91" prefix. OTP = 6 separate boxes, auto-advance, paste support. |
| **Slot picker**            | Date picker + time dropdown (09:00–18:00, hourly), "Add another option" up to 3; each option shown as a removable chip.                                                                                                                                 |
| **Table (admin)**          | Dense, striped on hover, sticky header, status as coloured pill with text.                                                                                                                                                                              |
| **Toast**                  | Bottom-centre on mobile, top-right on desktop; black with white text.                                                                                                                                                                                   |
| **Empty state**            | Small illustration or label icon, one line, one button.                                                                                                                                                                                                 |
| **Video player**           | Mux Player themed with `--fp-yellow` as the accent colour; 16:9; rounded 16 px; on the classroom page it's full-bleed on black.                                                                                                                         |

**Icons:** Lucide (line icons, 1.75 stroke), black or `--fp-ink-500`.

## 6. Imagery & illustration

- Photos: real classroom sessions, kids holding packets and reading labels, Revant teaching. Warm and bright. Faces of children only where the school has given consent.
- Treatments: polaroids for candid moments; a yellow quarter-circle shape behind Revant's cut-out (deck cover); 16 px rounded photos with a 3 px yellow frame for feature images (deck page 4).
- Recipes: overhead, natural-light photos of the actual tiffin in a steel/lunch box. Consistent 4:3 crop.
- No brand logos visible on packets except as label teaching examples.

## 7. Voice & tone

- **Simple English** (many teachers and parents read English as a second language). Short sentences. Grade-6 reading level.
- Warm and energetic, never preachy. _"Let's make every child a Label Detective!"_, not _"Children must avoid unhealthy food."_
- Talk to the reader: "your school", "your educators", "your child".
- Buttons say exactly what happens: **"Request training slot"**, **"Play class video"**, **"Download certificates (PDF)"**.
- Errors explain the fix: _"That code has expired. We've sent a new one to priya@school.edu."_
- Use the programme's words: Label Aware, Label Detectives, Sugar Board, family mission, Label Padhega India.

## 8. Page-by-page layouts

### 8.1 Landing page (`/`)

1. **Top nav** (sticky; cream on scroll, transparent over the dark hero): logo left · _About · How it works · Recipes · FAQ_ · **Log in** (outline) · **Register your school** (yellow).
2. **Hero (black, dot grid):** left column has the eyebrow "AN INTRODUCTION FOR SCHOOLS", the 2-line Anton title + script "Pilot Programme", a one-line pitch with **Revant Himatsingka** in bold, 3 chips (_Free for schools_ in yellow, others outline) and the CTA. Right column: Revant cut-out over a yellow quarter-circle, two polaroids ("Label Detectives!", "Sugar Board"), a nutrition-label card, and the round "Label Padhega India" badge. On mobile the collage stacks below the text, simplified to Revant + one polaroid + the label card.
3. **The Label Man of India (cream):** photo left (rounded, yellow name tag), "THE LABEL MAN / OF INDIA" headline, 4 yellow-dot bullets, stat row 7M · 100M · 500+.
4. **Why this programme:** 3 cards: _It reaches home · Educators love it · Kids are captivated and learn_.
5. **Details of the class:** headline "DETAILS OF / THE CLASS", the 30/30 split stat block, the training note with a yellow slash mark, and the 4 numbered feature cards (2 × 2) beside a classroom photo.
6. **How it works:** 5 numbered steps in a horizontal timeline (vertical on mobile): _Sign up → Register → Train on Google Meet → Run the class → Certificates & parents_.
7. **Operating principles (black section):** 5 principles as numbered rows with Anton numbers in yellow.
8. **Benefits of signing up:** 5 benefits, alternating photo/text or a card grid.
9. **Recipes teaser:** 3 recipe cards + "See all tiffin recipes".
10. **FAQ:** accordion (Is it really free? What do we need? How long is the class? Which grades? What about the videos?).
11. **Final CTA band (yellow):** "BRING LABEL PADHEGA INDIA TO YOUR SCHOOL" + black button.
12. **Footer (black):** logo, short line, contact, links (Privacy, Terms), socials.

### 8.2 Auth pages (`/signup`, `/login`, `/verify`, `/forgot-password`)

Split layout on desktop: left black panel with headline + polaroid, right cream panel with the form. Mobile: form only, with a slim black header.
Sign-up: "I am a" segmented toggle (**School staff** / **Parent**) at the top; fields change accordingly. Then the OTP screen: "Check your email" + 6 boxes + resend timer.

### 8.3 School dashboard (`/school`)

- Header: "Hi Priya 👋", school name, School Code chip with a copy button ("Share with colleagues").
- **Status tracker** (full width).
- **Next-action card** (black): changes by status, e.g. "Book your teacher training", "Your training is on 14 Jan, 11:00 AM · Join Google Meet", "Schedule your class day", "Today is class day! ▶ Play class video", "Generate student certificates".
- Grid of tiles: Training · Class days · Classroom · Parent QR · Certificates · Recipes.
- Colleagues list (small).

### 8.4 Training (`/school/training`)

Status card at top (Requested / Confirmed with Meet link + "Add to calendar" / Completed). Below: the request form (slot picker, notes) or request history.

### 8.5 Classroom (`/school/classroom`): projector mode

- **Black full-screen page**, minimal chrome. Large player centred, school name + date in the eyebrow, a big **"▶ Play class video"** button, and a **"Full screen"** hint.
- Side drawer: "Activity guide for the next 30 minutes" (facilitator notes).
- Locked state: big Anton countdown "CLASS DAY IN 3 DAYS", with the date and a "Change class day" link.

### 8.6 Parent QR tools (`/school/qr`)

Preview of the A4 poster (cream, black/yellow headline "SCAN TO WATCH WHAT YOUR CHILD LEARNT TODAY", large QR, school name) + download buttons: Poster PDF · Homework slips PDF · QR PNG · QR SVG. Scan count for the school.

### 8.7 Parent video page (`/p/[slug]`)

Mobile-first. Slim black header with the logo, "From <School name>", video, "A note for parents" card, **Family mission** card (yellow, checklist style), "Healthy tiffin ideas" recipe carousel, and a soft "Create a parent account" link.

### 8.8 Certificates (`/school/certificates`)

3-step wizard: **1 Upload** (drop zone + "Download sample Excel") → **2 Check names** (table with row count, warnings, remove/edit) → **3 Download** (preview of the first certificate + "Download all (PDF)"). Privacy note under the drop zone: _"Names stay on your device. We don't store them."_

### 8.9 Recipes (`/recipes`, `/recipes/[slug]`)

- List: page title "HEALTHY TIFFIN / RECIPES", filter chips row (sticky on mobile), search, and a 1 / 2 / 3 column card grid. Card: 4:3 photo, title, prep-time pill, diet tag.
- Detail: hero photo, title, meta row (prep · cook · serves · diet), **Health tip** in the nutrition-label style, ingredients (checklist), steps (numbered, large), "Swap this for that" card, print and WhatsApp share buttons.

### 8.10 Admin (`/admin`)

Left sidebar (black) with nav: Overview · Schools · Training requests (badge count) · Class days · Users · Recipes · Team · Settings. Content area on cream: stat cards (Anton numbers), funnel bar, tables. Functional and dense; brand colours only as accents.

## 9. Responsive & accessibility

- Mobile-first; every page usable at 360 px wide.
- Tap targets ≥ 44 × 44 px; body text ≥ 16 px.
- Contrast: body text AA (4.5:1) minimum; yellow-on-cream only for ≥ 48 px display text (see §2).
- Visible focus rings; full keyboard navigation; form errors announced to screen readers.
- All images have alt text; decorative collage elements are `aria-hidden`.
- Videos: captions (`.vtt`) uploaded to Mux if Food Pharmer provides them.
- Respect `prefers-reduced-motion` (turn off the pulse, polaroid tilt animation and scroll reveals).

## 10. Motion

Light and purposeful: fade/slide-up on scroll for sections (200–300 ms, ease-out), a slight polaroid wobble on hover, a pulse on the current status step, and confetti once when certificates finish generating. Nothing auto-plays with sound.

## 11. Assets needed (from Food Pharmer)

- Logo: SVG (light + dark versions) and favicon
- Revant cut-out PNG (transparent), Revant teaching photo
- 6–10 classroom photos with consent (Label Detectives, Sugar Board, etc.)
- Certificate template PDF
- Recipe photos
- Official fonts (optional)

## 12. Implementation notes (for the developer)

- Define all tokens in `src/app/globals.css` as CSS variables and map them in the Tailwind theme (`--color-fp-yellow`, etc.), so a colour change happens in one place.
- Load fonts with `next/font/google` (`Anton`, `Instrument_Sans`, `Caveat_Brush`) and expose them as `--font-display`, `--font-sans`, `--font-script`.
- Build brand components in `src/components/brand/` (Eyebrow, DisplayHeading, FeatureCard, Polaroid, NutritionLabel, StatRow, StatusTracker, NextActionCard) and reuse them everywhere.
