-- Rook Life CRM setup, part 7: security and speed tune-ups from Supabase's advisors. Run after parts 1–6. Safe to run again.

-- The automatic-call trigger functions only ever run as triggers; nobody needs to call them directly.
revoke execute on function public.trg_lead_auto_call(), public.trg_lead_auto_call_update(), public.trg_task_auto_next() from public, anon, authenticated;

-- Same access rules as before, written so Postgres checks "who is signed in" once per query instead of once per row.
alter policy profiles_select on public.profiles
  using ((id = (select auth.uid())) or ((select public.mfa_ok()) and ((select public.my_role()) is not null)));
alter policy leads_select on public.leads
  using ((select public.mfa_ok()) and ((select public.my_role()) is not null) and ((select public.is_admin()) or (assigned_to = (select auth.uid()))));
alter policy tasks_select on public.tasks
  using ((removed_at is null) and (select public.mfa_ok()) and ((select public.my_role()) is not null)
         and ((select public.is_admin()) or (assigned_to = (select auth.uid())) or (created_by = (select auth.uid()))
              or ((lead_id is not null) and public.can_see_lead(lead_id))));
alter policy templates_select on public.templates
  using ((removed_at is null) and (select public.mfa_ok()) and ((select public.my_role()) is not null) and (shared or (created_by = (select auth.uid()))));

-- Indexes for the "who did this" links, so lookups stay fast as the CRM grows.
create index if not exists lead_events_actor_idx      on public.lead_events (actor);
create index if not exists lead_files_removed_by_idx  on public.lead_files (removed_by);
create index if not exists lead_files_uploaded_by_idx on public.lead_files (uploaded_by);
create index if not exists policies_created_by_idx    on public.policies (created_by);
create index if not exists policies_writing_agent_idx on public.policies (writing_agent);
create index if not exists tasks_created_by_idx       on public.tasks (created_by);
create index if not exists templates_created_by_idx   on public.templates (created_by);
