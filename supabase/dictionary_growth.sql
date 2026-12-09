-- How the dictionary grows after the seed, and how to look at it.
-- Run after supabase/dictionary.sql and supabase/answer_votes.sql.
--
-- The seed is the floor, not the whole dictionary. Every word the players accept
-- in a vote is written here too, with source 'vote', so the next round accepts it
-- at once and the vote gets quieter the more the room plays. Nothing else writes
-- this table.

-- Where the words came from, per language and category. The 'vote' rows are the
-- ones the players added themselves.
create or replace function public.dictionary_stats()
returns table (language text, category text, source text, words bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select d.language, d.category, d.source, count(*)
  from public.dictionary_entries d
  group by d.language, d.category, d.source
  order by d.language, d.category, d.source;
$$;

-- The words added most recently, newest first. This is the list to read when the
-- dictionary needs a look: a word the players waved through that is not really a
-- word shows up here first.
create or replace function public.dictionary_recent(p_limit integer default 50)
returns table (
  language text,
  category text,
  word text,
  source text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select d.language, d.category, d.word, d.source, d.created_at
  from public.dictionary_entries d
  order by d.created_at desc, d.id desc
  limit greatest(coalesce(p_limit, 50), 1);
$$;

-- Take a word back out. This is for the owner, run from the SQL editor: the app
-- never removes a word, and a player cannot, so the execute right is taken away
-- from the roles the app uses.
create or replace function public.dictionary_remove(
  p_language text,
  p_category text,
  p_word text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.dictionary_entries d
  where d.language = coalesce(p_language, 'ar')
    and d.category = p_category
    and d.normalized = public.normalize_word(p_word, p_language);

  return found;
end;
$$;

do $$
begin
  execute 'revoke all on function public.dictionary_remove(text, text, text) from public';

  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.dictionary_remove(text, text, text) from anon';
  end if;

  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.dictionary_remove(text, text, text) from authenticated';
  end if;
end $$;

-- Refreshing the seed is safe to do at any time: scripts/build_dictionary.py
-- writes supabase/dictionary_seed.sql again, and every insert in it is
-- "on conflict do nothing", so re-running it adds the words the newer seed knows
-- and leaves every word the players accepted exactly where it is. A word removed
-- with dictionary_remove() comes back if the seed still holds it, which is the
-- one thing to remember: remove it from the seed list too, in
-- scripts/dictionary_common.py, or it returns on the next refresh.
