-- Closing a room at the end of a match.
-- Run this once in the Supabase SQL editor, after room_rounds_per_match.sql.
--
-- Closing means: the room is marked finished, its active session ends, and every
-- player's client is sent back home with a short note. Membership rows are kept
-- on purpose, because the profile reads a player's past matches through them.
--
-- A separate closed_at stamp is used rather than the room status alone: a match
-- that simply ends also lands on 'finished', and that must not send everyone
-- home before they have seen the results.
--
-- Safe to run on a live database: the column is nullable with no default, so
-- existing rooms read as "not closed" and nothing is rewritten.

alter table public.rooms
  add column if not exists closed_at timestamptz;

comment on column public.rooms.closed_at is
  'Set by the host when he closes the room; every player in it is sent home.';

create or replace function public.close_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_host_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select r.host_id
  into v_host_id
  from public.rooms r
  where r.id = p_room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_host_id <> v_user_id then
    raise exception 'Only the host can close the room';
  end if;

  update public.rooms
  set status = 'finished',
      finished_at = coalesce(finished_at, now()),
      closed_at = coalesce(closed_at, now())
  where id = p_room_id;

  update public.game_sessions
  set status = 'finished'
  where room_id = p_room_id
    and status = 'active';
end;
$function$;

grant execute on function public.close_room(uuid) to authenticated;
