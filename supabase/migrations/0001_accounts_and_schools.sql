-- Accounts and schools (Phase 2).
--
-- How data is split, so questions can change without changing the database:
--   * A few fixed columns hold what the site searches, matches or joins on
--     (school name, area, city, state, PIN code; a person's name, email,
--     mobile, role and school).
--   * Every other answer goes into a jsonb column keyed by the question's key
--     in src/content/school-questions.ts or src/content/signup-questions.ts.
--     Adding, removing or renaming a question there needs no migration.
--   * Contact details from the school form (principal, coordinator) go into
--     school_private, which only Food Pharmer's team can read.
--
-- The website reads and writes these tables only from server code, with the
-- secret key, after checking who is asking. Row Level Security is on for
-- every table, so the public (publishable) key can read almost nothing.

-- Daily keep-alive ping (src/app/api/cron/keep-alive). Not personal data.
create table public.keep_alive (id int primary key);
insert into public.keep_alive values (1);
alter table public.keep_alive enable row level security;
create policy "Anyone can read the keep-alive row"
  on public.keep_alive for select using (true);

-- Keeps updated_at current.
create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  area text not null default '',
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  -- Answers any staff member of the school may see (board, classes, ...).
  details jsonb not null default '{}'::jsonb,
  status text not null default 'registered',
  created_by uuid references auth.users (id) on delete set null,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index schools_state_idx on public.schools (state);
create index schools_pincode_idx on public.schools (pincode);
create trigger schools_touch before update on public.schools
  for each row execute function public.touch_updated_at();

-- Contact details typed into the school form. Food Pharmer's team only.
create table public.school_private (
  school_id uuid primary key references public.schools (id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger school_private_touch before update on public.school_private
  for each row execute function public.touch_updated_at();

-- One row per person, linked to their login (auth.users).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  -- 10-digit Indian mobile, e.g. 9876543210.
  phone text not null unique check (phone ~ '^[6-9][0-9]{9}$'),
  -- Their role at school: principal, teacher, ... (src/content/registration.ts)
  role text not null,
  account_type text not null default 'school_staff'
    check (account_type in ('school_staff', 'parent', 'admin')),
  school_name_input text,
  -- One school per account.
  school_id uuid references public.schools (id) on delete set null,
  joined_school_at timestamptz,
  registered_school boolean not null default false,
  -- Answers to any extra sign-up questions.
  details jsonb not null default '{}'::jsonb,
  -- Null until the WhatsApp code is confirmed. Unconfirmed accounts can't
  -- log in and are replaced if someone signs up again with the number.
  phone_verified_at timestamptz,
  consent_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_email_key on public.profiles (lower(email));
create index profiles_school_idx on public.profiles (school_id);
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- 6-digit codes sent on WhatsApp. Only a hash of the code is kept.
create table public.phone_codes (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  purpose text not null check (purpose in ('signup', 'login')),
  code_hash text not null,
  attempts int not null default 0,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index phone_codes_phone_idx on public.phone_codes (phone, created_at desc);

-- Row Level Security. Server code uses the secret key, which bypasses it.
-- These policies only cover a signed-in person reading their own rows.
alter table public.schools enable row level security;
alter table public.school_private enable row level security;
alter table public.profiles enable row level security;
alter table public.phone_codes enable row level security;

create policy "People can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "People can read their own school"
  on public.schools for select to authenticated
  using (id = (select school_id from public.profiles where id = (select auth.uid())));

-- school_private and phone_codes: no policies, so no one but the server.
