-- The vote screen watches the votes as they arrive, so it can say how many
-- players are still voting and move everyone on the moment the vote closes.
--
-- answer_votes was made in the SQL editor and never added to the realtime
-- publication. A subscription to a table that is not published is refused
-- ("Unable to subscribe to changes with given parameters. Please check Realtime
-- is enabled for the given connect parameters"), and the refusal takes the whole
-- channel down with it, so the round's own updates stop arriving on that screen
-- too. A player who had nothing to vote on - every doubtful word in the round
-- was his own - then sat on the vote screen while everyone else moved on to the
-- results, because his screen was never told the vote had closed.
--
-- Run this once in the Supabase SQL editor. Safe to run again.

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'answer_votes'
  ) then
    alter publication supabase_realtime add table public.answer_votes;
  end if;
end $$;

-- Realtime checks a row-level policy before it sends an event, and for an
-- updated or deleted row it needs the whole old row to do that. A changed vote
-- is an update, so without this the tally would stop moving when a player
-- changes his mind.
alter table public.answer_votes replica identity full;
