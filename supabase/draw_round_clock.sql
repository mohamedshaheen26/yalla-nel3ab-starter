-- Apply after draw_word_wiring.sql. Supabase Cron runs this job without any clients.
begin;
create extension if not exists pg_cron;

-- Keep the existing cleanup job for non-drawing rooms only. Draw rooms have
-- their own faster job below, so the two jobs never update the same round.
create or replace function public.close_overdue_bus_rounds()
returns int
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_closed int := 0;
  v_round_id uuid;
begin
  -- One round at a time, and skip any row another call already holds: two
  -- players reopening the app at once must not close the same round twice.
  for v_round_id in
    select gr.id
    from public.game_rounds gr
    join public.game_sessions gs on gs.id = gr.session_id
    join public.rooms r on r.id = gs.room_id
    where gr.ended_at is null
      and gs.status = 'active'
      and r.status = 'playing'
      and r.game_type <> 'draw_guess'
      -- A room set to end on the bus alone has no clock, so its rounds are
      -- never closed here.
      and r.round_end_mode <> 'bus'
      -- The five seconds of slack let the players' own timer win the race in
      -- the normal case: this only picks up rounds nobody is watching.
      and gr.started_at
          + make_interval(secs => coalesce(
              case when gr.payload ->> 'duration_seconds' ~ '^[0-9]{1,4}$'
                   then (gr.payload ->> 'duration_seconds')::int end,
              r.round_duration_seconds,
              60
            ))
          + interval '5 seconds' < now()
    for update of gr skip locked
  loop
    -- The same statement finish_bus_round runs. on_bus_round_finished fires
    -- from it, so the scoring and the end of the match are the app's own.
    update public.game_rounds
    set ended_at = now()
    where id = v_round_id
      and ended_at is null;

    v_closed := v_closed + 1;
  end loop;

  return v_closed;
end;
$function$;

