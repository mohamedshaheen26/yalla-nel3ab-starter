-- Yalla Nel3ab initial schema (run in Supabase SQL Editor)
create extension if not exists pgcrypto;

create type public.room_status as enum ('waiting', 'playing', 'finished', 'cancelled');
create type public.game_type as enum ('bus_complete', 'spy', 'draw_guess', 'trivia', 'mafia');
create type public.session_status as enum ('active', 'finished', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  avatar_url text,
  -- One of the app's four avatar keys, the one the player picked.
  avatar_key text,
  preferred_language text not null default 'ar' check (preferred_language in ('ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One of the four avatars, picked from the id, so an account always gets the
-- same one and no profile shows an empty circle.
create or replace function public.default_avatar_key(p_id uuid)
returns text language sql immutable
as $$
  select 'avatar-' || (1 + (abs(hashtext(p_id::text)::bigint) % 4));
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_key, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Guest'
    ),
    public.default_avatar_key(new.id),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references auth.users(id),
  game_type public.game_type not null,
  status public.room_status not null default 'waiting',
  max_players int not null default 8 check (max_players between 2 and 20),
  is_private boolean not null default true,
  round_end_mode text not null default 'both' check (round_end_mode in ('timer', 'bus', 'both')),
  round_categories text[] not null default array['boy', 'girl', 'animal', 'plant', 'object', 'country', 'food', 'job'],
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create table public.room_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  is_host boolean not null default false,
  is_ready boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  game_type public.game_type not null,
  status public.session_status not null default 'active',
  current_round int not null default 1,
  settings jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table public.game_rounds (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  round_number int not null,
  payload jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  unique (session_id, round_number)
);

create table public.player_answers (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.game_rounds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answer_payload jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  unique (round_id, user_id)
);

create index rooms_status_created_idx on public.rooms(status, created_at desc);
create index room_players_user_idx on public.room_players(user_id);
create index game_sessions_room_idx on public.game_sessions(room_id);
create index game_rounds_session_idx on public.game_rounds(session_id);

create or replace function public.is_room_member(p_room_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.room_players rp
    where rp.room_id = p_room_id and rp.user_id = (select auth.uid())
  );
$$;

create or replace function public.create_room(p_game_type public.game_type, p_max_players int default 8)
returns table(room_id uuid, room_code text)
language plpgsql security definer set search_path = ''
as $$
declare
  v_room_id uuid;
  v_code text;
  v_name text;
  v_attempt int := 0;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_max_players < 2 or p_max_players > 20 then raise exception 'max_players must be between 2 and 20'; end if;

  loop
    -- gen_random_uuid is built in, so the function needs no extension on a
    -- search_path of its own.
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (select 1 from public.rooms r where r.code = v_code);
    v_attempt := v_attempt + 1;
    if v_attempt > 10 then raise exception 'Could not generate room code'; end if;
  end loop;

  insert into public.rooms(code, host_id, game_type, max_players)
  values (v_code, auth.uid(), p_game_type, p_max_players)
  returning id into v_room_id;

  select coalesce(p.display_name, 'Player') into v_name
  from public.profiles p where p.id = auth.uid();

  insert into public.room_players(room_id, user_id, display_name, is_host, is_ready)
  values (v_room_id, auth.uid(), coalesce(v_name, 'Player'), true, true);

  return query select v_room_id, v_code;
end;
$$;

create or replace function public.join_room(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_room public.rooms%rowtype;
  v_name text;
  v_count int;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into v_room from public.rooms where code = upper(trim(p_code)) for update;
  if not found then raise exception 'Room not found'; end if;
  if v_room.status <> 'waiting' then raise exception 'Room is not accepting players'; end if;

  select count(*) into v_count from public.room_players where room_id = v_room.id;
  if v_count >= v_room.max_players and not exists (
    select 1 from public.room_players where room_id = v_room.id and user_id = auth.uid()
  ) then raise exception 'Room is full'; end if;

  select coalesce(display_name, 'Player') into v_name from public.profiles where id = auth.uid();
  insert into public.room_players(room_id, user_id, display_name)
  values (v_room.id, auth.uid(), coalesce(v_name, 'Player'))
  on conflict (room_id, user_id) do nothing;

  return v_room.id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.game_sessions enable row level security;
alter table public.game_rounds enable row level security;
alter table public.player_answers enable row level security;

create policy "Profiles readable by authenticated users" on public.profiles
for select to authenticated using (true);
create policy "Users update own profile" on public.profiles
for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Users insert own profile" on public.profiles
for insert to authenticated with check (id = (select auth.uid()));

create policy "Members can read rooms" on public.rooms
for select to authenticated using (public.is_room_member(id) or (status = 'waiting' and is_private = false));
create policy "Room members can read players" on public.room_players
for select to authenticated using (public.is_room_member(room_id));
create policy "Room members can read sessions" on public.game_sessions
for select to authenticated using (public.is_room_member(room_id));
create policy "Room members can read rounds" on public.game_rounds
for select to authenticated using (
  exists (select 1 from public.game_sessions gs where gs.id = session_id and public.is_room_member(gs.room_id))
);
create policy "Players can read answers in their room" on public.player_answers
for select to authenticated using (
  exists (
    select 1 from public.game_rounds gr
    join public.game_sessions gs on gs.id = gr.session_id
    where gr.id = round_id and public.is_room_member(gs.room_id)
  )
);
create policy "Players submit their own answers" on public.player_answers
for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.game_rounds gr
    join public.game_sessions gs on gs.id = gr.session_id
    where gr.id = round_id and public.is_room_member(gs.room_id) and gs.status = 'active'
  )
);

grant execute on function public.create_room(public.game_type, int) to authenticated;
grant execute on function public.join_room(text) to authenticated;
grant execute on function public.is_room_member(uuid) to authenticated;
grant select on public.profiles, public.rooms, public.room_players, public.game_sessions, public.game_rounds, public.player_answers to authenticated;
grant update (display_name, avatar_url, avatar_key, preferred_language, updated_at) on public.profiles to authenticated;
grant insert (id, display_name, avatar_key) on public.profiles to authenticated;
grant insert on public.player_answers to authenticated;

-- IMPORTANT: Scores and game-state transitions are intentionally not writable by clients.
-- Add server-validated RPC/Edge Functions before enabling scoring or round progression.
