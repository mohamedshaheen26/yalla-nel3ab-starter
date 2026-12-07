-- Guest names are "guest" followed by five digits, the same word in Arabic and in
-- English, because the name is data rather than copy.
--
-- The app writes that for every new guest (src/lib/guestName.ts). This file fixes
-- the ones created before it, and only those: the pattern matches the old
-- generated shape exactly, so a name a player chose himself is never touched.

update public.profiles
set display_name = 'guest' || lpad((abs(hashtext(id::text)) % 100000)::text, 5, '0')
where display_name ~ '^لاعب [0-9A-F]{4}$';

-- The room roster keeps its own copy of the name, taken when the player joined.
update public.room_players
set display_name = 'guest' || lpad((abs(hashtext(user_id::text)) % 100000)::text, 5, '0')
where display_name ~ '^لاعب [0-9A-F]{4}$';
