-- Prints the definitions the app depends on, as the live database holds them.
-- Run it in the Supabase SQL editor and the output is the exact text, so a repo
-- file can be made identical to it instead of only equivalent.
select p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'start_room', 'start_bus_round', 'start_next_bus_round', 'finish_bus_round',
    'set_room_ready', 'calculate_bus_round_scores', 'on_bus_round_finished',
    'bus_letter_of'
  )
order by p.proname;

select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'player_answers'
order by ordinal_position;

select polname as policy, polcmd as command,
       pg_get_expr(polqual, polrelid) as using_expression,
       pg_get_expr(polwithcheck, polrelid) as with_check_expression
from pg_policy
where polrelid = 'public.player_answers'::regclass;
