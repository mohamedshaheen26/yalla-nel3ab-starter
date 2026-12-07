-- Watching a round that is being played ("شاهد جولة مباشرة").
-- Run this once in the Supabase SQL editor.
--
-- Nothing new is stored: these two functions read the rounds that are running
-- right now. They are security definer because a spectator is not a member of
-- the room and the table policies only let members read a room's rows.
--
-- What a spectator can see is deliberately narrow: the room code, the round
-- number, the letter, how long is left, and per player a name and how many
-- boxes they filled. No answer text ever leaves the table this way.
--
-- Safe to run on a live database: it only adds two functions and one index.

create index if not exists game_rounds_live_idx
  on public.game_rounds (started_at desc)
  where ended_at is null;

-- The list of rounds anyone may watch: public rooms only, so a private room's
-- code is never handed out by a list.
create or replace function public.list_live_rounds(p_limit int default 20)
returns table (
  round_id uuid,
  room_code text,
  game_type text,
  round_number int,
  letter text,
  started_at timestamptz,
  seconds_left int,
  players_count int
)
language sql
stable
security definer
set search_path to ''
as $function$
  select
    gr.id,
    r.code,
    r.game_type::text,
    gr.round_number,
    upper(coalesce(gr.payload ->> 'letter', '')),
    gr.started_at,
    greatest(
      0,
      (
        case
          when gr.payload ->> 'duration_seconds' ~ '^[0-9]{1,4}$'
            then (gr.payload ->> 'duration_seconds')::int
          else 60
        end
      ) - floor(extract(epoch from (now() - gr.started_at)))::int
    ),
    (select count(*)::int from public.room_players rp where rp.room_id = r.id)
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id and gs.status = 'active'
  join public.rooms r on r.id = gs.room_id
  where gr.ended_at is null
    and r.status = 'playing'
    and r.is_private = false
  order by gr.started_at desc
  limit greatest(1, least(coalesce(p_limit, 20), 50));
$function$;

-- One round by its room code: the code is the invite, so this one works for a
-- private room too, but it still shows counts and names only.
create or replace function public.get_live_round(p_code text)
returns table (
  round_id uuid,
  room_id uuid,
  room_code text,
  game_type text,
  round_number int,
  letter text,
  started_at timestamptz,
  seconds_left int,
  players jsonb
)
language sql
stable
security definer
set search_path to ''
as $function$
  select
    gr.id,
    r.id,
    r.code,
    r.game_type::text,
    gr.round_number,
    upper(coalesce(gr.payload ->> 'letter', '')),
    gr.started_at,
    greatest(
      0,
      (
        case
          when gr.payload ->> 'duration_seconds' ~ '^[0-9]{1,4}$'
            then (gr.payload ->> 'duration_seconds')::int
          else 60
        end
      ) - floor(extract(epoch from (now() - gr.started_at)))::int
    ),
    coalesce(
      (
        select jsonb_agg(
                 jsonb_build_object(
                   'name', rp.display_name,
                   'filled', coalesce(filled.count, 0)
                 )
                 order by rp.joined_at
               )
        from public.room_players rp
        left join lateral (
          select count(*)::int as count
          from public.player_answers pa
          cross join lateral jsonb_each_text(pa.answer_payload) as answer(key, value)
          where pa.round_id = gr.id
            and pa.user_id = rp.user_id
            and trim(answer.value) <> ''
        ) as filled on true
        where rp.room_id = r.id
      ),
      '[]'::jsonb
    )
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id and gs.status = 'active'
  join public.rooms r on r.id = gs.room_id
  where gr.ended_at is null
    and upper(trim(r.code)) = upper(trim(p_code))
  order by gr.round_number desc
  limit 1;
$function$;

grant execute on function public.list_live_rounds(int) to authenticated;
grant execute on function public.get_live_round(text) to authenticated;
