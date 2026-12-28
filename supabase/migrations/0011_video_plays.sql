-- Class video plays (PRD 5.5): one row each time staff play the class video
-- on their class day. A page reload carries on the same row until the video
-- is finished; playing it again for another section starts a new one.
create table public.video_plays (
  id uuid primary key default gen_random_uuid(),
  class_day_id uuid not null references public.class_days (id) on delete cascade,
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  -- Time actually played, not the furthest point reached.
  watched_seconds numeric(8, 1) not null default 0,
  duration_seconds int,
  -- Set once 80% of the video has been played.
  completed_at timestamptz
);
create index video_plays_class_day_idx on public.video_plays (class_day_id);
create index video_plays_school_idx on public.video_plays (school_id);
create index video_plays_user_idx on public.video_plays (user_id);

alter table public.video_plays enable row level security;
grant all on public.video_plays to service_role;

-- Adds time played since the last update. It never adds more than the time
-- that has really passed, or 10 minutes at once (an update can be late when
-- the internet drops). Finishing the video marks the class day held, and
-- the school "Class day done" once it has no planned days left.
create function public.record_video_watch(
  p_play uuid, p_seconds numeric, p_duration int
) returns void
language plpgsql
set search_path = public
as $$
declare
  v video_plays;
begin
  update video_plays set
    watched_seconds = watched_seconds + greatest(0, least(
      p_seconds, 600, extract(epoch from clock_timestamp() - last_seen_at))),
    last_seen_at = clock_timestamp(),
    duration_seconds = greatest(duration_seconds, p_duration)
  where id = p_play and started_at > now() - interval '24 hours'
  returning * into v;

  if v.id is null or v.completed_at is not null
     or coalesce(v.duration_seconds, 0) <= 0
     or v.watched_seconds < 0.8 * v.duration_seconds then
    return;
  end if;

  update video_plays set completed_at = now() where id = v.id;
  update class_days set status = 'held', updated_by = v.user_id
    where id = v.class_day_id and status = 'scheduled';
  if found and not exists (
    select 1 from class_days
    where school_id = v.school_id and status = 'scheduled'
  ) then
    update schools set status = 'class-done'
      where id = v.school_id
        and status in ('registered', 'contacted', 'confirmed', 'trained');
  end if;
end;
$$;

revoke all on function public.record_video_watch(uuid, numeric, int)
  from public, anon, authenticated;
grant execute on function public.record_video_watch(uuid, numeric, int)
  to service_role;
