-- The players' vote on the answers the dictionary does not know.
--
-- A word the dictionary knows is accepted at once and never reaches the vote.
-- A word it does not know, in a category it covers, is in doubt: it scores
-- nothing while the round is being scored, and after the round ends the players
-- vote on it. The words they accept are written into the dictionary as words the
-- next round accepts at once, and the round is scored again, so the points the
-- answer was owed arrive before the results are shown.
--
-- Run after supabase/dictionary.sql and the current
-- supabase/calculate_bus_round_scores.sql.

-- When the vote on a round was closed. Null while it is open, and on every round
-- that ended before this file ran, which is why the results screen treats a
-- round with nothing in doubt as closed already.
alter table public.game_rounds
  add column if not exists votes_closed_at timestamptz;

-- One row per voter per answer. A player may change his vote until the vote
-- closes, and the writer of an answer never gets a row on it.
create table if not exists public.answer_votes (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.game_rounds(id) on delete cascade,
  answer_id uuid not null references public.player_answers(id) on delete cascade,
  -- The category of the answer being judged. One answer holds one word per
  -- category, so the answer alone is not enough to name the word.
  category text not null,
  voter_id uuid not null references auth.users(id) on delete cascade,
  vote boolean not null,
  created_at timestamptz not null default now(),
  unique (answer_id, category, voter_id)
);

create index if not exists answer_votes_round_idx
  on public.answer_votes (round_id);

alter table public.answer_votes enable row level security;

-- Every player in the room may read the votes on its rounds, so the screen can
-- show how many have voted. Nobody writes the table from the app: cast_vote()
-- writes it, so a player cannot vote twice, vote for someone else, or vote on
-- his own answer.
drop policy if exists answer_votes_read on public.answer_votes;

create policy answer_votes_read on public.answer_votes
  for select to authenticated
  using (
    exists (
      select 1
      from public.game_rounds gr
      join public.game_sessions gs on gs.id = gr.session_id
      where gr.id = answer_votes.round_id
        and public.is_room_member(gs.room_id)
    )
  );

