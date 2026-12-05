
CREATE OR REPLACE FUNCTION public.start_next_bus_round(
  p_room_id uuid,
  p_letter text,
  p_categories jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_room public.rooms%ROWTYPE;
  v_session public.game_sessions%ROWTYPE;
  v_round_id uuid;
  v_round_number integer;
  v_players_count integer;
  v_not_ready_count integer;
  v_last_ended_at timestamptz;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Lock room to prevent concurrent starts and readiness changes
  SELECT *
  INTO v_room
  FROM public.rooms r
  WHERE r.id = p_room_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Room not found';
  END IF;

  IF v_room.host_id <> v_user_id THEN
    RAISE EXCEPTION 'Only the host can start the next round';
  END IF;

  IF v_room.status <> 'playing'
     OR v_room.game_type <> 'bus_complete' THEN
    RAISE EXCEPTION 'Room is not an active Bus Complete game';
  END IF;

  -- Get and lock the active game session
  SELECT gs.*
  INTO v_session
  FROM public.game_sessions gs
  WHERE gs.room_id = p_room_id
    AND gs.status = 'active'
  ORDER BY gs.started_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Active game session not found';
  END IF;

  -- Make sure the previous round has finished
  SELECT gr.ended_at
  INTO v_last_ended_at
  FROM public.game_rounds gr
  WHERE gr.session_id = v_session.id
  ORDER BY gr.round_number DESC
  LIMIT 1;

  IF NOT FOUND OR v_last_ended_at IS NULL THEN
    RAISE EXCEPTION 'Previous round is not finished';
  END IF;

  -- Validate letter and categories
  IF p_letter IS NULL OR length(trim(p_letter)) <> 1 THEN
    RAISE EXCEPTION 'Invalid letter';
  END IF;

  IF p_categories IS NULL
     OR jsonb_typeof(p_categories) <> 'array'
     OR jsonb_array_length(p_categories) = 0 THEN
    RAISE EXCEPTION 'Invalid categories';
  END IF;

  -- Check all players are ready
  SELECT
    count(*),
    count(*) FILTER (WHERE NOT rp.is_ready)
  INTO
    v_players_count,
    v_not_ready_count
  FROM public.room_players rp
  WHERE rp.room_id = p_room_id;

  IF v_players_count < 2 THEN
    RAISE EXCEPTION 'At least 2 players are required';
  END IF;

  IF v_not_ready_count > 0 THEN
    RAISE EXCEPTION 'All players must be ready';
  END IF;

  -- Create the next round in the same session
  v_round_number := COALESCE(v_session.current_round, 0) + 1;

  INSERT INTO public.game_rounds (
    session_id,
    round_number,
    payload,
    started_at
  )
  VALUES (
    v_session.id,
    v_round_number,
    jsonb_build_object(
      'letter', upper(trim(p_letter)),
      'categories', p_categories,
      'duration_seconds', 60,
      'state', 'active'
    ),
    now()
  )
  RETURNING id INTO v_round_id;

  -- Update session round number
  UPDATE public.game_sessions
  SET current_round = v_round_number
  WHERE id = v_session.id;

  -- Reset readiness for the next round
  UPDATE public.room_players
  SET is_ready = false
  WHERE room_id = p_room_id;

  RETURN v_round_id;
END;
$function$;
