
CREATE OR REPLACE FUNCTION public.calculate_bus_round_scores(
    p_round_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_letter text;
BEGIN
    SELECT payload->>'letter'
    INTO v_letter
    FROM public.game_rounds
    WHERE id = p_round_id
      AND ended_at IS NOT NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Round not found or not finished';
    END IF;

    WITH answers AS (
        SELECT
            pa.id,
            cat.key AS category,
            trim(cat.value) AS answer
        FROM public.player_answers pa
        CROSS JOIN LATERAL
            jsonb_each_text(pa.answer_payload) AS cat(key, value)
        WHERE pa.round_id = p_round_id
    ),
    normalized AS (
        SELECT
            id,
            category,
            answer,
            (
                answer <> ''
                AND left(answer, 1) = v_letter
            ) AS is_valid
        FROM answers
    ),
    counts AS (
        SELECT
            category,
            lower(answer) AS normalized_answer,
            count(*) AS answer_count
        FROM normalized
        WHERE is_valid
        GROUP BY category, lower(answer)
    ),
    scored AS (
        SELECT
            n.id,
            n.category,
            CASE
                WHEN NOT n.is_valid THEN 0
                WHEN c.answer_count = 1 THEN 10
                ELSE 5
            END AS points
        FROM normalized n
        LEFT JOIN counts c
            ON c.category = n.category
            AND c.normalized_answer = lower(n.answer)
    ),
    totals AS (
        SELECT
            id,
            SUM(points)::integer AS total_score,
            jsonb_object_agg(category, points) AS category_scores
        FROM scored
        GROUP BY id
    )
    UPDATE public.player_answers pa
    SET
        score = t.total_score,
        category_scores = t.category_scores
    FROM totals t
    WHERE pa.id = t.id;
END;
$$;
