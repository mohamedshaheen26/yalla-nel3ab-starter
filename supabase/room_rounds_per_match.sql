-- How many rounds a match lasts, per room.
-- Run this once in the Supabase SQL editor, after room_round_duration.sql.
--
-- Before this, a match had no end: start_next_bus_round kept adding rounds for
-- as long as the host pressed the button. The column defaults to 0, which means
-- "no limit" and is exactly today's behaviour, so existing rooms keep playing
-- the way they do now and no row is rewritten.
--
-- A room that sets a number (1..20) plays that many rounds. When the last round
-- is finished the app goes to the final results instead of offering another
-- round; that rule lives in the client, so nothing in the database changes how
-- rounds are started.
--
-- Safe to run on a live database: additive column with a default that means
-- "unchanged", plus a new function that nothing calls until the app ships.

alter table public.rooms
  add column if not exists rounds_per_match int not null default 0;

alter table public.rooms
  drop constraint if exists rooms_rounds_per_match_check;

alter table public.rooms
  add constraint rooms_rounds_per_match_check
  check (rounds_per_match between 0 and 20);

comment on column public.rooms.rounds_per_match is
  'Rounds in a match. 0 means no limit, which is how rooms behaved before this column existed.';

-- The client calls this from the room setup screen, like the round end mode,
-- the categories and the round length.
create or replace function public.set_room_rounds_per_match(
  p_room_id uuid,
  p_rounds int
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_rounds is null or p_rounds < 0 or p_rounds > 20 then
    raise exception 'Rounds per match must be between 0 and 20';
  end if;

  select *
  into v_room
  from public.rooms r
  where r.id = p_room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_room.host_id <> v_user_id then
    raise exception 'Only the host can change the room settings';
  end if;

  if v_room.status <> 'waiting' then
    raise exception 'Room settings cannot change after the game starts';
  end if;

  update public.rooms
  set rounds_per_match = p_rounds
  where id = p_room_id;
end;
$function$;

grant execute on function public.set_room_rounds_per_match(uuid, int) to authenticated;
