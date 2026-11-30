-- QG : schéma de la base de données
-- À coller en entier dans Supabase > SQL Editor > New query, puis « Run ».
-- On peut le relancer sans risque : il ne supprime aucune donnée.

create extension if not exists pgcrypto;

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- Projets et catégories (Plush, Contenu, Pizza Hut, École, Perso, nouveaux projets…)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  kind text not null default 'projet' check (kind in ('projet','ecole','job','contenu','perso')),
  color text not null default '#8A4524',
  status text not null default 'actif' check (status in ('idee','actif','pause','fini')),
  goal text,
  deadline date,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Matières (école)
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#5B6CF0',
  teacher text,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tâches, devoirs, interros, examens, lectures et rappels
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  notes text,
  kind text not null default 'tache' check (kind in ('tache','devoir','interro','examen','lecture','rappel')),
  project_id uuid references public.projects(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  due_date date,
  due_time time,
  priority smallint not null default 0 check (priority between 0 and 2),
  status text not null default 'todo' check (status in ('todo','doing','done')),
  done_at timestamptz,
  assignee text not null default 'moi' check (assignee in ('moi','claude')),
  created_by text not null default 'moi' check (created_by in ('moi','claude')),
  chapters_total smallint,
  chapters_done smallint,
  exam_mode text,
  estimate_min int,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Notes (bulletin)
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  value numeric(6,2) not null,
  out_of numeric(6,2) not null default 20,
  weight numeric(5,2) not null default 1,
  label text,
  date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Horaire : blocs qui reviennent chaque semaine (weekday 1 = lundi) ou ponctuels (date)
create table if not exists public.schedule_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  kind text not null default 'projet' check (kind in ('cours','job','projet','contenu','perso','revision','sport')),
  project_id uuid references public.projects(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  weekday smallint check (weekday between 1 and 7),
  date date,
  start_time time not null,
  end_time time not null,
  location text,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (weekday is not null or date is not null)
);

-- Chiffres : ce que tu suis (commandes, vues, dépense pub…) et leurs valeurs par jour
create table if not exists public.metric_defs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null,
  unit text not null default '',
  goal numeric,
  agg text not null default 'sum' check (agg in ('sum','last','avg')),
  direction text not null default 'up' check (direction in ('up','down')),
  pinned boolean not null default false,
  project_id uuid references public.projects(id) on delete set null,
  position int not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.metric_values (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  metric_id uuid not null references public.metric_defs(id) on delete cascade,
  date date not null default current_date,
  value numeric not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (metric_id, date)
);

-- Objectifs
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  detail text,
  project_id uuid references public.projects(id) on delete set null,
  current numeric not null default 0,
  target numeric not null default 100,
  unit text not null default '',
  due_date date,
  status text not null default 'actif' check (status in ('actif','atteint','abandonne')),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pensées
create table if not exists public.thoughts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Produits en recherche
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  link text,
  stage text not null default 'idee' check (stage in ('idee','analyse','test','valide','abandonne')),
  cost numeric,
  price numeric,
  score smallint,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sessions de focus
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  minutes int not null check (minutes > 0),
  project_id uuid references public.projects(id) on delete set null,
  task_id uuid references public.tasks(id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Messages entre toi et Claude (le « mot de Claude » sur l'accueil)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text not null check (author in ('moi','claude')),
  kind text not null default 'message' check (kind in ('message','brief')),
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Réglages (une ligne)
create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text,
  school_label text,
  average_goal numeric not null default 14,
  focus_goal_min int not null default 180,
  theme text not null default 'auto',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_due on public.tasks (user_id, due_date);
create index if not exists blocks_user on public.schedule_blocks (user_id, weekday, date);
create index if not exists values_metric on public.metric_values (metric_id, date);

-- Sécurité : chaque ligne n'est visible et modifiable que par toi. Temps réel activé.
do $$
declare t text;
begin
  foreach t in array array['projects','subjects','tasks','grades','schedule_blocks','metric_defs','metric_values','goals','thoughts','products','focus_sessions','messages','settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "proprietaire" on public.%I', t);
    execute format('create policy "proprietaire" on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- Synchro Smartschool (identique à migration-02-smartschool.sql)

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
