-- =====================================================================
-- Kindred (Renameable Dating App) — Production Supabase Schema
-- Run once in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- Safe to re-run (idempotent).
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'New Member',
  age int not null default 25 check (age >= 18 and age <= 100),
  pronouns text not null default 'they/them',
  location text not null default '',
  job text not null default '',
  company text not null default '',
  education text not null default '',
  height text not null default '',
  intent text not null default 'Long-term relationship'
    check (intent in ('Long-term relationship', 'Short-term dating', 'New friends', 'Figuring it out')),
  bio text not null default '',
  interests text[] not null default '{}',
  prompts jsonb not null default '[]'::jsonb,
  photos text[] not null default '{}',
  verified boolean not null default false,
  online boolean not null default true,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. COMPATIBILITY QUIZ ANSWERS
create table if not exists public.user_answers (
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null,
  option_id text not null,
  acceptable_option_ids text[] not null default '{}',
  importance int not null default 10 check (importance in (0, 1, 10, 50)),
  note text,
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- 3. SWIPES (LIKE / PASS / INTRO)
create table if not exists public.swipes (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null references public.profiles (id) on delete cascade,
  action text not null check (action in ('like', 'pass')),
  intro_text text check (intro_text is null or char_length(intro_text) <= 500),
  created_at timestamptz not null default now(),
  unique (actor_id, target_id),
  check (actor_id <> target_id)
);

-- 4. MUTUAL MATCHES
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles (id) on delete cascade,
  user_b uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (user_a < user_b),
  unique (user_a, user_b)
);

-- 5. MESSAGES
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  text text not null check (char_length(trim(text)) > 0 and char_length(text) <= 2000),
  is_intro boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. BLOCKS & REPORTS (safety for production)
create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (char_length(trim(reason)) > 0 and char_length(reason) <= 500),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);

-- 7. SHARED BRAND SETTINGS (optional server-managed branding)
create table if not exists public.brand_settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Kindred',
  tagline text not null default 'Match on what actually matters.',
  domain text not null default 'kindred.app',
  support_email text not null default 'hello@kindred.app',
  logo_mark text not null default 'heart-spark',
  primary_color text not null default '#0500BE',
  primary_hover text not null default '#040096',
  accent_color text not null default '#FF2E7A',
  soft_bg text not null default '#EEF0FF',
  updated_at timestamptz not null default now()
);

insert into public.brand_settings (id) values (1) on conflict (id) do nothing;

-- =====================================================================
-- TRIGGERS
-- =====================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile row when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, age, intent, location, bio)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(coalesce(new.email, 'Member'), '@', 1)),
    greatest(18, least(100, coalesce((new.raw_user_meta_data ->> 'age')::int, 25))),
    case
      when new.raw_user_meta_data ->> 'intent' in ('Long-term relationship', 'Short-term dating', 'New friends', 'Figuring it out')
        then new.raw_user_meta_data ->> 'intent'
      else 'Long-term relationship'
    end,
    coalesce(new.raw_user_meta_data ->> 'location', ''),
    coalesce(new.raw_user_meta_data ->> 'bio', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Auto-create a match row when two users mutually like each other
create or replace function public.handle_mutual_like()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  reciprocal_intro text;
  low_id uuid;
  high_id uuid;
  new_match_id uuid;
begin
  if new.action <> 'like' then
    return new;
  end if;

  -- Do not match blocked users
  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = new.actor_id and b.blocked_id = new.target_id)
       or (b.blocker_id = new.target_id and b.blocked_id = new.actor_id)
  ) then
    return new;
  end if;

  select intro_text into reciprocal_intro
  from public.swipes
  where actor_id = new.target_id
    and target_id = new.actor_id
    and action = 'like'
  limit 1;

  if found then
    low_id := least(new.actor_id, new.target_id);
    high_id := greatest(new.actor_id, new.target_id);

    insert into public.matches (user_a, user_b)
    values (low_id, high_id)
    on conflict (user_a, user_b) do nothing
    returning id into new_match_id;

    if new_match_id is not null then
      if reciprocal_intro is not null and char_length(trim(reciprocal_intro)) > 0 then
        insert into public.messages (match_id, sender_id, text, is_intro)
        values (new_match_id, new.target_id, trim(reciprocal_intro), true);
      end if;
      if new.intro_text is not null and char_length(trim(new.intro_text)) > 0 then
        insert into public.messages (match_id, sender_id, text, is_intro)
        values (new_match_id, new.actor_id, trim(new.intro_text), true);
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_swipes_mutual_like on public.swipes;
create trigger trg_swipes_mutual_like
  after insert or update on public.swipes
  for each row execute function public.handle_mutual_like();

-- =====================================================================
-- INDEXES
-- =====================================================================
create index if not exists idx_swipes_actor on public.swipes (actor_id);
create index if not exists idx_swipes_target on public.swipes (target_id);
create index if not exists idx_matches_user_a on public.matches (user_a);
create index if not exists idx_matches_user_b on public.matches (user_b);
create index if not exists idx_messages_match_created on public.messages (match_id, created_at);
create index if not exists idx_user_answers_user on public.user_answers (user_id);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.user_answers enable row level security;
alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.brand_settings enable row level security;

-- Profiles
drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (
    not exists (
      select 1 from public.blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = id)
         or (b.blocker_id = id and b.blocked_id = auth.uid())
    )
  );

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Answers
drop policy if exists "Answers viewable by authenticated users" on public.user_answers;
create policy "Answers viewable by authenticated users"
  on public.user_answers for select
  to authenticated
  using (true);

drop policy if exists "Users manage own answers" on public.user_answers;
create policy "Users manage own answers"
  on public.user_answers for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Swipes
drop policy if exists "Users read own or incoming likes" on public.swipes;
create policy "Users read own or incoming likes"
  on public.swipes for select
  to authenticated
  using (auth.uid() = actor_id or (auth.uid() = target_id and action = 'like'));

drop policy if exists "Users manage own swipes" on public.swipes;
create policy "Users manage own swipes"
  on public.swipes for all
  to authenticated
  using (auth.uid() = actor_id)
  with check (auth.uid() = actor_id);

-- Matches
drop policy if exists "Users read own matches" on public.matches;
create policy "Users read own matches"
  on public.matches for select
  to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b);

drop policy if exists "Users can unmatch" on public.matches;
create policy "Users can unmatch"
  on public.matches for delete
  to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b);

-- Messages
drop policy if exists "Users read messages in own matches" on public.messages;
create policy "Users read messages in own matches"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

drop policy if exists "Users send messages in own matches" on public.messages;
create policy "Users send messages in own matches"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

-- Blocks
drop policy if exists "Users manage own blocks" on public.blocks;
create policy "Users manage own blocks"
  on public.blocks for all
  to authenticated
  using (auth.uid() = blocker_id)
  with check (auth.uid() = blocker_id);

-- Reports
drop policy if exists "Users can submit reports" on public.reports;
create policy "Users can submit reports"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

-- Brand settings
drop policy if exists "Brand settings are publicly readable" on public.brand_settings;
create policy "Brand settings are publicly readable"
  on public.brand_settings for select
  to anon, authenticated
  using (true);

-- =====================================================================
-- REALTIME
-- =====================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;
end $$;

-- =====================================================================
-- STORAGE BUCKET FOR PROFILE PHOTOS
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Avatar images are publicly accessible" on storage.objects;
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload own avatars" on storage.objects;
create policy "Users can upload own avatars"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own avatars" on storage.objects;
create policy "Users can update own avatars"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own avatars" on storage.objects;
create policy "Users can delete own avatars"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
