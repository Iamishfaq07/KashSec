-- One explicitly published snapshot per user. Only the scoped RPCs are public.
create table public.portfolio_shares (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  snapshot jsonb not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.portfolio_reports (
  share_id uuid not null references public.portfolio_shares(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('privacy', 'abuse', 'other')),
  created_at timestamptz not null default now(),
  primary key (share_id, reporter_id)
);
alter table public.portfolio_shares enable row level security;
alter table public.portfolio_reports enable row level security;
revoke all on public.portfolio_shares, public.portfolio_reports from public, anon, authenticated;

create function public.portfolio_publish(p_snapshot jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  viewer uuid := auth.uid();
  item jsonb;
  share uuid;
  body text := '';
begin
  if viewer is null then raise exception 'Sign in to publish' using errcode = '42501'; end if;
  if p_snapshot is null or jsonb_typeof(p_snapshot) <> 'object' or octet_length(p_snapshot::text) > 20000 then
    raise exception 'Invalid portfolio snapshot' using errcode = '22023';
  end if;
  if (p_snapshot - array['handle','repository','entries']) <> '{}'::jsonb or
     jsonb_typeof(p_snapshot->'handle') is distinct from 'string' or
     (p_snapshot->>'handle') !~ '^[A-Za-z0-9][A-Za-z0-9 _-]{0,31}$' or
     jsonb_typeof(p_snapshot->'repository') is distinct from 'string' or
     length(p_snapshot->>'repository') > 140 or
     ((p_snapshot->>'repository') <> '' and (p_snapshot->>'repository') !~ '^https://(github[.]com|gitlab[.]com)/[A-Za-z0-9_-]+/[A-Za-z0-9_-][A-Za-z0-9._-]*$') or
     jsonb_typeof(p_snapshot->'entries') is distinct from 'array' then
    raise exception 'Invalid portfolio fields' using errcode = '22023';
  end if;
  if jsonb_array_length(p_snapshot->'entries') not between 1 and 6 then
    raise exception 'Select one to six entries' using errcode = '22023';
  end if;
  for item in select value from jsonb_array_elements(p_snapshot->'entries') loop
    if jsonb_typeof(item) <> 'object' or (item - array['title','evidence','text']) <> '{}'::jsonb or
       jsonb_typeof(item->'title') is distinct from 'string' or length(btrim(item->>'title')) not between 1 and 180 or
       jsonb_typeof(item->'evidence') is distinct from 'string' or (item->>'evidence') not in (
         'Self-reported reading', 'Local practice attempted', 'Local fixture passed',
         'Self-reported skill', 'Learner-authored case note', 'Learner-supplied artifact') or
       jsonb_typeof(item->'text') is distinct from 'string' or length(btrim(item->>'text')) not between 1 and 2500 then
      raise exception 'Invalid portfolio entry' using errcode = '22023';
    end if;
    body := body || E'\n' || (item->>'title') || E'\n' || (item->>'text');
  end loop;
  if body ~* '([[:alnum:]._%+-]+@[[:alnum:].-]+[.][[:alpha:]]{2,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|eyJ[A-Za-z0-9_-]+[.]eyJ[A-Za-z0-9_-]+[.][A-Za-z0-9_-]+)' then
    raise exception 'Remove email addresses or possible credentials' using errcode = '22023';
  end if;
  insert into public.portfolio_shares(owner_id, snapshot) values (viewer, p_snapshot)
    on conflict (owner_id) do nothing returning id into share;
  if share is null then raise exception 'Revoke your existing link first' using errcode = '23505'; end if;
  return share;
end;
$$;

create function public.portfolio_mine() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', id, 'hidden', hidden)
  from public.portfolio_shares where owner_id = auth.uid();
$$;

create function public.portfolio_view(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select snapshot from public.portfolio_shares where id = p_id and not hidden;
$$;

create function public.portfolio_revoke(p_id uuid) returns boolean
language sql security definer set search_path = '' as $$
  with removed as (
    delete from public.portfolio_shares where id = p_id and owner_id = auth.uid() returning id
  )
  select exists (select from removed);
$$;

create function public.portfolio_report(p_id uuid, p_reason text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare viewer uuid := auth.uid();
begin
  if viewer is null then raise exception 'Sign in to report' using errcode = '42501'; end if;
  if p_reason is null or p_reason not in ('privacy', 'abuse', 'other') then
    raise exception 'Invalid report category' using errcode = '22023';
  end if;
  if not exists (select from public.portfolio_shares where id = p_id and not hidden) then return false; end if;
  insert into public.portfolio_reports(share_id, reporter_id, reason)
    values (p_id, viewer, p_reason)
    on conflict (share_id, reporter_id) do nothing;
  return true;
exception
  when foreign_key_violation then return false;
end;
$$;

revoke execute on function public.portfolio_publish(jsonb), public.portfolio_mine(),
  public.portfolio_view(uuid), public.portfolio_revoke(uuid), public.portfolio_report(uuid,text)
  from public, anon, authenticated;
grant execute on function public.portfolio_view(uuid) to anon, authenticated;
grant execute on function public.portfolio_publish(jsonb), public.portfolio_mine(),
  public.portfolio_revoke(uuid), public.portfolio_report(uuid,text) to authenticated;
