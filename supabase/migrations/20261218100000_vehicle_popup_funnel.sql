-- Vehicle details popup funnel (/dashboard/vehicle-popup).
-- Written 2026-12-18. NOT yet applied to the remote project: apply it with the Supabase CLI or SQL editor.
--
-- Aggregated counts only: unique vehicles by plate, grouped by input path (A = no action yet, M = manual input,
-- G = car grant upload), furthest outcome and request day (MYT). Source: BigQuery d2c_analytics_bi via query.sql
-- in learnings/Projects/work/policystreet/reports/vehicle-popup-funnel. No plates or customer data are stored.
--
-- Filled daily by the "Vehicle popup funnel" scheduled task through replace_vehicle_popup_funnel(), which swaps
-- the whole snapshot in one transaction. (A vehicle that moves to a further stage leaves its old group, so a plain
-- upsert would leave stale rows behind.)

create table if not exists public.vehicle_popup_funnel_daily (
  path text not null check (path in ('A','M','G')),
  outcome text not null,
  day date not null,
  vehicles int not null check (vehicles >= 0),
  purchased int not null default 0 check (purchased >= 0),
  refreshed_at timestamptz not null,
  primary key (path, outcome, day)
);

alter table public.vehicle_popup_funnel_daily enable row level security;

drop policy if exists "vehicle_popup_funnel_daily_read_staff" on public.vehicle_popup_funnel_daily;
create policy "vehicle_popup_funnel_daily_read_staff" on public.vehicle_popup_funnel_daily
  for select to authenticated using (public.is_active_staff());

-- p_rows: JSON array of {"p","outcome","day","v","b"} (the query.sql columns); p_refreshed_at: refresh_log time.
create or replace function public.replace_vehicle_popup_funnel(p_rows jsonb, p_refreshed_at timestamptz)
returns int
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  n int;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 then
    raise exception 'replace_vehicle_popup_funnel: p_rows must be a non-empty array';
  end if;
  delete from public.vehicle_popup_funnel_daily where true;
  insert into public.vehicle_popup_funnel_daily (path, outcome, day, vehicles, purchased, refreshed_at)
  select r->>'p', r->>'outcome', (r->>'day')::date, (r->>'v')::int, coalesce((r->>'b')::int, 0), p_refreshed_at
  from jsonb_array_elements(p_rows) as r;
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.replace_vehicle_popup_funnel(jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.replace_vehicle_popup_funnel(jsonb, timestamptz) to service_role;
