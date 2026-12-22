-- Schools book the Teacher's Training Session and their class days together
-- (PRD D30). This function saves both in one transaction, so a booking is
-- never half-made. Called only from the server (service role).
--
-- Returns 'ok', or 'confirmed' when the school's training is already
-- confirmed (then nothing changes: class days are changed separately).
create function public.book_training(
  p_school uuid,
  p_by uuid,
  p_slots timestamptz[],
  p_teachers int,
  p_notes text,
  p_dates date[],
  p_labels text[]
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

  insert into class_days (school_id, class_date, first_date, label, source, created_by, updated_by)
  select p_school, d, d, nullif(btrim(l), ''), 'school', p_by, p_by
    from unnest(p_dates, p_labels) as t(d, l)
  on conflict (school_id, class_date) where status = 'scheduled' do nothing;

  return 'ok';
end;
$$;

revoke all on function public.book_training(uuid, uuid, timestamptz[], int, text, date[], text[]) from public, anon, authenticated;
grant execute on function public.book_training(uuid, uuid, timestamptz[], int, text, date[], text[]) to service_role;