create or replace function public.submit_draw_guess(p_round_id uuid, p_text text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_round public.game_rounds%rowtype;
  v_draw public.draw_rounds%rowtype;
  v_room_id uuid;
  v_duration int;
  v_language text;
  v_norm text;
  v_count int;
  v_last timestamptz;
  v_points int := coalesce((public.draw_constants() ->> 'guesser_points')::int, 10);
  v_min_gap int := coalesce((public.draw_constants() ->> 'guess_min_interval_ms')::int, 700);
  v_max int := coalesce((public.draw_constants() ->> 'guesses_per_round')::int, 25);
  v_distance int;
  v_close boolean;
  v_result text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_round from public.game_rounds gr where gr.id = p_round_id;

  if not found then
    raise exception 'Round not found';
  end if;

  select gs.room_id into v_room_id
  from public.game_sessions gs where gs.id = v_round.session_id;

  if not public.is_room_member(v_room_id) then
    raise exception 'Only players in the room can guess';
  end if;

  -- Serialize the deadline and scoring with the room's server clock.
  select r.draw_round_seconds into v_duration
  from public.rooms r where r.id = v_room_id for update;
  select * into v_round from public.game_rounds gr where gr.id = p_round_id;

  select * into v_draw from public.draw_rounds dr where dr.round_id = p_round_id;

  if not found then
    raise exception 'This round is not a drawing round';
  end if;

  if v_round.ended_at is not null then
    return jsonb_build_object('result', 'closed');
  end if;

  if v_draw.chosen_at is null then
    return jsonb_build_object('result', 'waiting');
  end if;

  if v_round.started_at + make_interval(secs => coalesce(
    (v_round.payload ->> 'duration_seconds')::int, v_duration, 90
  )) <= clock_timestamp() then
    return jsonb_build_object('result', 'closed');
  end if;

  if v_draw.drawer_id = v_uid then
    raise exception 'The drawer cannot guess his own word';
  end if;

  if exists (
    select 1 from public.draw_guesses dg
    where dg.round_id = p_round_id and dg.user_id = v_uid and dg.correct
  ) then
    return jsonb_build_object('result', 'already');
  end if;

  -- Somebody already got it; the round is ending in the same breath.
  if exists (
    select 1 from public.draw_guesses dg
    where dg.round_id = p_round_id and dg.correct
  ) then
    return jsonb_build_object('result', 'closed');
  end if;

  v_language := coalesce(v_draw.language, 'ar');
  v_norm := public.normalize_word(p_text, v_language);

  if v_norm is null
     or length(v_norm) > 60
     or not public.is_answer_usable(p_text, v_language) then
    return jsonb_build_object('result', 'invalid');
  end if;

  select count(*), max(dg.guessed_at)
  into v_count, v_last
  from public.draw_guesses dg
  where dg.round_id = p_round_id and dg.user_id = v_uid;

  if v_count >= v_max then
    return jsonb_build_object('result', 'limit');
  end if;

  if v_last is not null and v_last > now() - make_interval(secs => (v_min_gap / 1000.0)::double precision) then
    return jsonb_build_object('result', 'slow');
  end if;

  if v_norm = v_draw.normalized_word then
    insert into public.draw_guesses (round_id, user_id, guess, normalized, correct, points)
    values (p_round_id, v_uid, trim(p_text), v_norm, true, v_points)
    on conflict do nothing;

    update public.draw_rounds
    set ended_reason = coalesce(ended_reason, 'guessed')
    where round_id = p_round_id;

    -- The trigger on game_rounds scores the round and, if the target was
    -- reached, puts the room back to waiting.
    update public.game_rounds
    set ended_at = now()
    where id = p_round_id and ended_at is null;

    return jsonb_build_object('result', 'correct', 'points', v_points);
  end if;

  v_distance := public.draw_distance(v_norm, coalesce(v_draw.normalized_word, ''));
  v_close := v_distance > 0 and (
    (length(coalesce(v_draw.normalized_word, '')) <= 5 and v_distance = 1)
    or v_distance = 2
  );

  insert into public.draw_guesses (round_id, user_id, guess, normalized, correct, closeness, points)
  values (p_round_id, v_uid, trim(p_text), v_norm, false, v_distance, 0);

  v_result := case when v_close then 'close' else 'wrong' end;

  return jsonb_build_object('result', v_result);
end;
$function$;

grant execute on function public.submit_draw_guess(uuid, text) to authenticated;


-- Old app builds may still show the button, but they cannot end a turn early.
revoke execute on function public.end_draw_round(uuid, text) from public, anon, authenticated;
revoke execute on function public.draw_create_round(uuid) from public, anon, authenticated;

create or replace function public.tick_draw_rounds()
returns void
language plpgsql
security definer
set search_path = ''
set lock_timeout = '500ms'
as $function$
declare
  v_room public.rooms%rowtype;
  v_round record;
  v_session record;
begin
  for v_room in
    select * from public.rooms r
    where r.status = 'playing' and r.game_type = 'draw_guess'
    for update skip locked
  loop
    begin
      select gs.id, gs.settings into v_session
      from public.game_sessions gs
      where gs.room_id = v_room.id and gs.status = 'active'
      order by gs.started_at desc limit 1;
      if not found or coalesce((v_session.settings ->> 'match_over')::boolean, false) then
        continue;
      end if;

      select gr.id, gr.started_at, gr.ended_at, gr.payload, dr.chosen_at into v_round
      from public.game_rounds gr
      join public.draw_rounds dr on dr.round_id = gr.id
      where gr.session_id = v_session.id
      order by gr.round_number desc limit 1;
      if not found then
        continue;
      end if;

      if v_round.ended_at is not null then
        if v_round.ended_at <= clock_timestamp() - interval '3 seconds' then
          perform public.draw_create_round(v_room.id);
        end if;
      elsif v_round.chosen_at is null then
        perform public.pick_word_if_due(v_round.id);
      elsif v_round.started_at + make_interval(secs => coalesce(
        (v_round.payload ->> 'duration_seconds')::int, v_room.draw_round_seconds, 90
      )) <= clock_timestamp() then
        update public.game_rounds set ended_at = clock_timestamp()
        where id = v_round.id and ended_at is null;
        -- The scoring trigger records timeout and writes no points without a
        -- correct guess. The next tick starts the next turn after the reveal.
      end if;
    exception when lock_not_available then
      null; -- Retry next tick without blocking other rooms.
    when raise_exception then
      raise warning 'Could not advance draw room %: %', v_room.id, sqlerrm;
    end;
  end loop;
end;
$function$;

revoke execute on function public.tick_draw_rounds() from public, anon, authenticated;

select cron.schedule('tick-draw-rounds', '5 seconds', $$select public.tick_draw_rounds()$$);
commit;
