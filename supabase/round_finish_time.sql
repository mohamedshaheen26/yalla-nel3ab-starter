-- When a player is done with a round, stamped by the server.
--
-- The only per-player time we had was submitted_at, which the browser writes
-- from the device clock and refreshes on every autosave, so it cannot say who
-- finished first. finished_at is written once by the server the first time the
-- player taps "خلصت", and never moves after that. A round's results then rank by
-- points and, when two players are level, by who finished first.
--
-- A player who never taps keeps whatever was saved when the round ends and has
-- no finished_at, so a tie against him is lost. A room that ends its rounds by
-- the bus button ends the round as soon as every player in it has tapped.
--
-- Safe to run again: add-if-not-exists and create-or-replace.

alter table public.player_answers
  add column if not exists finished_at timestamptz;

create or replace function public.finish_my_round(p_round_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_room_id uuid;
  v_ended_at timestamptz;
  v_finished_at timestamptz;
  v_players int;
  v_finished int;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select gs.room_id, gr.ended_at
  into v_room_id, v_ended_at
  from public.game_rounds gr
  join public.game_sessions gs on gs.id = gr.session_id
  where gr.id = p_round_id;

  if not found then
    raise exception 'Round not found';
  end if;

  if not public.is_room_member(v_room_id) then
    raise exception 'Only players in the room can finish its round';
  end if;

  if v_ended_at is not null then
    raise exception 'Round already ended';
  end if;

  -- A player who has not written anything yet has no row, so one is made here.
  -- The first tap is the one that counts: a later tap keeps the earlier time.
  insert into public.player_answers (round_id, user_id, answer_payload, finished_at)
  values (p_round_id, v_user_id, '{}'::jsonb, now())
  on conflict (round_id, user_id) do update
    set finished_at = coalesce(player_answers.finished_at, now())
  returning finished_at into v_finished_at;

  -- The round is over once every player in the room has finished, so a room
  -- that ends on the bus does not need anyone to press it.
  select count(*), count(*) filter (where pa.finished_at is not null)
  into v_players, v_finished
  from public.room_players rp
  left join public.player_answers pa
    on pa.round_id = p_round_id and pa.user_id = rp.user_id
  where rp.room_id = v_room_id;

  if v_players > 0 and v_finished >= v_players then
    update public.game_rounds
    set ended_at = now()
    where id = p_round_id
      and ended_at is null;
  end if;

  return v_finished_at;
end;
$function$;

revoke all on function public.finish_my_round(uuid) from public;
grant execute on function public.finish_my_round(uuid) to authenticated;
