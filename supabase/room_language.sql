-- The language a room plays in: the letters a round draws from, and the words
-- its categories are asked in. The host picks it in the room; it has nothing to
-- do with the language anyone's app is set to.
-- Run this once in the Supabase SQL editor.
--
-- Every room that already exists plays in Arabic, exactly as before.

alter table public.rooms
  add column if not exists language text
  not null default 'ar';

alter table public.rooms
  drop constraint if exists rooms_language_check;

alter table public.rooms
  add constraint rooms_language_check
  check (language in ('ar', 'en'));

create or replace function public.set_room_language(
  p_room_id uuid,
  p_language text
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

  if p_language not in ('ar', 'en') then
    raise exception 'Unknown language';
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
  set language = p_language
  where id = p_room_id;
end;
$function$;

grant execute on function public.set_room_language(uuid, text) to authenticated;
