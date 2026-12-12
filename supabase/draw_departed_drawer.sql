-- Run after draw_round_clock.sql. The existing cron job calls this function.
begin;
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

      select gr.id, gr.started_at, gr.ended_at, gr.payload, dr.chosen_at, dr.drawer_id into v_round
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
      elsif not exists (
        select 1 from public.room_players rp
        where rp.room_id = v_room.id and rp.user_id = v_round.drawer_id
      ) and (select count(*) from public.room_players rp where rp.room_id = v_room.id) >= 2 then
        -- A departed drawer cannot finish drawing. If nobody chose, use the
        -- first candidate so the normal reveal can still show the word.
        update public.draw_rounds
        set word = coalesce(word, candidates -> 0 ->> 'word'),
            ended_reason = 'drawer_ended'
        where round_id = v_round.id;
        update public.game_rounds set ended_at = clock_timestamp()
        where id = v_round.id and ended_at is null;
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

commit;
