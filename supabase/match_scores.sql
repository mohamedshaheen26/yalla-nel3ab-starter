-- Every player's total for a finished match, kept on the match itself.
-- Run this once in the Supabase SQL editor, after close_room.sql.
--
-- The profile's "آخر المباريات" list shows the points a player scored in each
-- match. Those totals are summed from player_answers, which is a lot of work to
-- redo on every profile load, so they are stored on the session (the match) as
-- user_id -> points. Old sessions get a value the first time
-- backfill_match_totals() runs, which is why the column is additive and the
-- backfill is idempotent.
--
-- Safe to run on a live database: the column defaults to an empty object, so
-- existing rows read as "no totals yet" until the backfill fills them in.
-- New matches stay up to date on their own through the trigger below.

alter table public.game_sessions
  add column if not exists player_totals jsonb not null default '{}'::jsonb;

comment on column public.game_sessions.player_totals is
  'user_id -> total points in this match, filled by refresh_match_totals().';

-- The totals of one match, summed from the answers its players saved.
create or replace function public.match_totals_for(p_session_id uuid)
returns jsonb
language sql
stable
security definer
set search_path to ''
as $function$
  select coalesce(jsonb_object_agg(t.user_id::text, t.points), '{}'::jsonb)
  from (
    select pa.user_id, sum(coalesce(pa.score, 0))::int as points
    from public.game_rounds gr
    join public.player_answers pa on pa.round_id = gr.id
    where gr.session_id = p_session_id
    group by pa.user_id
  ) t;
$function$;

-- Recompute one match's totals and store them on the session.
create or replace function public.refresh_match_totals(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select gs.room_id
  into v_room_id
  from public.game_sessions gs
  where gs.id = p_session_id;

  if not found then
    raise exception 'Match not found';
  end if;

  if not public.is_room_member(v_room_id) then
    raise exception 'Only players in the room can refresh its totals';
  end if;

  update public.game_sessions
  set player_totals = public.match_totals_for(p_session_id)
  where id = p_session_id;
end;
$function$;

-- Keep the stored totals in step with the answers, whatever client writes them.
create or replace function public.sync_match_totals()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_session_id uuid;
begin
  select gr.session_id
  into v_session_id
  from public.game_rounds gr
  where gr.id = coalesce(new.round_id, old.round_id);

  if v_session_id is not null then
    update public.game_sessions
    set player_totals = public.match_totals_for(v_session_id)
    where id = v_session_id;
  end if;

  return null;
end;
$function$;

drop trigger if exists player_answers_sync_match_totals on public.player_answers;

create trigger player_answers_sync_match_totals
after insert or update or delete on public.player_answers
for each row execute function public.sync_match_totals();

-- Fill in the totals for matches played before this migration. Safe to run more
-- than once: it only touches matches whose totals are still empty.
create or replace function public.backfill_match_totals()
returns int
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_session_id uuid;
  v_totals jsonb;
  v_count int := 0;
begin
  for v_session_id in
    select gs.id
    from public.game_sessions gs
    where gs.player_totals = '{}'::jsonb
  loop
    v_totals := public.match_totals_for(v_session_id);

    if v_totals <> '{}'::jsonb then
      update public.game_sessions
      set player_totals = v_totals
      where id = v_session_id;

      v_count := v_count + 1;
    end if;
  end loop;

  return v_count;
end;
$function$;

grant execute on function public.match_totals_for(uuid) to authenticated;
grant execute on function public.refresh_match_totals(uuid) to authenticated;
grant execute on function public.backfill_match_totals() to authenticated;
