-- Remove tables no page, edge function or scheduled task uses any more (Joel, 2026-12-18).
-- Full data and definitions were exported first to policystreet-tools/Claude outputs/supabase-backup-2026-12-18
-- (git-ignored; contains customer personal data). Row counts were checked against the database before removal.
--
-- 1. Leftovers: one-off backup / staging copies of consumer_data_daily, and the empty issuances table.
-- 2. Milestones: the Milestones page was removed in the "updated nav" commit.
-- 3. iMotorbike billing / OCR: the workflow pages were removed in the same commit; last data 3 May 2026.
--    The Admin > Audit Logs page no longer reads imotorbike_billing_field_history.

drop table if exists public.consumer_data_daily_backup_20260427;
drop table if exists public.consumer_data_daily_staging;
drop table if exists public.issuances;

drop table if exists public.milestone_task_checklist_items;
drop table if exists public.milestone_updates;
drop table if exists public.milestone_tasks;
drop table if exists public.milestones;
drop table if exists public.milestone_boards;

drop table if exists public.imotorbike_billing_field_history;
drop table if exists public.imotorbike_billing_normalised;
drop table if exists public.upload_errors;
drop table if exists public.ocr_data_table;
drop table if exists public.insurer_billing_data;
drop table if exists public.companies;
drop table if exists public.departments;

drop function if exists public.fn_sync_billing_to_normalised();
drop function if exists public.fn_sync_ocr_to_normalised();
drop function if exists public.sync_billing_to_normalised();
drop function if exists public.sync_ocr_to_normalised();
drop function if exists public.log_ocr_insert_audit();
drop function if exists public.transform_insurer_billing();
drop function if exists public.parse_ocr_date_to_iso(text);
