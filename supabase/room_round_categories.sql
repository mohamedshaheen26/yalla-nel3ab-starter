-- Which categories a Bus Complete round uses.
-- Run this once in the Supabase SQL editor.
--
-- A room stores the ids it plays with, in any order; the app always renders
-- them in the canonical order (boy, girl, animal, plant, object, country, food,
-- job). The default keeps every room on all eight, exactly as before.

alter table public.rooms
  add column if not exists round_categories text[]
  not null default array['boy', 'girl', 'animal', 'plant', 'object', 'country', 'food', 'job'];

alter table public.rooms
  drop constraint if exists rooms_round_categories_check;

alter table public.rooms
  add constraint rooms_round_categories_check
  check (
    array_length(round_categories, 1) >= 1
    and round_categories <@ array['boy', 'girl', 'animal', 'plant', 'object', 'country', 'food', 'job']::text[]
  );

-- The client calls this right after creating a room. create_room itself is left
-- untouched: the column default keeps it working as it is.
create or replace function public.set_room_round_categories(
  p_room_id uuid,
  p_categories text[]
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_allowed text[] := array['boy', 'girl', 'animal', 'plant', 'object', 'country', 'food', 'job'];
  v_categories text[];
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select array_agg(distinct c)
  into v_categories
  from unnest(coalesce(p_categories, array[]::text[])) as c;

  if v_categories is null or array_length(v_categories, 1) < 1 then
    raise exception 'Pick at least one category';
  end if;

  if not (v_categories <@ v_allowed) then
    raise exception 'Unknown category';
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
  set round_categories = v_categories
  where id = p_room_id;
end;
$function$;

grant execute on function public.set_room_round_categories(uuid, text[]) to authenticated;
