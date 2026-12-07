# A round that ends when its clock runs out, without a client

> Approved and written up as SQL: run `supabase/close_overdue_bus_rounds.sql`.
> The notes below are the reasoning behind it.

## What happens now

The countdown lives in the players' browsers. `useRoundTimer` counts down from
the round's `duration_seconds` and, when it reaches zero, that browser saves its
own answers and calls `finish_bus_round`. Whichever player's tab notices first
ends the round for everyone.

So a round only ends while at least one player has the app open. If everyone
closes the tab, or the last phone locks and the browser is suspended, the round
stays open: `game_rounds.ended_at` stays null, no scores are written, and the
room sits in `playing`. I watched this happen in the live project - a round sat
open for over a minute with nobody in the app, and only ended when a browser
reopened the game screen and its timer noticed it was overdue.

The player who comes back does get the round ended and scored, so nothing is
lost, but everyone is stuck until then, and a match with no one returning never
finishes.

## What it would take

One scheduled job that closes overdue rounds. It needs no new table: the rounds
already carry `started_at` and `payload->>'duration_seconds'`, and ending a row
is exactly what `finish_bus_round` does (`ended_at = now()`, which fires
`on_bus_round_finished` and scores the round).

In his project that is:

1. `create extension if not exists pg_cron;` (Database -> Extensions -> pg_cron,
   or the SQL editor).
2. A function that closes the overdue rounds:

   ```sql
   create or replace function public.close_overdue_bus_rounds()
   returns int
   language plpgsql
   security definer
   set search_path = ''
   as $$
   declare
     v_closed int;
   begin
     with overdue as (
       update public.game_rounds gr
       set ended_at = now()
       from public.game_sessions gs
       join public.rooms r on r.id = gs.room_id
       where gr.session_id = gs.id
         and gs.status = 'active'
         and r.status = 'playing'
         and gr.ended_at is null
         and r.round_end_mode <> 'bus'
         and gr.started_at
             + make_interval(secs => coalesce((gr.payload ->> 'duration_seconds')::int, 60))
             + interval '5 seconds' < now()
       returning 1
     )
     select count(*) into v_closed from overdue;

     return v_closed;
   end;
   $$;
   ```

   The five seconds of slack let the players' own timer win the race in the
   normal case, so the app's behaviour does not change; the job only picks up
   rounds nobody is watching. Rounds in a room set to `bus` mode are skipped,
   because there the clock never ends a round.

3. A schedule, once a minute:

   ```sql
   select cron.schedule('close-overdue-bus-rounds', '* * * * *',
                        $$select public.close_overdue_bus_rounds()$$);
   ```

4. Nothing in the app has to change. The round results screen now refreshes when
   the round row changes, so a player who is looking at the game screen when the
   job closes the round moves on to the results on his own.

## What he decides

- Whether to run it at all: without it, a round ends only while someone is
  watching, which is the behaviour today.
- The slack: five seconds is enough for the normal case; a longer slack only
  delays the cleanup.
- `pg_cron` runs on the database's clock and cannot be paused per room, so the
  job is global. If he would rather not have a recurring job in the project, the
  alternative is an Edge Function on a schedule, which is the same query behind a
  different scheduler.
