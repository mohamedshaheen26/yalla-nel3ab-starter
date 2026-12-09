
-- The letter a word starts with, written the way the round's letter is written.
-- The live project accepts "أحمد", "إسلام" and "آدم" for the letter "ا"; this
-- file compared the first character exactly, so the repo and the live database
-- scored the same answers differently.
create or replace function public.bus_letter_of(p_letter text)
returns text language sql immutable
as $$
  select case
    when p_letter in ('أ', 'إ', 'آ', 'ٱ') then 'ا'
    else p_letter
  end;
$$;

-- Answers are scored on the word as normalize_word writes it, not as typed:
-- "سارة" and "ساره" are the same word, "Sam" and "sam" are the same word, and an
-- answer that is not a word at all ("س", "سسسس") scores nothing even when it
-- starts with the right letter.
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
    v_language text;
BEGIN
    SELECT
        payload->>'letter',
        -- A round's language is the alphabet its letter came from, so it needs
        -- no other table: Latin letter, English round; anything else, Arabic.
        CASE WHEN coalesce(payload->>'letter', '') ~ '[A-Za-z]' THEN 'en' ELSE 'ar' END
    INTO v_letter, v_language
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
            public.normalize_word(answer, v_language) AS word
        FROM answers
    ),
    marked AS (
        SELECT
            id,
            category,
            word,
            (
                word IS NOT NULL
                AND public.is_answer_usable(word, v_language)
                AND left(word, 1) = left(public.normalize_word(v_letter, v_language), 1)
            ) AS is_valid
        FROM normalized
    ),
    counts AS (
        SELECT
            category,
            word,
            count(*) AS answer_count
        FROM marked
        WHERE is_valid
        GROUP BY category, word
    ),
    scored AS (
        SELECT
            m.id,
            m.category,
            CASE
                WHEN NOT m.is_valid THEN 0
                WHEN c.answer_count = 1 THEN 10
                ELSE 5
            END AS points
        FROM marked m
        LEFT JOIN counts c
            ON c.category = m.category
            AND c.word = m.word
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
