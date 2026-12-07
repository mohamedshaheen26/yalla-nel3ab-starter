-- The avatar a player picks lives on their account, and every account gets a
-- profile row with a name and an avatar.
--
-- Run this once, in the Supabase SQL editor, after schema.sql and after any
-- other file that recreates handle_new_user. It is safe to run again: every
-- step checks what is already there.

-- 1. The column. The picked avatar is one of the app's four keys, not a URL.
alter table public.profiles
  add column if not exists avatar_key text;

-- The app saves the pick as the player. The other columns keep their existing
-- grant, so this one is granted on its own.
grant update (avatar_key) on public.profiles to authenticated;

-- A signed-in player may create their own row when it is missing, which is what
-- repairs an account made before the trigger below existed.
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles
  for insert to authenticated
  with check (auth.uid() = id);

grant insert (id, display_name, avatar_key) on public.profiles to authenticated;

-- 2. One of the four avatars, picked from the id, so an account always gets the
-- same one and no profile shows an empty circle.
create or replace function public.default_avatar_key(p_id uuid)
returns text
language sql
immutable
as $$
  select 'avatar-' || (1 + (abs(hashtext(p_id::text)::bigint) % 4));
$$;

-- 3. A new account gets its row from here: the name it signed up with, the
-- picture its provider sent when there is one, and a default avatar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_key, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Guest'
    ),
    public.default_avatar_key(new.id),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 4. Rows that already exist get the same default avatar.
update public.profiles
set avatar_key = public.default_avatar_key(id),
    updated_at = now()
where avatar_key is null;

-- 5. Accounts with no row at all, made before the trigger existed, get one.
insert into public.profiles (id, display_name, avatar_key, avatar_url)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'display_name', ''),
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Guest'
  ),
  public.default_avatar_key(u.id),
  nullif(u.raw_user_meta_data ->> 'avatar_url', '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;
