-- Museum of AI Slop: voting backend for Supabase.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run.

create table if not exists public.votes (
  video_id   text        not null check (video_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  voter      text        not null,
  created_at timestamptz not null default now(),
  primary key (video_id, voter)
);
create index if not exists votes_voter_time on public.votes (voter, created_at);

-- Nobody touches the table directly; everything goes through the two functions below.
alter table public.votes enable row level security;
revoke all on public.votes from anon, authenticated;

-- Who is voting: a salted hash of the visitor's IP address, so the raw IP is never stored.
-- Falls back to the browser's random id only if Supabase gives no IP.
create or replace function public._voter_key(client_id text)
returns text language plpgsql stable as $$
declare
  ip text := split_part(coalesce(
    nullif(current_setting('request.headers', true), '')::json->>'cf-connecting-ip',
    nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for',
    ''), ',', 1);
begin
  if ip <> '' then
    return 'ip:' || md5('ai-slop-museum:' || trim(ip));
  end if;
  return 'cid:' || md5('ai-slop-museum:' || left(coalesce(client_id, ''), 64));
end $$;

-- One vote per video per visitor; at most 60 votes per visitor per hour.
-- Calling it again on a video you already voted for removes your vote (toggle).
create or replace function public.cast_vote(vid text, client_id text default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  me text := public._voter_key(client_id);
  voted boolean;
begin
  if vid is null or vid !~ '^[A-Za-z0-9_-]{1,80}$' then
    raise exception 'bad video id';
  end if;
  if exists (select 1 from votes where video_id = vid and voter = me) then
    delete from votes where video_id = vid and voter = me;
    voted := false;
  else
    if (select count(*) from votes where voter = me and created_at > now() - interval '1 hour') >= 60 then
      raise exception 'too many votes, try again later';
    end if;
    insert into votes (video_id, voter) values (vid, me);
    voted := true;
  end if;
  return json_build_object('voted', voted,
    'votes', (select count(*) from votes where video_id = vid));
end $$;

-- Live tallies, plus which videos the current visitor has voted for.
create or replace function public.get_tallies(client_id text default null)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'tallies', coalesce((select json_object_agg(video_id, n)
                         from (select video_id, count(*) n from votes group by video_id) t), '{}'::json),
    'mine', coalesce((select json_agg(video_id) from votes
                      where voter = public._voter_key(client_id)), '[]'::json));
$$;

revoke all on function public._voter_key(text) from public, anon, authenticated;
grant execute on function public.cast_vote(text, text) to anon, authenticated;
grant execute on function public.get_tallies(text) to anon, authenticated;
