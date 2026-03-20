-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── profiles ────────────────────────────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  avatar_url  text,
  points      integer not null default 0,
  level       integer not null default 1,
  created_at  timestamptz not null default now()
);

create index if not exists profiles_points_idx on profiles (points desc);

-- ─── quiz_attempts ────────────────────────────────────────────────────────────
create table if not exists quiz_attempts (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references profiles(id) on delete cascade,
  quiz_id      text not null,
  score        integer not null,
  completed_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_idx on quiz_attempts (user_id);

-- ─── user_badges ──────────────────────────────────────────────────────────────
create table if not exists user_badges (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references profiles(id) on delete cascade,
  badge_id   text not null,
  earned_at  timestamptz not null default now(),
  unique (user_id, badge_id)
);

create index if not exists user_badges_user_idx on user_badges (user_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table quiz_attempts enable row level security;
alter table user_badges enable row level security;

-- profiles: users can read all (for leaderboard), only update own
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- quiz_attempts: users can only read/write their own
create policy "Users can view own quiz attempts"
  on quiz_attempts for select using (auth.uid() = user_id);

create policy "Users can insert own quiz attempts"
  on quiz_attempts for insert with check (auth.uid() = user_id);

-- user_badges: users can read all (for display), only insert own
create policy "User badges are viewable by everyone"
  on user_badges for select using (true);

create policy "Users can insert own badges"
  on user_badges for insert with check (auth.uid() = user_id);
