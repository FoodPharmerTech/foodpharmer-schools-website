-- Training sessions that were moved after being confirmed ("Postponed"),
-- and the Google account that creates Meet links and calendar invites.

alter table public.training_requests
  -- The first time both sides agreed on.
  add column first_confirmed_start timestamptz,
  -- How many times a confirmed session was moved. Above 0 = postponed.
  add column times_moved int not null default 0,
  -- Google Calendar event, so a change or cancel updates the invites.
  add column google_event_id text,
  -- Who the calendar invite went to.
  add column invited_emails text[] not null default '{}';

-- Sessions confirmed before this change count as first confirmed then.
update public.training_requests
  set first_confirmed_start = confirmed_start
  where confirmed_start is not null;

-- One row: the Google account Food Pharmer connected in Admin -> Settings.
-- The refresh token is encrypted (AES-256-GCM, key GOOGLE_TOKEN_KEY).
create table public.google_connection (
  id int primary key default 1 check (id = 1),
  email text not null,
  refresh_token_enc text not null,
  connected_by uuid references public.profiles (id) on delete set null,
  connected_at timestamptz not null default now()
);
alter table public.google_connection enable row level security;
grant all on public.google_connection to service_role;
