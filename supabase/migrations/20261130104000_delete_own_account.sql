-- KashSec uses Supabase Auth without Storage objects. Foreign keys handle its
-- cloud progress, ratings, leaderboard, shares, and per-account reports.
create function public.kashsec_delete_my_account(p_confirmation text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
  session_claim text := auth.jwt()->>'session_id';
  cutoff timestamptz := clock_timestamp() - interval '10 minutes';
begin
  if p_confirmation is distinct from 'DELETE' then
    raise exception 'Confirm deletion explicitly' using errcode = '22023';
  end if;
  if viewer is null or session_claim is null or session_claim !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
    raise exception 'A recent sign-in is required' using errcode = '42501';
  end if;
  if not exists (
    select 1 from auth.sessions
    where id = session_claim::uuid and user_id = viewer and created_at >= cutoff
  ) then
    raise exception 'A recent sign-in is required' using errcode = '42501';
  end if;
  delete from auth.users where id = viewer;
  return found;
end;
$$;

revoke execute on function public.kashsec_delete_my_account(text) from public, anon, authenticated;
grant execute on function public.kashsec_delete_my_account(text) to authenticated;
