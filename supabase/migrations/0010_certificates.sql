-- Student certificates (PRD 5.8). Made in the teacher's browser: student
-- names and the school logo never reach the server. Here we only keep how
-- many were made, for which class day, by whom and when.

-- How many students attended, from the school; the team can correct it.
alter table public.class_days
  add column students_attended int
    check (students_attended between 1 and 2000);

-- The team can stop a school from making certificates.
alter table public.schools
  add column certificates_blocked boolean not null default false;

create table public.certificate_batches (
  id uuid primary key default gen_random_uuid(),
  class_day_id uuid not null references public.class_days (id) on delete cascade,
  school_id uuid not null references public.schools (id) on delete cascade,
  made_by uuid references public.profiles (id) on delete set null,
  student_count int not null check (student_count between 1 and 2000),
  created_at timestamptz not null default now()
);
create index certificate_batches_class_day_idx
  on public.certificate_batches (class_day_id);
create index certificate_batches_school_idx
  on public.certificate_batches (school_id);
create index certificate_batches_made_by_idx
  on public.certificate_batches (made_by);
create index certificate_batches_created_idx
  on public.certificate_batches (created_at desc);

-- Server code only (secret key), like class_days.
alter table public.certificate_batches enable row level security;
grant all on public.certificate_batches to service_role;

-- Checks the rules and records one list of certificates, all in one step so
-- two people pressing the button together can't pass the limit. Rules: the
-- class day was held, the school isn't blocked, no more names than students
-- who attended, and at most twice that in total (room to fix spellings and
-- make them again). The school sets the number who attended until the first
-- certificates are made; after that only the team can change it.
-- Returns 'ok' or the reason it refused.
create function public.record_certificates(
  p_day uuid, p_school uuid, p_user uuid, p_count int, p_attended int
) returns text
language plpgsql
set search_path = public
as $$
declare
  v class_days;
  v_made int;
  v_attended int;
begin
  select * into v from class_days
    where id = p_day and school_id = p_school
    for update;
  if v.id is null or v.status <> 'held' then return 'not-held'; end if;
  if (select certificates_blocked from schools where id = p_school) then
    return 'blocked';
  end if;

  select coalesce(sum(student_count), 0) into v_made
    from certificate_batches where class_day_id = p_day;
  v_attended := case
    when v_made = 0 or v.students_attended is null then p_attended
    else v.students_attended end;

  if v_attended is null or v_attended not between 1 and 2000 then
    return 'attended';
  end if;
  if p_count is null or p_count < 1 then return 'empty'; end if;
  if p_count > v_attended then return 'over-attended'; end if;
  if v_made + p_count > 2 * v_attended then return 'over-limit'; end if;

  update class_days set students_attended = v_attended
    where id = p_day and students_attended is distinct from v_attended;
  insert into certificate_batches (class_day_id, school_id, made_by, student_count)
    values (p_day, p_school, p_user, p_count);
  return 'ok';
end;
$$;

revoke all on function public.record_certificates(uuid, uuid, uuid, int, int)
  from public, anon, authenticated;
grant execute on function public.record_certificates(uuid, uuid, uuid, int, int)
  to service_role;
