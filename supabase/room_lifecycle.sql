-- When a room stops being a room.
--
-- Run this once in the Supabase SQL editor, after close_room.sql and
-- close_overdue_bus_rounds.sql (it schedules its sweep with the pg_cron that
-- file switches on).
--
-- A room only ever ended when its last player tapped خروج, and closing the app
-- never sends a خروج: the roster row stays behind. Nothing set rooms.closed_at
-- either - close_room() is the only writer and no screen calls it - so every
-- room a player had not explicitly left still read as "the room you are in",
-- hours later, and the home page kept sending him back to it.
--
-- One clock decides everything here: a room counts as live for 30 minutes after
-- the last thing that happened in it - a round started or ended, an answer
-- saved, a player joined, or the room was created. After that it stops resuming
-- players, and the sweep closes it. A room with nobody on its roster is closed
-- at the next sweep, whatever its clock says.

-- 1) When something last happened in a room.
create or replace function public.room_last_activity(p_room_id uuid)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $function$
  select greatest(
    r.created_at,
    coalesce(r.started_at, r.created_at),
    coalesce(r.finished_at, r.created_at),
    coalesce(
      (select max(rp.joined_at) from public.room_players rp where rp.room_id = r.id),
      r.created_at
    ),
    coalesce(
      (
        select max(gr.started_at)
        from public.game_rounds gr
        join public.game_sessions gs on gs.id = gr.session_id
        where gs.room_id = r.id
      ),
      r.created_at
    ),
    coalesce(
      (
        select max(gr.ended_at)
        from public.game_rounds gr
        join public.game_sessions gs on gs.id = gr.session_id
        where gs.room_id = r.id
      ),
      r.created_at
    ),
    coalesce(
      (
        select max(pa.submitted_at)
        from public.player_answers pa
        join public.game_rounds gr on gr.id = pa.round_id
        join public.game_sessions gs on gs.id = gr.session_id
        where gs.room_id = r.id
      ),
      r.created_at
    )
  )
  from public.rooms r
  where r.id = p_room_id;
$function$;

grant execute on function public.room_last_activity(uuid) to authenticated;

-- 2) The room this player is still in, or nothing.
--
-- The app asks this instead of reading its own roster row: a row in
-- room_players only says he never left, which is true forever. His newest live
-- room wins, so an old room cannot speak for the one he is in now.
create or replace function public.my_live_room()
returns table(room_id uuid, room_code text, room_status public.room_status)
language sql
stable
security definer
set search_path = ''
as $function$
  select r.id, r.code, r.status
  from public.room_players rp
  join public.rooms r on r.id = rp.room_id
  where rp.user_id = (select auth.uid())
    and r.closed_at is null
    and r.status in ('waiting', 'playing')
    and public.room_last_activity(r.id) > now() - interval '30 minutes'
  order by rp.joined_at desc
  limit 1;
$function$;

grant execute on function public.my_live_room() to authenticated;

-- 3) Close the rooms nobody is coming back to.
--
-- The state it leaves is the state close_room() leaves, so a room that timed out
-- looks exactly like one the host closed: closed_at set, the match over, and
-- every player's app sends him home with the same note.
create or replace function public.close_stale_rooms()
returns int
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_closed int := 0;
  v_room_id uuid;
begin
  for v_room_id in
    select r.id
    from public.rooms r
    where r.closed_at is null
      and (
        -- Nobody left on the roster.
        not exists (select 1 from public.room_players rp where rp.room_id = r.id)
        -- Or nothing has happened in it for half an hour.
        or public.room_last_activity(r.id) < now() - interval '30 minutes'
      )
    for update of r skip locked
  loop
    update public.rooms
    set closed_at = now(),
        finished_at = coalesce(finished_at, now()),
        status = case
                   when status = 'waiting' then 'cancelled'::public.room_status
                   else 'finished'::public.room_status
                 end
    where id = v_room_id
      and closed_at is null;

    update public.game_sessions
    set status = 'finished',
        finished_at = coalesce(finished_at, now())
    where room_id = v_room_id
      and status = 'active';

    v_closed := v_closed + 1;
  end loop;

  return v_closed;
end;
$function$;

-- It only closes rooms that are already dead, so letting a signed-in player call
-- it opens nothing new.
grant execute on function public.close_stale_rooms() to authenticated;

-- 4) Run the sweep every five minutes. The name is the job's identity: running
--    this again replaces the schedule instead of adding a second one.
create extension if not exists pg_cron;

select cron.schedule(
  'close-stale-rooms',
  '*/5 * * * *',
  $$select public.close_stale_rooms()$$
);

-- 5) Run it once by hand, so the rooms that are already stale go now instead of
--    waiting for the first scheduled run. The number it prints is how many it
--    closed.
select public.close_stale_rooms();

-- What this cannot do:
--   * It cannot tell a player who is sitting in a lobby from one who closed the
--     app: nothing on the roster is stamped with a heartbeat. A lobby where
--     nobody joins, readies up or starts a match for half an hour is therefore
--     treated as abandoned, and closed.
--   * It closes rooms, not accounts: the roster rows stay, because the profile
--     reads a player's past matches through them. A closed room simply stops
--     resuming anyone.
--   * The five-minute schedule means a dead room can hold a player for up to
--     about five minutes past the half hour before it is closed. The app's own
--     check uses the same half hour, so it stops resuming him on time either way.
