-- The words a room accepts without asking anyone: one row per word, per
-- category, per language. An answer that is in here is known to be real, so it
-- never goes to the players' vote.
--
-- The lists start from Wikidata (CC0) - see scripts/build_dictionary.py and
-- supabase/dictionary_seed.sql - and grow with the words the players accept in
-- a vote.
--
-- Run supabase/word_normalization.sql first: the lookup and the seed both use
-- public.normalize_word.

create table if not exists public.dictionary_entries (
  id bigserial primary key,
  language text not null check (language in ('ar', 'en')),
  category text not null,
  word text not null,
  -- The word as normalize_word writes it, so "سارة" and "ساره" cannot both be
  -- stored and a lookup never depends on how someone typed it.
  normalized text not null,
  -- Where the word came from: 'wikidata' for the seed, 'vote' for a word the
  -- players accepted.
  source text not null default 'wikidata',
  created_at timestamptz not null default now(),
  unique (language, category, normalized)
);

create index if not exists dictionary_lookup_idx
  on public.dictionary_entries (language, category, normalized);

-- Everyone who is signed in may read the dictionary; nobody writes it from the
-- app. The seed and the vote resolution write it as the table owner, which RLS
-- does not apply to, so there is no insert or update policy on purpose.
alter table public.dictionary_entries enable row level security;

drop policy if exists dictionary_read on public.dictionary_entries;

create policy dictionary_read on public.dictionary_entries
  for select to authenticated
  using (true);

-- Is this answer a word we already know in this category?
create or replace function public.dictionary_has(
  p_language text,
  p_category text,
  p_word text
)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.dictionary_entries d
    where d.language = coalesce(p_language, 'ar')
      and d.category = p_category
      and d.normalized = public.normalize_word(p_word, p_language)
  );
$$;

-- How many words the dictionary holds, per language and category. Useful when
-- the lists are refreshed.
create or replace function public.dictionary_counts()
returns table(language text, category text, words bigint)
language sql
stable
as $$
  select d.language, d.category, count(*)
  from public.dictionary_entries d
  group by d.language, d.category
  order by d.language, d.category;
$$;
