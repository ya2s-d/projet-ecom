-- QG · mise à jour 2 : synchro Smartschool.
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run. Sans danger si relancé.

-- 1) Colonnes pour reconnaître ce qui vient de Smartschool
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

-- 2) Ta base va chercher ton agenda Smartschool elle-même (le navigateur n'y a pas droit).
--    Elle lit TON lien dans tes réglages (personne d'autre ne peut l'appeler pour toi).
create extension if not exists http with schema extensions;

create or replace function public.smartschool_ics()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  u text;
  r extensions.http_response;
begin
  if auth.uid() is null then
    raise exception 'Reconnecte-toi au QG';
  end if;
  select s.smartschool_ics into u from public.settings s where s.user_id = auth.uid();
  if coalesce(u, '') = '' then
    raise exception 'Aucun lien Smartschool dans tes réglages';
  end if;
  if u !~* '^https://[a-z0-9-]+\.smartschool\.be/planner/sync/ics/[0-9a-f-]{20,}/[0-9a-f-]{20,}/?$' then
    raise exception 'Ce lien n''est pas un lien d''agenda Smartschool';
  end if;
  perform set_config('http.timeout_msec', '15000', true);
  select * into r from extensions.http_get(u);
  if r.status <> 200 then
    raise exception 'Smartschool a répondu % : recopie le lien depuis ton Planner', r.status;
  end if;
  if position('BEGIN:VCALENDAR' in r.content) = 0 then
    raise exception 'Smartschool a renvoyé autre chose qu''un agenda';
  end if;
  return r.content;
end;
$$;
revoke all on function public.smartschool_ics() from public, anon;
grant execute on function public.smartschool_ics() to authenticated;

notify pgrst, 'reload schema';
