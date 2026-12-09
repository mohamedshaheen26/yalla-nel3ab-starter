-- One way of writing a word, so the same answer typed two ways is the same
-- answer everywhere: the first-letter check, the duplicate count, and later the
-- dictionary lookup.
--
-- Arabic: no tashkeel, no tatweel, the hamza forms of alef written as alef
-- (أحمد / إسلام / آدم all start with ا), alef maqsura as yeh (ى -> ي), teh
-- marbuta as heh (ة -> ه), hamza on yeh and waw as their letter (ئ -> ي,
-- ؤ -> و). English: no case. Both: no punctuation, one space between words.
create or replace function public.normalize_word(p_text text, p_language text)
returns text
language sql
immutable
as $$
  select nullif(
    btrim(
      regexp_replace(
        regexp_replace(
          case
            when coalesce(p_language, 'ar') = 'en' then lower(coalesce(p_text, ''))
            else translate(
              regexp_replace(coalesce(p_text, ''), '[\u064B-\u0652\u0670\u0640]', '', 'g'),
              'أإآٱىةئؤ',
              'اااايهيو'
            )
          end,
          -- Letters only: Latin and Arabic, one script per round. Spelling out
          -- the range keeps this independent of the database's locale.
          '[^a-zA-Zء-ي ]',
          '',
          'g'
        ),
        ' +',
        ' ',
        'g'
      ),
      ' '
    ),
    ''
  );
$$;

-- Whether an answer is worth anything at all before its letter is even looked
-- at: two letters or more, and not the same letter twice. "س" and "سسسس" and
-- "aaa" are out, "يد" and "Ed" are in.
create or replace function public.is_answer_usable(p_text text, p_language text)
returns boolean
language sql
immutable
as $$
  with compact as (
    select replace(public.normalize_word(p_text, p_language), ' ', '') as word
  )
  select
    coalesce(length(word), 0) >= 2
    and coalesce(
      (
        select count(distinct substr(word, g, 1))
        from generate_series(1, length(word)) as g
      ),
      0
    ) >= 2
  from compact;
$$;
