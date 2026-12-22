-- Class days (PRD 5.5): the day(s) a school's class watches the video.
-- The school picks them after its Teacher's Training Session is booked
-- (up to 5); Food Pharmer's team can add, move, mark held or cancel any.
--
-- status:
--   scheduled  planned (or today)
--   held       the class happened (marked by the team for now; the class
--              video's play tracking will set this later)
--   cancelled  called off
create table public.class_days (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  class_date date not null,
  -- e.g. "Class 6 A and B"
  label text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'held', 'cancelled')),
  -- 'school' = chosen by the school, 'team' = added by Food Pharmer's team
  source text not null default 'school' check (source in ('school', 'team')),
  -- The first date chosen, and how many times the day was moved.
  first_date date,
  times_moved int not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One planned class day per school per date (put several sections in the
-- label instead).
create unique index class_days_one_per_date
  on public.class_days (school_id, class_date)
  where status = 'scheduled';
create index class_days_date_idx on public.class_days (class_date, status);
create trigger class_days_touch before update on public.class_days
  for each row execute function public.touch_updated_at();

alter table public.class_days enable row level security;
grant all on public.class_days to service_role;
