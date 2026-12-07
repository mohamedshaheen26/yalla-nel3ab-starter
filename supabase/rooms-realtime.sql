
-- =========================================
-- Yalla Nel3ab - Room Lobby & Realtime
-- =========================================

-- 1. Player Ready / Not Ready
create or replace function public.set_room_ready(
  p_room_id uuid,
  p_is_ready boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room_status public.room_status;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select r.status
  into v_room_status
  from public.rooms r
  where r.id = p_room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  -- A player marks himself ready in the lobby and again between rounds. The
  -- room stays 'playing' for the whole match, so a ready change is refused only
  -- once the room is over. Without this a player - the host included - could
  -- never get ready again after the first round.
  if v_room_status not in ('waiting', 'playing') then
    raise exception 'Room is closed';
  end if;

  update public.room_players rp
  set is_ready = p_is_ready
  where rp.room_id = p_room_id
    and rp.user_id = v_user_id;

  if not found then
    raise exception 'You are not a member of this room';
  end if;
end;
$$;


-- 2. Host starts the game
create or replace function public.start_room(
  p_room_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_players_count integer;
  v_not_ready_count integer;
  v_session_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  -- Lock room to prevent concurrent start requests
  select *
  into v_room
  from public.rooms r
  where r.id = p_room_id
  for update;

  if not found then
    raise exception 'Room not found';
  end if;

  if v_room.status <> 'waiting' then
    raise exception 'Room has already started';
  end if;

  -- Only the room host can start
  if v_room.host_id <> v_user_id then
    raise exception 'Only the host can start the game';
  end if;

  select
    count(*),
    count(*) filter (where not rp.is_ready)
  into
    v_players_count,
    v_not_ready_count
  from public.room_players rp
  where rp.room_id = p_room_id;

  if v_players_count < 2 then
    raise exception 'At least 2 players are required';
  end if;

  if v_not_ready_count > 0 then
    raise exception 'All players must be ready';
  end if;

  -- Create game session
  insert into public.game_sessions (
    room_id,
    game_type,
    status
  )
  values (
    v_room.id,
    v_room.game_type,
    'active'
  )
  returning id into v_session_id;

  -- Update room status
  update public.rooms
  set
    status = 'playing',
    started_at = now()
  where id = p_room_id;

  return v_session_id;
end;
$$;


-- 3. Restrict RPC permissions
revoke all on function public.set_room_ready(uuid, boolean) from public;
revoke all on function public.start_room(uuid) from public;

grant execute on function public.set_room_ready(uuid, boolean)
to authenticated;

grant execute on function public.start_room(uuid)
to authenticated;


-- 4. Enable Supabase Realtime
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rooms'
  ) then
    alter publication supabase_realtime
    add table public.rooms;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'room_players'
  ) then
    alter publication supabase_realtime
    add table public.room_players;
  end if;
end;
$$;
