-- How long a Bus Complete round lasts, per room.
-- Run this once in the Supabase SQL editor.
--
-- Before this, every round was 60 seconds because the number was written into
-- the round payload by start_bus_round / start_next_bus_round. Instead of
-- rewriting those functions (one of them is not even in this repo), a trigger
-- on game_rounds rewrites payload.duration_seconds from the room's setting, so
-- every path that creates a round picks it up.
--
-- Safe to run on a live database: the column defaults to 60, which is exactly
-- what the functions already write, so existing rooms and rounds keep behaving
-- the same and no row is rewritten.

alter table public.rooms
  add column if not exists round_duration_seconds int not null default 60;

alter table public.rooms
  drop constraint if exists rooms_round_duration_seconds_check;

alter table public.rooms
  add constraint rooms_round_duration_seconds_check
  check (round_duration_seconds between 15 and 300);

-- The client calls this from the room setup screen, like the round end mode and
-- the categories.
create or replace function public.set_room_round_duration(
  p_room_id uuid,
  p_seconds int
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

  if p_seconds is null or p_seconds < 15 or p_seconds > 300 then
    raise exception 'Round length must be between 15 and 300 seconds';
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
  set round_duration_seconds = p_seconds
  where id = p_room_id;
end;
$function$;

-- Every new round takes its length from the room it belongs to.
create or replace function public.set_round_duration_from_room()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_seconds int;
begin
  select r.round_duration_seconds
  into v_seconds
  from public.game_sessions gs
  join public.rooms r on r.id = gs.room_id
  where gs.id = new.session_id;

  if v_seconds is null or v_seconds < 15 or v_seconds > 300 then
    return new;
  end if;

  new.payload := jsonb_set(
    coalesce(new.payload, '{}'::jsonb),
    '{duration_seconds}',
    to_jsonb(v_seconds),
    true
  );

  return new;
end;
$function$;

drop trigger if exists game_rounds_set_duration on public.game_rounds;

create trigger game_rounds_set_duration
before insert on public.game_rounds
for each row
execute function public.set_round_duration_from_room();

grant execute on function public.set_room_round_duration(uuid, int) to authenticated;
