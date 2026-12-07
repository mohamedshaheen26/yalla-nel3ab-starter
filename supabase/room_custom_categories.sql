-- Categories the host types himself, on top of the eight built-in ones.
-- Run this once in the Supabase SQL editor.
--
-- A room keeps its own list in custom_categories, as [{"id": "...", "label": "..."}].
-- The ids go into the same round_categories array the built-in ones use, so the
-- round payload already carries the label and nothing about rounds has to
-- change: the client sends p_categories to start_bus_round /
-- start_next_bus_round exactly as it does today.
--
-- Safe to run on a live database: the new column defaults to an empty list, the
-- built-in ids keep working untouched, and the constraint is only relaxed (a
-- row that was valid before is still valid).

alter table public.rooms
  add column if not exists custom_categories jsonb not null default '[]'::jsonb;

alter table public.rooms
  drop constraint if exists rooms_custom_categories_check;

alter table public.rooms
  add constraint rooms_custom_categories_check
  check (jsonb_typeof(custom_categories) = 'array');

-- The old constraint only allowed the eight built-in ids. It becomes a shape
-- check, and the two functions below do the real validation: a category id has
-- to be a built-in one or one the room defined itself.
alter table public.rooms
  drop constraint if exists rooms_round_categories_check;

alter table public.rooms
  add constraint rooms_round_categories_check
  check (
    array_length(round_categories, 1) >= 1
    -- A check constraint cannot run a subquery, so the ids are checked as the
    -- joined string: comma separated slugs, nothing else.
    and array_to_string(round_categories, ',') ~ '^[a-z0-9_]{1,40}(,[a-z0-9_]{1,40})*$'
  );

-- Host only, before the game starts, same rules as the other room settings.
-- p_categories is the whole list, each item {"id": "...", "label": "..."}.
create or replace function public.set_room_custom_categories(
  p_room_id uuid,
  p_categories jsonb
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_builtin text[] := array['boy', 'girl', 'animal', 'plant', 'object', 'country', 'food', 'job'];
  v_item jsonb;
  v_id text;
  v_label text;
  v_seen text[] := array[]::text[];
  v_clean jsonb := '[]'::jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_categories is null or jsonb_typeof(p_categories) <> 'array' then
    raise exception 'Invalid categories';
  end if;

  if jsonb_array_length(p_categories) > 12 then
    raise exception 'A room can define at most 12 custom categories';
  end if;

  for v_item in select * from jsonb_array_elements(p_categories)
  loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'Invalid category';
    end if;

    v_id := trim(both from coalesce(v_item ->> 'id', ''));
    v_label := trim(both from coalesce(v_item ->> 'label', ''));

    if v_id !~ '^[a-z0-9_]{1,40}$' then
      raise exception 'Invalid category id';
    end if;

    if v_id = any (v_builtin) then
      raise exception 'Category % already exists', v_id;
    end if;

    if v_id = any (v_seen) then
      raise exception 'Category % is repeated', v_id;
    end if;

    if v_label = '' or length(v_label) > 30 then
      raise exception 'A category needs a name of up to 30 characters';
    end if;

    v_seen := array_append(v_seen, v_id);
    v_clean := v_clean || jsonb_build_object('id', v_id, 'label', v_label);
  end loop;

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
  set
    custom_categories = v_clean,
    -- A custom category that was dropped cannot stay in the round list. The
    -- list never ends up empty: it falls back to the built-in eight, which is
    -- also what a room without the setting plays.
    round_categories = coalesce(
      (
        select array_agg(c order by c)
        from unnest(v_room.round_categories) as c
        where c = any (v_builtin) or c = any (v_seen)
      ),
      v_builtin
    )
  where id = p_room_id;
end;
$function$;

-- Same function as before, with one more allowed source for an id: the room's
-- own custom categories. Everything else about it is unchanged.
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
  v_builtin text[] := array['boy', 'girl', 'animal', 'plant', 'object', 'country', 'food', 'job'];
  v_custom_ids text[];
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

  select coalesce(array_agg(item ->> 'id'), array[]::text[])
  into v_custom_ids
  from jsonb_array_elements(v_room.custom_categories) as item;

  if not (v_categories <@ (v_builtin || v_custom_ids)) then
    raise exception 'Unknown category';
  end if;

  update public.rooms
  set round_categories = v_categories
  where id = p_room_id;
end;
$function$;

grant execute on function public.set_room_custom_categories(uuid, jsonb) to authenticated;
grant execute on function public.set_room_round_categories(uuid, text[]) to authenticated;
