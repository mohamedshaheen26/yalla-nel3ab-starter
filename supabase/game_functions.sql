-- The game functions the app calls, which were made in the SQL editor and never
-- kept in the repo.
--
-- A database built from the README could not play a round: the app calls
-- set_room_ready, start_room, start_bus_round and finish_bus_round, and reads
-- player_answers.score and player_answers.category_scores. None of them were in
-- any supabase/*.sql file.
--
-- Run this once, after schema.sql and the other migrations, before the app is
-- used. Safe to run again: every statement is create-or-replace, add-if-not-exists
-- or drop-then-create.
--
-- The bodies below were written from what the live project does, since the live
-- text was never in the repo. supabase/dump_live_functions.sql prints the live
-- versions next to these if you want them to be identical down to the line.

-- 1) The two columns the scoring function writes.
alter table public.player_answers add column if not exists score integer;
alter table public.player_answers add column if not exists category_scores jsonb;

-- 2) The app saves the same row again as the player keeps typing, so the row has
-- to be updatable by its owner. Only the answer and its stamp: a client must
-- never be able to write its own score. calculate_bus_round_scores() is
-- security definer, so it writes the score regardless.
grant update (answer_payload, submitted_at) on public.player_answers to authenticated;

drop policy if exists "Players update their own answers" on public.player_answers;
create policy "Players update their own answers" on public.player_answers
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- 3) Ready up. Any player sets his own flag, in the lobby and between the rounds
-- of a match (the room stays 'playing' until the last round).
create or replace function public.set_room_ready(p_room_id uuid, p_is_ready boolean)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_status public.room_status;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select r.status into v_status
  from public.rooms r
  where r.id = p_room_id;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_status not in ('waiting', 'playing') then
    raise exception 'Room is not accepting players';
  end if;

  update public.room_players
  set is_ready = coalesce(p_is_ready, false)
  where room_id = p_room_id
    and user_id = v_user_id;

  if not found then
    raise exception 'You are not a member of this room';
  end if;
end;
$function$;

-- 4) Start a match: a new session, the room goes to playing. The host calls it
-- once every player is ready.
create or replace function public.start_room(p_room_id uuid)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_players int;
  v_not_ready int;
  v_session_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_room
  from public.rooms r
  where r.id = p_room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_room.host_id <> v_user_id then
    raise exception 'Only the host can start the game';
  end if;

  if v_room.status <> 'waiting' then
    raise exception 'Room is not waiting to start';
  end if;

  select count(*), count(*) filter (where not rp.is_ready)
  into v_players, v_not_ready
  from public.room_players rp
  where rp.room_id = p_room_id;

  if v_players < 2 then
    raise exception 'At least 2 players are required';
  end if;

  if v_not_ready > 0 then
    raise exception 'All players must be ready';
  end if;

  -- A new match replaces the old one: its session ends, its rounds and answers
  -- stay where they are.
  update public.game_sessions
  set status = 'finished',
      finished_at = coalesce(finished_at, now())
  where room_id = p_room_id
    and status = 'active';

  insert into public.game_sessions (room_id, game_type, status, current_round)
  values (p_room_id, v_room.game_type, 'active', 1)
  returning id into v_session_id;

  update public.rooms
  set status = 'playing',
      started_at = now()
  where id = p_room_id;

  return v_session_id;
end;
$function$;

-- 5) The first round of a match. The letter and the categories come from the
-- client, the same way start_next_bus_round takes them.
--
-- Note the round number: this is the live project's numbering, kept as it is so
-- running this file changes nothing. A session starts at current_round 1 and its
-- first round is stored as round 2, so the session counter always runs one ahead
-- of the rounds played. Nothing may compare that counter with rounds_per_match:
-- on_bus_round_finished counts the rounds that ended instead, and the app shows
-- a round's place in the session rather than the stored number.
create or replace function public.start_bus_round(
  p_session_id uuid,
  p_letter text,
  p_categories jsonb
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_session public.game_sessions%rowtype;
  v_room public.rooms%rowtype;
  v_round_id uuid;
  v_round_number integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_session
  from public.game_sessions gs
  where gs.id = p_session_id
  for update;

  if not found or v_session.status <> 'active' then
    raise exception 'Active game session not found';
  end if;

  select * into v_room
  from public.rooms r
  where r.id = v_session.room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_room.host_id <> v_user_id then
    raise exception 'Only the host can start the round';
  end if;

  if v_room.status <> 'playing' or v_room.game_type <> 'bus_complete' then
    raise exception 'Room is not an active Bus Complete game';
  end if;

  if p_letter is null or length(trim(p_letter)) <> 1 then
    raise exception 'Invalid letter';
  end if;

  if p_categories is null
     or jsonb_typeof(p_categories) <> 'array'
     or jsonb_array_length(p_categories) = 0 then
    raise exception 'Invalid categories';
  end if;

  v_round_number := coalesce(v_session.current_round, 0) + 1;

  insert into public.game_rounds (session_id, round_number, payload, started_at)
  values (
    v_session.id,
    v_round_number,
    jsonb_build_object(
      'letter', upper(trim(p_letter)),
      'categories', p_categories,
      'duration_seconds', 60,
      'state', 'active'
    ),
    now()
  )
  returning id into v_round_id;

  update public.game_sessions
  set current_round = v_round_number
  where id = v_session.id;

  -- Everyone starts the round unready; each player marks ready again in the room
  -- before the next round.
  update public.room_players
  set is_ready = false
  where room_id = v_room.id;

  return v_round_id;
end;
$function$;

-- 6) End a round. Any player in the room may end it: the round ends for everyone
-- when one player presses the bus or when the countdown of the last open tab runs
-- out. The scoring and the end of the match are the trigger on game_rounds.
create or replace function public.finish_bus_round(p_round_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select gs.room_id into v_room_id
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id
  where gr.id = p_round_id;

  if not found then
    raise exception 'Round not found';
  end if;

  if not public.is_room_member(v_room_id) then
    raise exception 'Only players in the room can end its round';
  end if;

  -- Ending a round twice is not an error: two players can press the bus at the
  -- same moment, and the second call must not re-run the scoring.
  update public.game_rounds
  set ended_at = now()
  where id = p_round_id
    and ended_at is null;
end;
$function$;

grant execute on function public.set_room_ready(uuid, boolean) to authenticated;
grant execute on function public.start_room(uuid) to authenticated;
grant execute on function public.start_bus_round(uuid, text, jsonb) to authenticated;
grant execute on function public.finish_bus_round(uuid) to authenticated;
