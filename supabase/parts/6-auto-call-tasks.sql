-- Rook Life CRM setup, part 6: automatic call tasks. Run after parts 1–5. Safe to run again.
--
-- Every new website lead gets a "Call" task right away. When someone marks that task done,
-- the next call attempt is added. There is never more than one open automatic task per lead.
--
--   Attempt 1  right away
--   Attempt 2  3 hours after attempt 1 is marked done
--   Attempt 3  1 day later
--   Attempt 4  2 days later
--   Attempt 5  4 days later
--   Attempt 6  7 days later (the last one)
--
-- Due times are moved into office hours (Mon–Fri, 9:00–5:00 Eastern).
-- The calls stop as soon as the lead leaves the "New" stage (you reached them, or archived them),
-- is marked "Do not contact", or the open task is removed by hand.
-- The task goes to the lead's agent, or to the first admin while the lead is unassigned, and moves
-- with the lead when it's reassigned.

alter table public.tasks add column if not exists auto_step int;   -- null = a task someone added by hand
create index if not exists tasks_auto_open_idx on public.tasks (lead_id) where auto_step is not null and done_at is null and removed_at is null;

-- The next moment inside office hours (Mon–Fri 9:00–17:00 America/New_York) at or after p_at.
create or replace function public.office_hours_at(p_at timestamptz) returns timestamptz
language plpgsql stable set search_path = public
as $$
declare
  v_local timestamp := p_at at time zone 'America/New_York';
  v_day date := v_local::date;
begin
  if extract(isodow from v_local) <= 5 and v_local::time >= time '09:00' and v_local::time < time '17:00' then
    return p_at;
  end if;
  if v_local::time >= time '17:00' or extract(isodow from v_local) > 5 then v_day := v_day + 1; end if;
  while extract(isodow from v_day) > 5 loop v_day := v_day + 1; end loop;
  return (v_day + time '09:30') at time zone 'America/New_York';
end $$;

-- Who an automatic task should go to: the lead's agent, else the first active admin.
create or replace function public.auto_task_owner(p_lead uuid) returns uuid
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select l.assigned_to from public.leads l join public.profiles p on p.id = l.assigned_to and p.active where l.id = p_lead),
    (select id from public.profiles where role = 'admin' and active order by created_at limit 1)
  );
$$;

-- Adds call attempt p_step for a lead, if the lead still needs calling and has no open automatic task.
create or replace function public.auto_call_task(p_lead uuid, p_step int) returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_l public.leads;
  v_gap interval := case p_step when 1 then interval '0' when 2 then interval '3 hours' when 3 then interval '1 day'
                                when 4 then interval '2 days' when 5 then interval '4 days' when 6 then interval '7 days' end;
  v_due timestamptz;
  v_name text;
  v_owner uuid;
begin
  select * into v_l from public.leads where id = p_lead;
  if not found or v_l.status <> 'new' or coalesce(v_l.do_not_contact, false) then return; end if;
  if exists (select 1 from public.tasks where lead_id = p_lead and auto_step is not null and done_at is null and removed_at is null) then return; end if;

  if p_step > 6 then
    insert into public.lead_events (lead_id, kind, body, meta)
    values (p_lead, 'task', 'All 6 automatic call attempts are done. If you never reached them, move this lead to “Unable to reach”.', jsonb_build_object('action', 'auto_finished'));
    return;
  end if;

  v_due := public.office_hours_at(now() + v_gap);
  v_name := btrim(coalesce(v_l.first_name, '') || ' ' || coalesce(v_l.last_name, ''));
  v_owner := public.auto_task_owner(p_lead);

  insert into public.tasks (lead_id, assigned_to, kind, title, notes, due_at, auto_step, reminded_at)
  values (p_lead, v_owner, 'call',
          'Call ' || coalesce(nullif(v_name, ''), 'new lead') || ' (attempt ' || p_step || ' of 6)',
          'Added automatically. When you mark it done, the next attempt is added. Move the lead out of “New” once you reach them and the calls stop.',
          v_due, p_step,
          case when p_step = 1 then now() end);   -- attempt 1: the new-lead alert already went out, so skip the reminder

  insert into public.lead_events (lead_id, kind, body, meta)
  values (p_lead, 'task', 'Call attempt ' || p_step || ' of 6', jsonb_build_object('action', 'created', 'auto', true, 'due', v_due, 'task_kind', 'call'));
end $$;

-- New lead from the website (not spreadsheet imports): add attempt 1.
create or replace function public.trg_lead_auto_call() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.source is distinct from 'import' then perform public.auto_call_task(new.id, 1); end if;
  return new;
end $$;
drop trigger if exists lead_auto_call on public.leads;
create trigger lead_auto_call after insert on public.leads for each row execute function public.trg_lead_auto_call();

-- Lead changed: stop the calls when it leaves "New" or is marked do-not-contact; follow the agent when reassigned.
create or replace function public.trg_lead_auto_call_update() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.status <> 'new' or coalesce(new.do_not_contact, false) then
    update public.tasks set removed_at = now()
    where lead_id = new.id and auto_step is not null and done_at is null and removed_at is null;
  elsif new.assigned_to is distinct from old.assigned_to then
    update public.tasks set assigned_to = public.auto_task_owner(new.id)
    where lead_id = new.id and auto_step is not null and done_at is null and removed_at is null;
  end if;
  return new;
end $$;
drop trigger if exists lead_auto_call_update on public.leads;
create trigger lead_auto_call_update after update of status, do_not_contact, assigned_to on public.leads
  for each row execute function public.trg_lead_auto_call_update();

-- Automatic call task marked done: add the next attempt.
create or replace function public.trg_task_auto_next() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.auto_step is not null and new.lead_id is not null and old.done_at is null and new.done_at is not null and new.removed_at is null then
    perform public.auto_call_task(new.lead_id, new.auto_step + 1);
  end if;
  return new;
end $$;
drop trigger if exists task_auto_next on public.tasks;
create trigger task_auto_next after update of done_at on public.tasks
  for each row execute function public.trg_task_auto_next();

revoke all on function public.auto_call_task(uuid, int), public.auto_task_owner(uuid), public.office_hours_at(timestamptz) from public, anon, authenticated;
