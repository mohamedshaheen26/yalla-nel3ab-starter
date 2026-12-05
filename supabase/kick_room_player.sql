
CREATE OR REPLACE FUNCTION public.kick_room_player(
    p_room_id uuid,
    p_target_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_host_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_target_user_id IS NULL THEN
        RAISE EXCEPTION 'Target player is required';
    END IF;

    -- Lock room
    SELECT r.host_id
    INTO v_host_id
    FROM public.rooms r
    WHERE r.id = p_room_id
      AND r.status IN ('waiting', 'playing')
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Room not found or unavailable';
    END IF;

    -- Only host can kick
    IF v_host_id <> v_user_id THEN
        RAISE EXCEPTION 'Only the host can kick players';
    END IF;

    -- Host cannot kick themselves
    IF p_target_user_id = v_user_id THEN
        RAISE EXCEPTION 'Host cannot kick themselves';
    END IF;

    -- Remove target player
    DELETE FROM public.room_players
    WHERE room_id = p_room_id
      AND user_id = p_target_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Player not found in this room';
    END IF;

END;
$function$;
