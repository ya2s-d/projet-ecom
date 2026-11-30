-- QG · mise à jour 2 : synchro Smartschool.
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run. Sans danger si relancé.
alter table public.tasks add column if not exists ext_id text;
alter table public.tasks add column if not exists source text;
alter table public.schedule_blocks add column if not exists ext_id text;
alter table public.schedule_blocks add column if not exists source text;
alter table public.schedule_blocks add column if not exists all_day boolean not null default false;
alter table public.schedule_blocks add column if not exists end_date date;
alter table public.settings add column if not exists smartschool_ics text;
alter table public.settings add column if not exists smartschool_skip text[] not null default '{}';
create unique index if not exists tasks_ext on public.tasks (user_id, ext_id);
create unique index if not exists blocks_ext on public.schedule_blocks (user_id, ext_id);
notify pgrst, 'reload schema';
