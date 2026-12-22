-- Everything the team's Overview page shows, in one request instead of
-- loading every school, training and class day (faster as schools grow).
-- Called only from the server (service role).
create function public.admin_overview(p_week_start timestamptz, p_today date)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'schools', (select count(*) from schools),
    'schools_this_week', (select count(*) from schools where created_at >= p_week_start),
    'staff', (select count(*) from profiles
               where account_type <> 'admin' and phone_verified_at is not null and is_active),
    'staff_this_week', (select count(*) from profiles
               where account_type <> 'admin' and phone_verified_at is not null
                 and created_at >= p_week_start),
    'no_school', (select count(*) from profiles
               where account_type <> 'admin' and phone_verified_at is not null
                 and school_id is null and is_active),
    'unconfirmed', (select count(*) from profiles
               where account_type <> 'admin' and phone_verified_at is null),
    'by_status', coalesce((select jsonb_object_agg(status, n)
               from (select status, count(*) as n from schools group by status) s), '{}'::jsonb),
    'training_waiting', (select count(*) from training_requests where status = 'requested'),
    'training_no_link', (select count(*) from training_requests
               where status = 'confirmed' and coalesce(meet_link, '') = ''),
    'class_today', (select count(*) from class_days
               where status = 'scheduled' and class_date = p_today),
    'class_to_check', (select count(*) from class_days
               where status = 'scheduled' and class_date < p_today),
    'recent', coalesce((select jsonb_agg(r) from (
               select id, name, area, city, pincode, status, created_at
                 from schools order by created_at desc limit 6) r), '[]'::jsonb)
  );
$$;

revoke all on function public.admin_overview(timestamptz, date) from public, anon, authenticated;
grant execute on function public.admin_overview(timestamptz, date) to service_role;
