-- Emails that must go out only once (PRD 5.11): day-before reminders and
-- "documents ready". The daily job writes the row before it sends, and the
-- unique key stops a second run from sending the same email again. The row
-- is removed if the email provider refuses the email, so it can be retried.
create table public.email_log (
  -- What was sent, e.g. "class-day-reminder:<class day id>:2027-01-13".
  -- Moving the date makes a new key, so the new date gets its own reminder.
  key text primary key,
  kind text not null,
  school_id uuid references public.schools (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Server code only (secret key), like training_requests.
alter table public.email_log enable row level security;
grant all on public.email_log to service_role;
