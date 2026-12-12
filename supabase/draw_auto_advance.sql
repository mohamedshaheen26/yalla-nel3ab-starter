-- ارسم وخمن: the round that starts itself.
--
-- Run this once in the Supabase SQL editor, after supabase/draw_guess.sql.
-- Safe to run again: every statement is create-or-replace.
--
-- He wanted the room to keep moving without anybody pressing anything: when a
-- word is guessed, the reveal sits for three seconds and the next drawer is put
-- straight in front of his two words, until somebody reaches the win target and
-- the match ends. That needs two things the first version of the game did not
-- have.
--
-- 1) A round that can be created by any player in the room, not only the host.
--    Every client asks at the same moment, so advance_draw_round() is idempotent:
--    whoever gets there first creates the round, everybody else is handed the
--    same one.
-- 2) No readiness gate. start_draw_round() waited for every player to press
--    ready, which made sense in a lobby and makes no sense when the next drawer
--    is chosen for you. start_draw_round() still checks it, because the host's
--    button in the lobby is still the way a match begins; the automatic advance
--    does not.
--
-- What this cannot do:
--   * It cannot decide the match is over. The trigger on game_rounds already
--     does, and advance_draw_round() refuses to start a round once it has.
--   * It cannot recover a player who left. A round with two players still needs
--     both of them in the room.

