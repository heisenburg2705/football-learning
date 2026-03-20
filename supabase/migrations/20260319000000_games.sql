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
