-- How a Bus Complete round ends.
-- Run this once in the Supabase SQL editor.
--
-- 'timer' -> the countdown ends the round, the bus button is hidden
-- 'bus'   -> the bus button ends the round, the countdown is hidden
-- 'both'  -> either one ends the round (the behaviour before this setting)

alter table public.rooms
  add column if not exists round_end_mode text not null default 'both';

alter table public.rooms
  drop constraint if exists rooms_round_end_mode_check;

alter table public.rooms
  add constraint rooms_round_end_mode_check
  check (round_end_mode in ('timer', 'bus', 'both'));

-- The client calls this right after creating a room. create_room itself is
-- left untouched: the column default keeps it working as it is.
create or replace function public.set_room_round_end_mode(
  p_room_id uuid,
  p_mode text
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

  if p_mode is null or p_mode not in ('timer', 'bus', 'both') then
    raise exception 'Invalid round end mode';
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
  set round_end_mode = p_mode
  where id = p_room_id;
end;
$function$;

grant execute on function public.set_room_round_end_mode(uuid, text) to authenticated;
