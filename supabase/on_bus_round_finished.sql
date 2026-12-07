-- Trigger function: calculate scores after round finishes, and put the room back
-- in waiting when that round was the last of the match.
CREATE OR REPLACE FUNCTION public.on_bus_round_finished()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_room_id uuid;
    v_rounds_played int;
    v_session_started_at timestamptz;
    v_per_match int;
    v_room_status public.room_status;
    v_newer_sessions int;
BEGIN
    IF OLD.ended_at IS NULL AND NEW.ended_at IS NOT NULL THEN
        PERFORM public.calculate_bus_round_scores(NEW.id);

        -- A match ends with its last round. The room goes back to waiting then,
        -- so the host can start another match in it: a new session from round
        -- one, the points from zero and the settings open again. The rounds and
        -- answers already played stay where they are, under their own session.
        SELECT s.room_id, s.started_at, r.rounds_per_match, r.status
        INTO v_room_id, v_session_started_at, v_per_match, v_room_status
        FROM public.game_sessions s
        JOIN public.rooms r ON r.id = s.room_id
        WHERE s.id = NEW.session_id;

        -- How many rounds this match has actually played, counted from the
        -- rounds themselves. The session's current_round is not that number:
        -- it runs one ahead (the first round of a session is stored as round 2
        -- and sets current_round to 2), so comparing it with rounds_per_match
        -- ended every match one round early. A match of three rounds ended
        -- after two.
        SELECT count(*)
        INTO v_rounds_played
        FROM public.game_rounds gr
        WHERE gr.session_id = NEW.session_id
          AND gr.ended_at IS NOT NULL;

        IF v_room_id IS NOT NULL
           AND v_room_status = 'playing'
           AND v_per_match > 0
           AND v_rounds_played >= v_per_match THEN
            -- Only the room's newest session may reopen it: a late write to an
            -- older match must not disturb the one being played now.
            SELECT count(*)
            INTO v_newer_sessions
            FROM public.game_sessions s2
            WHERE s2.room_id = v_room_id
              AND s2.started_at > v_session_started_at;

            IF v_newer_sessions = 0 THEN
                UPDATE public.rooms
                SET status = 'waiting',
                    started_at = NULL
                WHERE id = v_room_id
                  AND status = 'playing';

                -- Everyone marks ready again for the next match, the host
                -- included, so nobody is carried into a new match by the
                -- readiness they gave for the last one.
                UPDATE public.room_players rp
                SET is_ready = false
                WHERE rp.room_id = v_room_id
                  AND EXISTS (
                      SELECT 1
                      FROM public.rooms r2
                      WHERE r2.id = v_room_id
                        AND r2.status = 'waiting'
                  );
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- Remove old trigger if exists
DROP TRIGGER IF EXISTS calculate_bus_scores_after_finish
ON public.game_rounds;

-- Create trigger
CREATE TRIGGER calculate_bus_scores_after_finish
AFTER UPDATE OF ended_at
ON public.game_rounds
FOR EACH ROW
EXECUTE FUNCTION public.on_bus_round_finished();
