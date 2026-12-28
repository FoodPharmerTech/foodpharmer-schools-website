-- Schools choose which classes each class day is for (PRD D36): Classes 1
-- to 4 watch the juniors video, 5 to 12 the seniors video. Days made before
-- this have no classes; on those the school can play either video.
alter table public.class_days
  add column classes smallint[] not null default '{}'
    check (classes <@ array[1,2,3,4,5,6,7,8,9,10,11,12]::smallint[]);

-- Which of the two videos was played.
alter table public.video_plays
  add column level text check (level in ('junior', 'senior'));

-- book_training (0006) with the classes of each day, written "5,6,7". The
-- older function stays until no running site uses it.
create function public.book_training(
  p_school uuid,
  p_by uuid,
  p_slots timestamptz[],
  p_teachers int,
  p_notes text,
  p_dates date[],
  p_labels text[],
  p_classes text[]
) returns text
language plpgsql
set search_path = public
as $$
declare
  v_open record;
begin
  select id, status into v_open
    from training_requests
   where school_id = p_school
     and status in ('requested', 'team_proposed', 'confirmed')
   for update;

  if found and v_open.status = 'confirmed' then
    return 'confirmed';
  end if;

  if found then
    update training_requests
       set proposed_slots = p_slots, teachers = p_teachers, notes = p_notes,
           status = 'requested', requested_by = p_by
     where id = v_open.id;
  else
    insert into training_requests (school_id, requested_by, proposed_slots, teachers, notes, status)
    values (p_school, p_by, p_slots, p_teachers, p_notes, 'requested');
  end if;

  -- While the booking is waiting, the school's own class days are replaced
  -- by the ones in this booking. Days the team added stay.
  delete from class_days
   where school_id = p_school and status = 'scheduled' and source = 'school';

  insert into class_days (school_id, class_date, first_date, label, classes, source, created_by, updated_by)
  select p_school, d, d, nullif(btrim(l), ''),
         coalesce(string_to_array(nullif(c, ''), ',')::smallint[], '{}'),
         'school', p_by, p_by
    from unnest(p_dates, p_labels, p_classes) as t(d, l, c)
  on conflict (school_id, class_date) where status = 'scheduled' do nothing;

  return 'ok';
end;
$$;

revoke all on function public.book_training(uuid, uuid, timestamptz[], int, text, date[], text[], text[]) from public, anon, authenticated;
grant execute on function public.book_training(uuid, uuid, timestamptz[], int, text, date[], text[], text[]) to service_role;