-- Everyone in the room, which is who may vote. The host has no extra weight.
create or replace function public.round_voters(p_round_id uuid)
returns table (user_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select rp.user_id
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id
  join public.room_players rp on rp.room_id = gs.room_id
  where gr.id = p_round_id;
$$;

-- The words waiting on a vote in this round: what was written, by whom, in which
-- category, and how the room has voted so far. Only answers that are a real word,
-- start with the round's letter, and are missing from a category the dictionary
-- covers are here; everything else was settled by the scoring.
create or replace function public.round_doubtful_answers(p_round_id uuid)
returns table (
  answer_id uuid,
  user_id uuid,
  category text,
  -- The word as the player typed it, for the screen to show, and the same word
  -- as normalize_word writes it, which is what the dictionary stores.
  answer text,
  word text,
  display_name text,
  yes_votes integer,
  no_votes integer,
  my_vote boolean,
  is_mine boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with doubtful as (
    select a.answer_id, a.user_id, a.category, a.answer, a.word
    from public.bus_round_answers(p_round_id) a
    where a.usable
      and a.letter_ok
      and a.covered
      and not a.known
  ),
  room as (
    select gs.room_id
    from public.game_rounds gr
    join public.game_sessions gs on gs.id = gr.session_id
    where gr.id = p_round_id
  )
  select
    d.answer_id,
    d.user_id,
    d.category,
    d.answer,
    d.word,
    coalesce(rp.display_name, 'لاعب') as display_name,
    coalesce(v.yes_votes, 0) as yes_votes,
    coalesce(v.no_votes, 0) as no_votes,
    mine.vote as my_vote,
    (d.user_id = (select auth.uid())) as is_mine
  from doubtful d
  left join room r on true
  left join public.room_players rp
    on rp.user_id = d.user_id
   and rp.room_id = r.room_id
  left join lateral (
    select
      count(*) filter (where av.vote)::integer as yes_votes,
      count(*) filter (where not av.vote)::integer as no_votes
    from public.answer_votes av
    where av.answer_id = d.answer_id
      and av.category = d.category
  ) v on true
  left join lateral (
    select av.vote
    from public.answer_votes av
    where av.answer_id = d.answer_id
      and av.category = d.category
      and av.voter_id = (select auth.uid())
  ) mine on true
  order by d.category, d.word, d.user_id;
$$;

-- Where the vote on a round stands, for the screen that shows it.
create or replace function public.round_vote_status(p_round_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_closed timestamptz;
  v_room_id uuid;
  v_doubtful integer;
  v_pending integer;
  v_mine integer;
  v_host uuid;
  v_uid uuid := (select auth.uid());
begin
  select gr.votes_closed_at, gs.room_id
  into v_closed, v_room_id
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id
  where gr.id = p_round_id;

  if not found then
    raise exception 'Round not found';
  end if;

  select count(*)::integer into v_doubtful
  from public.round_doubtful_answers(p_round_id);

  -- Players who still owe a vote on someone else's word.
  select count(distinct rp.user_id)::integer into v_pending
  from public.round_voters(p_round_id) rp
  where exists (
    select 1
    from public.round_doubtful_answers(p_round_id) d
    where d.user_id <> rp.user_id
      and not exists (
        select 1
        from public.answer_votes av
        where av.answer_id = d.answer_id
          and av.category = d.category
          and av.voter_id = rp.user_id
      )
  );

  select count(*)::integer into v_mine
  from public.round_doubtful_answers(p_round_id) d
  where d.user_id <> v_uid
    and d.my_vote is null;

  select r.host_id into v_host
  from public.rooms r
  where r.id = v_room_id;

  return jsonb_build_object(
    'closed', v_closed is not null,
    'doubtful', v_doubtful,
    'pendingPlayers', coalesce(v_pending, 0),
    'myPending', coalesce(v_mine, 0),
    'canClose', (v_uid is not null and v_uid = v_host)
  );
end;
$$;

-- One vote on one word. The writer cannot vote on his own answer, and a vote
-- cannot be cast once the vote has closed. Voting again replaces the earlier
-- vote, and the last vote on the last word closes the vote by itself.
create or replace function public.cast_vote(
  p_round_id uuid,
  p_answer_id uuid,
  p_category text,
  p_vote boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_writer uuid;
  v_closed timestamptz;
  v_room_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select pa.user_id
  into v_writer
  from public.player_answers pa
  where pa.id = p_answer_id
    and pa.round_id = p_round_id;

  if not found then
    raise exception 'Answer not found in this round';
  end if;

  select gr.votes_closed_at, gs.room_id
  into v_closed, v_room_id
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id
  where gr.id = p_round_id;

  if not found then
    raise exception 'Round not found';
  end if;

  if v_closed is not null then
    raise exception 'The vote on this round is closed';
  end if;

  if not public.is_room_member(v_room_id) then
    raise exception 'Only players in the room can vote';
  end if;

  if v_writer = v_uid then
    raise exception 'A player cannot vote on his own answer';
  end if;

  insert into public.answer_votes (round_id, answer_id, category, voter_id, vote)
  values (p_round_id, p_answer_id, p_category, v_uid, p_vote)
  on conflict (answer_id, category, voter_id)
  do update set vote = excluded.vote, created_at = now();

  perform public.resolve_round_votes(p_round_id, false);

  return public.round_vote_status(p_round_id);
end;
$$;

-- Close the vote and settle the round. A word is accepted when the yes votes are
-- at least the no votes, so a tie is accepted and a word nobody voted on is
-- accepted too: a quiet room must not cost a player his points. Accepted words
-- join the dictionary, then the round is scored again with them in it.
--
-- Idempotent: a round whose vote is closed is left alone. It closes by itself
-- once every player in the room has voted on every word; p_force lets the host
-- close it early, for a player who has left the screen or the room.
create or replace function public.resolve_round_votes(
  p_round_id uuid,
  p_force boolean default false
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_closed timestamptz;
  v_room_id uuid;
  v_language text;
  v_doubtful integer;
  v_pending integer;
  v_host uuid;
begin
  select gr.votes_closed_at,
         gs.room_id,
         public.bus_round_language(gr.payload->>'letter')
  into v_closed, v_room_id, v_language
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id
  where gr.id = p_round_id;

  if not found then
    raise exception 'Round not found';
  end if;

  if v_closed is not null then
    return false;
  end if;

  select count(*)::integer into v_doubtful
  from public.round_doubtful_answers(p_round_id);

  if v_doubtful = 0 then
    update public.game_rounds
    set votes_closed_at = now()
    where id = p_round_id
      and votes_closed_at is null;

    return true;
  end if;

  if p_force then
    select r.host_id into v_host
    from public.rooms r
    where r.id = v_room_id;

    if v_uid is distinct from v_host then
      raise exception 'Only the host can close the vote early';
    end if;
  else
    select count(distinct rp.user_id)::integer into v_pending
    from public.round_voters(p_round_id) rp
    where exists (
      select 1
      from public.round_doubtful_answers(p_round_id) d
      where d.user_id <> rp.user_id
        and not exists (
          select 1
          from public.answer_votes av
          where av.answer_id = d.answer_id
            and av.category = d.category
            and av.voter_id = rp.user_id
        )
    );

    if coalesce(v_pending, 0) > 0 then
      return false;
    end if;
  end if;

  with decided as (
    select
      d.category,
      d.word,
      min(d.answer) as answer
    from (
      select
        a.category,
        a.word,
        a.answer,
        a.answer_id
      from public.bus_round_answers(p_round_id) a
      where a.usable
        and a.letter_ok
        and a.covered
        and not a.known
    ) d
    where (
      select count(*)
      from public.answer_votes av
      where av.answer_id = d.answer_id
        and av.category = d.category
        and av.vote
    ) >= (
      select count(*)
      from public.answer_votes av
      where av.answer_id = d.answer_id
        and av.category = d.category
        and not av.vote
    )
    group by d.category, d.word
  )
  insert into public.dictionary_entries (language, category, word, normalized, source)
  select v_language, decided.category, decided.answer, decided.word, 'vote'
  from decided
  on conflict (language, category, normalized) do nothing;

  update public.game_rounds
  set votes_closed_at = now()
  where id = p_round_id
    and votes_closed_at is null;

  -- The accepted words are in the dictionary now, so the answers that were held
  -- at zero are scored again and get what they were owed.
  perform public.calculate_bus_round_scores(p_round_id);

  return true;
end;
$$;
