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

-- A round's language is the alphabet its letter came from: a Latin letter is an
-- English round, anything else is Arabic. It needs no other table, so a round
-- renders and scores the same whoever opens it.
create or replace function public.bus_round_language(p_letter text)
returns text language sql immutable
as $$
  select case when coalesce(p_letter, '') ~ '[A-Za-z]' then 'en' else 'ar' end;
$$;

-- Whether the dictionary has anything to say about this category at all. A
-- category it does not cover - a category the host typed himself, or every
-- category until the seed has been run - keeps the plain rule it had before:
-- the right letter and a real word scores. It is only where the dictionary
-- knows the category that a word missing from it is in doubt.
create or replace function public.dictionary_covers(p_language text, p_category text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.dictionary_entries d
    where d.language = coalesce(p_language, 'ar')
      and d.category = p_category
  );
$$;

-- Every answer in a round, with the facts the scoring and the vote both need:
-- the word as normalize_word writes it, whether it is a word at all, whether it
-- starts with the round's letter, whether the dictionary knows it, and whether
-- the dictionary covers its category.
create or replace function public.bus_round_answers(p_round_id uuid)
returns table (
  answer_id uuid,
  user_id uuid,
  category text,
  answer text,
  word text,
  letter_ok boolean,
  usable boolean,
  known boolean,
  covered boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with round as (
    select
      public.bus_round_language(gr.payload->>'letter') as language,
      public.normalize_word(coalesce(gr.payload->>'letter', ''),
                            public.bus_round_language(gr.payload->>'letter')) as letter
    from public.game_rounds gr
    where gr.id = p_round_id
  ),
  typed as (
    select
      pa.id as answer_id,
      pa.user_id,
      cat.key as category,
      trim(cat.value) as answer
    from public.player_answers pa
    cross join lateral jsonb_each_text(pa.answer_payload) as cat(key, value)
    where pa.round_id = p_round_id
  )
  select
    t.answer_id,
    t.user_id,
    t.category,
    t.answer,
    w.word,
    coalesce(left(w.word, 1) = left(r.letter, 1), false) as letter_ok,
    coalesce(public.is_answer_usable(t.answer, r.language), false) as usable,
    coalesce(public.dictionary_has(r.language, t.category, t.answer), false) as known,
    coalesce(public.dictionary_covers(r.language, t.category), false) as covered
  from typed t
  cross join round r
  cross join lateral (
    select public.normalize_word(t.answer, r.language) as word
  ) w;
$$;

-- Answers are scored on the word as normalize_word writes it, not as typed:
-- "سارة" and "ساره" are the same word, "Sam" and "sam" are the same word, and an
-- answer that is not a word at all ("س", "سسسس") scores nothing even when it
-- starts with the right letter.
--
-- A word the dictionary knows scores. A word it does not know, in a category it
-- covers, is in doubt: it scores nothing until the players vote on it, and the
-- vote writes the words it accepts into the dictionary and runs this function
-- again (supabase/answer_votes.sql), so the points it was owed arrive then.
-- Duplicates are counted over every answer that is a word and starts with the
-- letter, in doubt or not, so a point never depends on the vote having happened.
CREATE OR REPLACE FUNCTION public.calculate_bus_round_scores(
    p_round_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.game_rounds gr
        WHERE gr.id = p_round_id
          AND gr.ended_at IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'Round not found or not finished';
    END IF;

    WITH marked AS (
        SELECT
            a.answer_id,
            a.category,
            a.word,
            (a.usable AND a.letter_ok) AS counts_for_word,
            (a.usable AND a.letter_ok AND (a.known OR NOT a.covered)) AS scores
        FROM public.bus_round_answers(p_round_id) a
    ),
    counts AS (
        SELECT category, word, count(*) AS answer_count
        FROM marked
        WHERE counts_for_word
        GROUP BY category, word
    ),
    scored AS (
        SELECT
            m.answer_id,
            m.category,
            CASE
                WHEN NOT m.scores THEN 0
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
            answer_id,
            SUM(points)::integer AS total_score,
            jsonb_object_agg(category, points) AS category_scores
        FROM scored
        GROUP BY answer_id
    )
    UPDATE public.player_answers pa
    SET
        score = t.total_score,
        category_scores = t.category_scores
    FROM totals t
    WHERE pa.id = t.answer_id;
END;
$$;
