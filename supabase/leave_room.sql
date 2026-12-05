
CREATE OR REPLACE FUNCTION public.leave_room(
    p_room_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_room public.rooms%ROWTYPE;
    v_next_host_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- Lock room to prevent concurrent host changes
    SELECT r.*
    INTO v_room
    FROM public.rooms r
    WHERE r.id = p_room_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Room not found';
    END IF;

    -- Verify membership
    IF NOT EXISTS (
        SELECT 1
        FROM public.room_players rp
        WHERE rp.room_id = p_room_id
          AND rp.user_id = v_user_id
    ) THEN
        RAISE EXCEPTION 'You are not a member of this room';
    END IF;

    -- Remove current player
    DELETE FROM public.room_players
    WHERE room_id = p_room_id
      AND user_id = v_user_id;

    -- If the leaving player is the host
    IF v_room.host_id = v_user_id THEN

        -- Select oldest remaining player
        SELECT rp.user_id
        INTO v_next_host_id
        FROM public.room_players rp
        WHERE rp.room_id = p_room_id
        ORDER BY rp.joined_at ASC, rp.id ASC
        LIMIT 1;

        IF v_next_host_id IS NOT NULL THEN

            UPDATE public.rooms
            SET host_id = v_next_host_id
            WHERE id = p_room_id;

            UPDATE public.room_players
            SET
                is_host = (user_id = v_next_host_id),
                is_ready = false
            WHERE room_id = p_room_id;

        ELSE
            -- No players remain
            UPDATE public.rooms
            SET
                status = 'cancelled',
                finished_at = now()
            WHERE id = p_room_id;

            UPDATE public.game_sessions
            SET
                status = 'cancelled',
                finished_at = now()
            WHERE room_id = p_room_id
              AND status = 'active';
        END IF;
    END IF;
END;
$function$;
