-- =====================================================================
-- Merit System schema
-- Run this once in Supabase dashboard -> SQL Editor -> New query
-- =====================================================================

create type user_role as enum ('student', 'council');
create type merit_category as enum ('college', 'university', 'national');


-- ---------------------------------------------------------------------
-- TABLES
-- ---------------------------------------------------------------------

-- One row per user. Login itself is handled by Supabase Auth (auth.users).
create table profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  matric_no  text not null unique,
  full_name  text not null,
  role       user_role not null default 'student'
);

-- An activity created by a student council member.
create table activities (
  id          bigint generated always as identity primary key,
  name        text not null,
  category    merit_category not null,
  points      int not null check (points > 0),
  created_by  uuid references profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- A merit = one student received one activity.
-- The unique constraint is the rule "a student cannot receive the same merit twice".
create table merits (
  id           bigint generated always as identity primary key,
  activity_id  bigint not null references activities (id) on delete cascade,
  student_id   uuid not null references profiles (id) on delete cascade,
  awarded_by   uuid references profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (activity_id, student_id)
);


-- ---------------------------------------------------------------------
-- SECURITY (Row Level Security)
-- ---------------------------------------------------------------------

-- Helper: is the logged-in user a council member?
-- "security definer" lets it read profiles without triggering the profiles policy (no recursion).
create or replace function public.is_council()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'council'
  );
$$;

alter table profiles   enable row level security;
alter table activities enable row level security;
alter table merits     enable row level security;

-- Profiles: you can see yourself; council can see everyone (to look up matric numbers).
create policy "read own profile or council reads all"
  on profiles for select to authenticated
  using (id = auth.uid() or public.is_council());

-- Activities: every logged-in user can read them; only council can create.
create policy "logged-in users read activities"
  on activities for select to authenticated
  using (true);

create policy "council creates activities"
  on activities for insert to authenticated
  with check (public.is_council() and created_by = auth.uid());

-- Merits: you can see your own; council can see all and award new ones.
create policy "read own merits or council reads all"
  on merits for select to authenticated
  using (student_id = auth.uid() or public.is_council());

create policy "council awards merits"
  on merits for insert to authenticated
  with check (public.is_council() and awarded_by = auth.uid());
