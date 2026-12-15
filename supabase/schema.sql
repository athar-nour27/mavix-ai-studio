-- MAVIX AI Studio — portable data model + row level security.
-- Status: NOT connected in this MVP build (no Supabase project exists yet, and
-- creating an account/billing is out of scope). The app runs on an equivalent
-- local provider (src/lib/idb.ts + src/lib/repo.ts) that enforces the same
-- per-user isolation. Apply this file only after a project is created and the
-- anon key is placed behind a server/edge function (never in frontend code).

create extension if not exists "pgcrypto";

-- profiles: 1:1 with auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

-- projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '',
  tags text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- saved content (drafts, templates, notes)
create table if not exists public.saved_content (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  kind text not null default 'draft' check (kind in ('draft', 'template', 'note')),
  title text not null default '',
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- content planner entries
create table if not exists public.plan_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  title text not null default '',
  platform text not null default 'Instagram',
  date date not null,
  status text not null default 'idea' check (status in ('idea', 'draft', 'scheduled', 'published')),
  notes text,
  created_at timestamptz not null default now()
);

-- usage records
create table if not exists public.usage_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  detail text not null default '',
  meta jsonb,
  created_at timestamptz not null default now()
);

create index if not exists projects_user_idx on public.projects (user_id, updated_at desc);
create index if not exists saved_content_user_idx on public.saved_content (user_id, updated_at desc);
create index if not exists plan_items_user_idx on public.plan_items (user_id, date);
create index if not exists usage_user_idx on public.usage_records (user_id, created_at desc);

-- row level security: every row is owned by exactly one auth user
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.saved_content enable row level security;
alter table public.plan_items enable row level security;
alter table public.usage_records enable row level security;

create policy "profiles self read"   on public.profiles for select using (auth.uid() = id);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles self insert" on public.profiles for insert with check (auth.uid() = id);

create policy "projects owner all" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "content owner all" on public.saved_content
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "plan owner all" on public.plan_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "usage owner read" on public.usage_records
  for select using (auth.uid() = user_id);
create policy "usage owner insert" on public.usage_records
  for insert with check (auth.uid() = user_id);

-- notifications: a user may create their own notifications (welcome, project saved)
-- and only mark them read; deleting is allowed for cleanup.
create policy "notifications owner insert" on public.notifications
  for insert with check (auth.uid() = user_id);
create policy "notifications owner update" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications owner delete" on public.notifications
  for delete using (auth.uid() = user_id);

-- usage rows are append-only: no update/delete policy is granted.
-- admin dashboards must go through a server-side role check, not a client flag.

-- keep profiles in sync with auth.users (name + email captured at signup)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, preferred_language)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'ar'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
