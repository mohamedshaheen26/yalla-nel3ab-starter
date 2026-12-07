-- Closes a round whose clock ran out while nobody was watching.
--
-- The countdown lives in the players' browsers, so a round only ends while at
-- least one player has the app open. If every tab closes, nothing calls
-- finish_bus_round and the round stays open: the room sits in 'playing', no
-- scores are written, and the match never moves on.
--
-- This file adds one scheduled job that ends those rounds from the database.
-- It runs the same update finish_bus_round runs (ended_at = now()), so the
-- existing trigger on_bus_round_finished still scores the round and puts the
-- room back to waiting when it was the last round. Nothing in the app changes.
--
-- Run this once in the Supabase SQL editor. Safe to run again: the function is
-- create-or-replace and the schedule replaces itself by name.

-- 1) The scheduler. Supabase ships pg_cron; this only switches it on.
create extension if not exists pg_cron;

-- 2) Close every round that is past its end and still open.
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

-- The function only closes rounds whose time is already up, which any player's
-- browser can do by pressing the bus, so letting signed-in players call it
-- opens nothing new.
grant execute on function public.close_overdue_bus_rounds() to authenticated;

-- 3) Run it once a minute. The name is the job's identity: running this again
--    replaces the schedule instead of adding a second one.
select cron.schedule(
  'close-overdue-bus-rounds',
  '* * * * *',
  $$select public.close_overdue_bus_rounds()$$
);

-- 4) Run it once by hand, to see the function exists and works. On a database
--    with nothing overdue it returns 0.
select public.close_overdue_bus_rounds();

-- What this cannot do:
--   * It cannot start the next round. A round still ends the way it always did:
--     the host taps "ابدأ الجولة التالية" once the results are on screen. If the
--     host never comes back, the room stays in 'playing' with no open round,
--     exactly as it does today when a host walks away.
--   * It skips rooms whose round ends on the bus alone (round_end_mode = 'bus'),
--     because there the clock is not what ends a round.
--   * It runs on the minute, so a round closes up to about a minute after its
--     time, on top of the five seconds of slack.
--   * It cannot score an answer a player never saved. A player who closed the
--     app before the autosave lands gets whatever was saved, which is often
--     nothing.
--   * It needs pg_cron. If the extension cannot be enabled on the project, the
--     same function can be called from an Edge Function on a schedule instead.
