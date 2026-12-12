-- Run after draw_guess.sql, draw_auto_advance.sql, and draw_words.sql.
begin;

alter table public.rooms
  add column if not exists draw_categories text[] not null
  default array['animals', 'fruits_veg', 'objects', 'transport', 'nature', 'food', 'sport']::text[]
  check (
    cardinality(draw_categories) > 0
    and draw_categories <@ array['animals', 'fruits_veg', 'objects', 'transport', 'nature', 'food', 'sport']::text[]
  );

create or replace function public.set_room_draw_categories(p_room_id uuid, p_categories text[])
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_categories text[];
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_room from public.rooms where id = p_room_id for update;
  if not found or v_room.host_id is distinct from v_uid then
    raise exception 'Only the host can change the room settings';
  end if;
  if v_room.game_type <> 'draw_guess' or v_room.status <> 'waiting' then
    raise exception 'Drawing categories can only change in a waiting draw room';
  end if;

  if coalesce(cardinality(p_categories), 0) = 0 or exists (
    select 1 from unnest(p_categories) as c(id)
    where not exists (select 1 from public.draw_words w where w.category = c.id)
  ) then
    raise exception 'Pick at least one drawing category with words';
  end if;

  select array_agg(distinct c.id order by c.id) into v_categories
  from unnest(p_categories) as c(id);

  update public.rooms set draw_categories = v_categories where id = p_room_id;
end;
$function$;

revoke execute on function public.set_room_draw_categories(uuid, text[]) from public, anon;
grant execute on function public.set_room_draw_categories(uuid, text[]) to authenticated;

-- Start, auto-advance and swap already ask this function which categories are
-- selected. Keep the same signature and read the draw-only choices instead.
create or replace function public.draw_categories_available(p_room_id uuid)
returns table (category text, words bigint, custom boolean)
language sql
stable
security definer
set search_path = ''
as $function$
  select c.id, count(w.id), false
  from public.rooms r
  cross join lateral unnest(r.draw_categories) as c(id)
  left join public.draw_words w on w.category = c.id
  where r.id = p_room_id and r.game_type = 'draw_guess'
  group by c.id;
$function$;

-- All seven counts are available to the lobby, even for unchecked categories.
-- Keep the actual dealer internal: the round RPCs return candidates only to the
-- player allowed to see them.
create or replace function public.draw_deal_words(
  p_session_id uuid,
  p_language text,
  p_categories text[],
  p_count int
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $function$
declare
  v_candidates jsonb := '[]'::jsonb;
  v_taken text[] := array[]::text[];
  v_word text;
  v_norm text;
  v_cat text;
  v_i int;
begin
  for v_i in 1..greatest(coalesce(p_count, 2), 1) loop
    select d.word, d.normalized, d.category
    into v_word, v_norm, v_cat
    from (
      select w.category, translated.word, public.normalize_word(translated.word, p_language) as normalized
      from public.draw_words w
      cross join lateral (values (case when p_language = 'en' then w.word_en else w.word_ar end)) as translated(word)
      where w.category = any (p_categories)
    ) d
    where d.normalized is not null
      and not (d.normalized = any (v_taken))
      and not exists (
        select 1
        from public.draw_rounds dr
        join public.game_rounds gr on gr.id = dr.round_id
        where gr.session_id = p_session_id
          and (
            dr.normalized_word = d.normalized
            or exists (
              select 1 from jsonb_array_elements(dr.candidates) e
              where e ->> 'normalized' = d.normalized
            )
          )
      )
    order by random()
    limit 1;

    exit when not found;

    v_taken := v_taken || v_norm;
    v_candidates := v_candidates || jsonb_build_object(
      'word', v_word,
      'normalized', v_norm,
      'category', v_cat
    );
  end loop;

  return v_candidates;
end;
$function$;

revoke execute on function public.draw_deal_words(uuid, text, text[], int) from public, anon, authenticated;

commit;
