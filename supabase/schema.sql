-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── profiles ────────────────────────────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  avatar_url  text,
  points      integer not null default 0,
  level       integer not null default 1,
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

create index if not exists profiles_points_idx on profiles (points desc);

-- ─── quizzes ──────────────────────────────────────────────────────────────────
create table if not exists quizzes (
  id            uuid primary key default uuid_generate_v4(),
  title         text not null,
  description   text,
  difficulty    text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  points_reward integer not null default 50,
  questions     jsonb not null default '[]',
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── badges ───────────────────────────────────────────────────────────────────
create table if not exists badges (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  description   text not null,
  icon          text not null,
  trigger_type  text not null check (trigger_type in ('quizCount', 'score', 'streak')),
  trigger_value integer not null,
  created_at    timestamptz not null default now()
);

-- ─── quiz_attempts ────────────────────────────────────────────────────────────
create table if not exists quiz_attempts (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references profiles(id) on delete cascade,
  quiz_id      uuid not null references quizzes(id) on delete cascade,
  score        integer not null,
  total        integer not null,
  completed_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_idx on quiz_attempts (user_id);
create index if not exists quiz_attempts_quiz_idx on quiz_attempts (quiz_id);

-- ─── user_badges ──────────────────────────────────────────────────────────────
create table if not exists user_badges (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references profiles(id) on delete cascade,
  badge_id   uuid not null references badges(id) on delete cascade,
  earned_at  timestamptz not null default now(),
  unique (user_id, badge_id)
);

create index if not exists user_badges_user_idx on user_badges (user_id);

-- ─── lessons ──────────────────────────────────────────────────────────────────
create table if not exists lessons (
  id              uuid primary key default uuid_generate_v4(),
  title           text not null,
  slug            text not null unique,
  content         text not null default '',
  category        text not null,
  cover_emoji     text not null default '📖',
  reading_time    integer not null default 3,
  difficulty      text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  related_quiz_id uuid references quizzes(id) on delete set null,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists lessons_slug_idx on lessons (slug);
create index if not exists lessons_category_idx on lessons (category);

-- ─── lesson_reads ─────────────────────────────────────────────────────────────
create table if not exists lesson_reads (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references profiles(id) on delete cascade,
  lesson_id  uuid not null references lessons(id) on delete cascade,
  read_at    timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists lesson_reads_user_idx on lesson_reads (user_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table quizzes enable row level security;
alter table badges enable row level security;
alter table quiz_attempts enable row level security;
alter table user_badges enable row level security;

-- profiles
create policy "Profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on profiles for update using (auth.uid() = id);

-- quizzes: public read, admin write
create policy "Published quizzes are viewable by everyone" on quizzes for select using (is_published = true);
create policy "Admins can do everything on quizzes" on quizzes for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- badges: public read, admin write
create policy "Badges are viewable by everyone" on badges for select using (true);
create policy "Admins can do everything on badges" on badges for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- quiz_attempts
create policy "Users can view own quiz attempts" on quiz_attempts for select using (auth.uid() = user_id);
create policy "Admins can view all quiz attempts" on quiz_attempts for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Users can insert own quiz attempts" on quiz_attempts for insert with check (auth.uid() = user_id);

-- user_badges
create policy "User badges are viewable by everyone" on user_badges for select using (true);
create policy "Users can insert own badges" on user_badges for insert with check (auth.uid() = user_id);

-- lessons: public read, admin write
alter table lessons enable row level security;
create policy "Published lessons are viewable by everyone" on lessons for select using (is_published = true);
create policy "Admins can do everything on lessons" on lessons for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- lesson_reads
alter table lesson_reads enable row level security;
create policy "Users can view own lesson reads" on lesson_reads for select using (auth.uid() = user_id);
create policy "Users can insert own lesson reads" on lesson_reads for insert with check (auth.uid() = user_id);
create policy "Admins can view all lesson reads" on lesson_reads for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- ─── game_settings ────────────────────────────────────────────────────────────
create table if not exists game_settings (
  id            text primary key,
  name          text not null,
  emoji         text not null default '🎮',
  is_enabled    boolean not null default true,
  points_reward integer not null default 20
);

insert into game_settings (id, name, emoji, is_enabled, points_reward) values
  ('word-scramble',    'Word Scramble',    '🔤', true, 15),
  ('memory-match',     'Memory Match',     '🃏', true, 30),
  ('true-or-false',    'True or False',    '✅', true, 20),
  ('penalty-shootout', 'Penalty Shootout', '⚽', true, 25),
  ('player-quiz',      'Player Quiz',      '🌍', true, 20)
on conflict (id) do nothing;

alter table game_settings enable row level security;
create policy "Game settings viewable by everyone" on game_settings for select using (true);
create policy "Admins can manage game settings" on game_settings for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- ─── trivia_facts ─────────────────────────────────────────────────────────────
create table if not exists trivia_facts (
  id         uuid primary key default uuid_generate_v4(),
  statement  text not null,
  is_true    boolean not null,
  created_at timestamptz not null default now()
);

insert into trivia_facts (statement, is_true) values
  ('A standard football match lasts 90 minutes.', true),
  ('The goalkeeper is allowed to use their hands inside the penalty area.', true),
  ('A penalty kick is taken from 11 metres away from the goal.', true),
  ('The offside rule means a player must be behind the ball when it is played.', false),
  ('In football, a yellow card means the player is sent off immediately.', false),
  ('The FIFA World Cup is held every 4 years.', true),
  ('Brazil has won the most FIFA World Cups with 5 titles.', true),
  ('A corner kick is awarded when the ball goes out over the touchline.', false),
  ('The crossbar of a goal is 2.44 metres above the ground.', true),
  ('A player can score directly from a throw-in.', false),
  ('Extra time consists of two 15-minute halves.', true),
  ('A red card offence means the player is suspended for at least one match.', true)
on conflict do nothing;

alter table trivia_facts enable row level security;
create policy "Trivia facts viewable by everyone" on trivia_facts for select using (true);
create policy "Admins can manage trivia facts" on trivia_facts for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- ─── game_words ───────────────────────────────────────────────────────────────
create table if not exists game_words (
  id         uuid primary key default uuid_generate_v4(),
  word       text not null unique,
  created_at timestamptz not null default now()
);

insert into game_words (word) values
  ('GOALKEEPER'), ('PENALTY'), ('OFFSIDE'), ('DRIBBLE'), ('REFEREE'),
  ('STADIUM'), ('FORMATION'), ('MIDFIELDER'), ('DEFENDER'), ('STRIKER'),
  ('CAPTAIN'), ('FREEKICK'), ('CORNER'), ('HEADER'), ('VOLLEY'),
  ('TACKLE'), ('ASSIST'), ('TRANSFER'), ('MANAGER'), ('SUBSTITUTE')
on conflict (word) do nothing;

alter table game_words enable row level security;
create policy "Game words viewable by everyone" on game_words for select using (true);
create policy "Admins can manage game words" on game_words for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
