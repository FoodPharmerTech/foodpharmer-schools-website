-- Teacher training booking (PRD 5.4).
--
-- A school offers 1 to 3 one-hour times; Food Pharmer's team confirms one,
-- or suggests another time that the school accepts. Until the Google account
-- is connected, the team pastes the Meet link by hand.
--
-- status:
--   requested      the school offered times; waiting for the team
--   team_proposed  the team suggested a different time; waiting for the school
--   confirmed      a time is fixed (confirmed_start)
--   completed      the training happened
--   cancelled      called off; the school can ask again
create table public.training_requests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  requested_by uuid references public.profiles (id) on delete set null,
  -- Start times the school offered (each session is 60 minutes).
  proposed_slots timestamptz[] not null default '{}',
  -- How many teachers will join, if the school said.
  teachers int check (teachers is null or teachers between 1 and 500),
  notes text,
  status text not null default 'requested'
    check (status in ('requested', 'team_proposed', 'confirmed', 'completed', 'cancelled')),
  -- The team's suggested time while status = team_proposed.
  team_proposed_start timestamptz,
  -- Shown to the school, e.g. "Could you do a morning instead?"
  team_message text,
  confirmed_start timestamptz,
  meet_link text,
  handled_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One open request per school at a time.
create unique index training_requests_one_open
  on public.training_requests (school_id)
  where status in ('requested', 'team_proposed', 'confirmed');
create index training_requests_status_idx
  on public.training_requests (status, confirmed_start);
create trigger training_requests_touch before update on public.training_requests
  for each row execute function public.touch_updated_at();

-- Server code only (secret key), like school_private.
alter table public.training_requests enable row level security;
grant all on public.training_requests to service_role;
