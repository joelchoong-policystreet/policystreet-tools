-- Security fix (2026-12-14): close the "lets everyone through" and
-- "only checks someone is signed in" findings, and lock down functions.
--
-- 1. Access is limited to active PolicyStreet staff: a signed-in user whose
--    profile is status = 'active'. Deactivated users lose access at once.
-- 2. Nothing is readable without signing in (anon) any more.
-- 3. Audit logs can no longer be written by the app; only database triggers write them.
-- 4. Internal functions can't be called through the API; all have a fixed search_path.
--
-- Pair with Supabase dashboard settings: turn off "Allow new users to sign up"
-- (users are created by the admin-create-user function) and turn on leaked
-- password protection.

-- Helper used by every policy below
create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;
revoke execute on function public.is_active_staff() from public, anon;
grant execute on function public.is_active_staff() to authenticated;

-- Rewrite every policy that allows everyone (true) or anyone signed in
-- (auth.uid() IS NOT NULL) so it requires active staff, signed-in role only.
do $$
declare
  p record;
  open_rule constant text[] := array['true', '(auth.uid() IS NOT NULL)'];
  stmt text;
begin
  for p in
    select tablename, policyname, cmd, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (qual = any(open_rule) or with_check = any(open_rule))
      and not (tablename = 'audit_logs' and cmd = 'INSERT')
  loop
    stmt := format('alter policy %I on public.%I to authenticated', p.policyname, p.tablename);
    if p.qual is not null then
      stmt := stmt || ' using (public.is_active_staff())';
    end if;
    if p.with_check is not null then
      stmt := stmt || ' with check (public.is_active_staff())';
    end if;
    execute stmt;
  end loop;
end $$;

-- Audit logs: written only by SECURITY DEFINER triggers (owner bypasses RLS),
-- so app users must not be able to insert or forge entries.
drop policy if exists "Enable insert for authenticated users" on public.audit_logs;

-- Functions: trigger and internal functions are not part of the API
revoke execute on function public.log_database_changes() from public, anon, authenticated;
revoke execute on function public.log_ocr_insert_audit() from public, anon, authenticated;
revoke execute on function public.sync_billing_to_normalised() from public, anon, authenticated;
revoke execute on function public.sync_ocr_to_normalised() from public, anon, authenticated;
-- has_role is used inside policies, so signed-in users keep it; nobody else does
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;

-- Fixed search_path on every flagged function
alter function public.set_updated_at_consumer_data_daily() set search_path = public, pg_temp;
alter function public.set_updated_at_utm_vehicle_count() set search_path = public, pg_temp;
alter function public.set_updated_at_quotation_conversion_daily() set search_path = public, pg_temp;
alter function public.set_updated_at() set search_path = public, pg_temp;
alter function public.log_ocr_insert_audit() set search_path = public, pg_temp;
alter function public.log_database_changes() set search_path = public, pg_temp;
alter function public.parse_ocr_date_to_iso(text) set search_path = public, pg_temp;
alter function public.sync_billing_to_normalised() set search_path = public, pg_temp;
alter function public.fn_sync_billing_to_normalised() set search_path = public, pg_temp;
alter function public.fn_sync_ocr_to_normalised() set search_path = public, pg_temp;
alter function public.sync_ocr_to_normalised() set search_path = public, pg_temp;
alter function public.transform_insurer_billing() set search_path = public, pg_temp;
alter function public.norm_text(text) set search_path = public, pg_temp;
alter function public.norm_vehicle(text) set search_path = public, pg_temp;
alter function public.projects_match_imotorbike(text, text) set search_path = public, pg_temp;
