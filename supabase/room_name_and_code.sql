-- Room name and a host-chosen code.
--
-- The design's create-room screen names the room and hands the host a code they
-- can keep, retype or regenerate before the room exists. rooms had neither: the
-- name was never stored and create_room made up the code. This adds the column
-- and lets the host pass both in. Calling create_room with the old two arguments
-- still works, so an older client keeps creating rooms.

alter table public.rooms add column if not exists name text;

-- The two-argument version would become an ambiguous overload of the one below.
drop function if exists public.create_room(public.game_type, int);

create or replace function public.create_room(
  p_game_type public.game_type,
  p_max_players int default 8,
  p_name text default null,
  p_code text default null
)
returns table(room_id uuid, room_code text)
language plpgsql security definer set search_path = ''
as $$
declare
  v_room_id uuid;
  v_code text;
  v_name text;
  v_room_name text;
  v_attempt int := 0;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_max_players < 2 or p_max_players > 20 then raise exception 'max_players must be between 2 and 20'; end if;

  v_room_name := nullif(left(trim(coalesce(p_name, '')), 40), '');

  -- The design shows the code as "JMA-482" but the dash is presentation only:
  -- it is stored and looked up as the six characters, like every room so far.
  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));

  if v_code = '' then
    loop
      -- gen_random_uuid is built in, so the function needs no extension on a
      -- search_path of its own.
      v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
      exit when not exists (select 1 from public.rooms r where r.code = v_code);
      v_attempt := v_attempt + 1;
      if v_attempt > 10 then raise exception 'Could not generate room code'; end if;
    end loop;
  else
    if length(v_code) <> 6 then raise exception 'Room code must be 6 characters'; end if;
    if exists (select 1 from public.rooms r where r.code = v_code) then
      raise exception 'Room code already taken';
    end if;
  end if;

  insert into public.rooms(code, host_id, game_type, max_players, name)
  values (v_code, auth.uid(), p_game_type, p_max_players, v_room_name)
  returning id into v_room_id;

  select coalesce(p.display_name, 'Player') into v_name
  from public.profiles p where p.id = auth.uid();

  insert into public.room_players(room_id, user_id, display_name, is_host, is_ready)
  values (v_room_id, auth.uid(), coalesce(v_name, 'Player'), true, true);

  return query select v_room_id, v_code;
end;
$$;