-- The shared half: everything about making a round, and nothing about who may
-- ask for one.
create or replace function public.draw_create_round(p_room_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_session public.game_sessions%rowtype;
  v_round_id uuid;
  v_round_number int;
  v_drawer uuid;
  v_language text;
  v_categories text[];
  v_candidates jsonb := '[]'::jsonb;
  v_taken text[] := array[]::text[];
  v_word text;
  v_norm text;
  v_cat text;
  v_players int;
  v_not_ready int;
  v_last_ended timestamptz;
  v_i int;
begin
  -- No auth check here: this is the shared half, and its two callers decide who
  -- may ask for a round. What it keeps is every rule about the round itself.
  select * into v_room from public.rooms r where r.id = p_room_id for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_room.status <> 'playing' or v_room.game_type <> 'draw_guess' then
    raise exception 'Room is not an active ارسم وخمن game';
  end if;

  select gs.* into v_session
  from public.game_sessions gs
  where gs.room_id = p_room_id and gs.status = 'active'
  order by gs.started_at desc
  limit 1
  for update;

  if not found then
    raise exception 'Active game session not found';
  end if;

  select gr.ended_at into v_last_ended
  from public.game_rounds gr
  where gr.session_id = v_session.id
  order by gr.round_number desc
  limit 1;

  if found and v_last_ended is null then
    raise exception 'Previous round is not finished';
  end if;

  -- Readiness is not a rule of the drawing game any more: the next drawer is
  -- put on the spot the moment the last word is guessed, so there is nobody to
  -- press "ready". A room still needs two players to play at all.
  select count(*) into v_players
  from public.room_players rp
  where rp.room_id = p_room_id;

  if v_players < 2 then
    raise exception 'At least 2 players are required';
  end if;

  -- The drawer is whoever has drawn the fewest rounds in this match, so a full
  -- cycle covers everybody and then starts again. It repairs itself when
  -- somebody leaves or joins mid-match, which a stored order would not.
  select rp.user_id into v_drawer
  from public.room_players rp
  where rp.room_id = p_room_id
  order by (
    select count(*)
    from public.draw_rounds dr
    join public.game_rounds gr on gr.id = dr.round_id
    where gr.session_id = v_session.id and dr.drawer_id = rp.user_id
  ), rp.joined_at
  limit 1;

  if v_drawer is null then
    raise exception 'No player to draw';
  end if;

  v_language := coalesce(v_room.language, 'ar');

  select array_agg(c.category)
  into v_categories
  from public.draw_categories_available(p_room_id) c
  where c.words > 0;

  if v_categories is null then
    raise exception 'مفيش كلمات للفئات المختارة. اختار فئات تانية أو رن supabase/dictionary_seed.sql';
  end if;

  v_candidates := public.draw_deal_words(
    v_session.id,
    v_language,
    v_categories,
    coalesce((public.draw_constants() ->> 'candidates')::int, 2)
  );

  if jsonb_array_length(v_candidates) = 0 then
    raise exception 'مفيش كلمات جديدة للفئات المختارة. زود فئات أو ابدأ ماتش جديد';
  end if;

  select coalesce(count(*), 0) + 1 into v_round_number
  from public.game_rounds gr
  where gr.session_id = v_session.id;

  insert into public.game_rounds (session_id, round_number, payload, started_at)
  values (
    v_session.id,
    v_round_number,
    jsonb_build_object(
      'game', 'draw_guess',
      'state', 'choosing',
      'duration_seconds', 90,
      'categories', v_categories
    ),
    now()
  )
  returning id into v_round_id;

  -- The bus game's BEFORE INSERT trigger writes rooms.round_duration_seconds
  -- into every new round. A drawing round takes its own length instead.
  update public.game_rounds
  set payload = payload || jsonb_build_object(
    'duration_seconds', coalesce(v_room.draw_round_seconds, 90)
  )
  where id = v_round_id;

  insert into public.draw_rounds (round_id, drawer_id, candidates, language)
  values (v_round_id, v_drawer, v_candidates, v_language);

  insert into public.draw_canvas (round_id) values (v_round_id);

  update public.game_sessions
  set current_round = v_round_number
  where id = v_session.id;

  update public.room_players
  set is_ready = false
  where room_id = p_room_id;

  return v_round_id;
end;
$function$;

grant execute on function public.draw_create_round(uuid) to authenticated;

-- The host's way in, unchanged in what it allows: a match still begins with the
-- host pressing start in the lobby, and still waits for everyone to be ready.
create or replace function public.start_draw_round(p_room_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_not_ready int;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_room from public.rooms r where r.id = p_room_id for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_room.host_id <> v_user_id then
    raise exception 'Only the host can start the round';
  end if;

  select count(*) filter (where not rp.is_ready)
  into v_not_ready
  from public.room_players rp
  where rp.room_id = p_room_id;

  if v_not_ready > 0 then
    raise exception 'All players must be ready';
  end if;

  return public.draw_create_round(p_room_id);
end;
$function$;

grant execute on function public.start_draw_round(uuid) to authenticated;

-- The automatic one: any player in the room may ask for the next drawing, and
-- asking twice gets the same answer.
create or replace function public.advance_draw_round(p_room_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_session public.game_sessions%rowtype;
  v_open_round uuid;
  v_leader int;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_room from public.rooms r where r.id = p_room_id for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if not public.is_room_member(p_room_id) then
    raise exception 'Only players in the room can advance it';
  end if;

  if v_room.status <> 'playing' or v_room.game_type <> 'draw_guess' then
    raise exception 'Room is not an active ارسم وخمن game';
  end if;

  select gs.* into v_session
  from public.game_sessions gs
  where gs.room_id = p_room_id and gs.status = 'active'
  order by gs.started_at desc
  limit 1;

  if not found then
    raise exception 'Active game session not found';
  end if;

  -- Somebody already advanced: everybody converges on that round instead of
  -- making a second one.
  select gr.id into v_open_round
  from public.game_rounds gr
  where gr.session_id = v_session.id
    and gr.ended_at is null
  order by gr.round_number desc
  limit 1;

  if v_open_round is not null then
    return v_open_round;
  end if;

  if coalesce((v_session.settings ->> 'match_over')::boolean, false) then
    raise exception 'The match is over';
  end if;

  select max(t.points) into v_leader
  from (
    select pa.user_id, sum(coalesce(pa.score, 0))::int as points
    from public.game_rounds gr
    join public.player_answers pa on pa.round_id = gr.id
    where gr.session_id = v_session.id
    group by pa.user_id
  ) t;

  if v_room.draw_win_target is not null and coalesce(v_leader, 0) >= v_room.draw_win_target then
    raise exception 'The match is over';
  end if;

  return public.draw_create_round(p_room_id);
end;
$function$;

grant execute on function public.advance_draw_round(uuid) to authenticated;
