1
-- Trigger function: calculate scores after round finishes
CREATE OR REPLACE FUNCTION public.on_bus_round_finished()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF OLD.ended_at IS NULL AND NEW.ended_at IS NOT NULL THEN
        PERFORM public.calculate_bus_round_scores(NEW.id);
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
