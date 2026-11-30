# Optional: turn on cloud sync (Supabase)

By default, KashSec Academy tracks your progress, bookmarks, notes, and
quiz scores entirely in your browser's `localStorage` — no account, no
server, no setup. This guide is only for turning on the **optional**
"sign in to sync across devices" feature. Skip it entirely and the site
works exactly as it does today.

Everything below is free on Supabase's permanent free tier.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign up (free).
2. Click **New project**. Pick any name/region, set a database password
   (save it somewhere — you won't need it for this setup, but it's good
   practice), and wait ~2 minutes for it to provision.

## 2. Create the database table

In your project, open **SQL Editor** (left sidebar) → **New query**, paste
the block below, and click **Run**.

```sql
create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

create policy "Users can view their own state"
  on public.user_state for select
  using (auth.uid() = user_id);

create policy "Users can insert their own state"
  on public.user_state for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own state"
  on public.user_state for update
  using (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists user_state_updated_at on public.user_state;
create trigger user_state_updated_at
  before update on public.user_state
  for each row execute function public.set_updated_at();
```

This creates one row per signed-in user, storing their entire progress
blob as JSON, with Row Level Security so a user can only ever read or
write their own row — nobody, including you as the project owner via the
public API, can see another user's data through the anon key.

## 3. Configure the redirect URL

Magic-link emails and Google sign-in both redirect back to your site, so
Supabase needs to know it's allowed.

1. **Authentication → URL Configuration**.
2. Set **Site URL** to your deployed site, e.g.
   `https://kashsec.com/`
3. Under **Redirect URLs**, add the same URL again (and
   `http://localhost:8000/` too, if you want magic links to work while
   testing locally).

## 4. Enable email sign-in (magic link)

**Authentication → Providers → Email** should already be enabled by
default — that's all you need for magic-link sign-in. No further setup.

## 5. Enable Google sign-in (optional — can skip and add later)

Google login needs a Google Cloud OAuth app in addition to the Supabase
toggle:

1. Go to [console.cloud.google.com](https://console.cloud.google.com),
   create a project (or use an existing one).
2. **APIs & Services → OAuth consent screen** — set it up for "External"
   users, fill in the required fields (app name, support email).
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**,
   application type **Web application**.
4. In Supabase, go to **Authentication → Providers → Google** and copy the
   **Callback URL** shown there.
5. Paste that callback URL into the Google OAuth client's
   **Authorized redirect URIs**, save, then copy the Google **Client ID**
   and **Client Secret** into the matching fields in Supabase's Google
   provider settings, and toggle it on.

If you'd rather skip this for now, magic-link sign-in works completely
on its own — the "Continue with Google" button will just show an error
if someone clicks it before this step is done.

## 6. Get your API keys

**Project Settings → API**. You need two values:

- **Project URL** (looks like `https://xxxxx.supabase.co`)
- **anon public** key (a long string — this is meant to be public;
  it's safe to ship in client-side code because Row Level Security
  is what actually protects the data, not secrecy of this key)

## 7. Wire it into the site

Open `sync.js` and fill in the two constants at the top:

```js
const SUPABASE_URL = 'https://xxxxx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOi...';
```

That's it — commit and deploy. The "Sign in" link appears in the nav
automatically once these two values are non-empty; it stays hidden
otherwise. Everyone who doesn't sign in keeps using the site exactly as
before, purely offline.

## 8. Optional: community leaderboard

The Progress hub has an opt-in "join the leaderboard" toggle that shows a
public top-10 of lessons completed, by display name. It's off until you
run this SQL — until then the leaderboard section just doesn't render
(the site detects the missing table and hides it, no error shown to
visitors).

```sql
create table if not exists public.leaderboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  lessons_done int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.leaderboard enable row level security;

create policy "Anyone can view the leaderboard"
  on public.leaderboard for select
  using (true);

create policy "Users can insert their own leaderboard row"
  on public.leaderboard for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own leaderboard row"
  on public.leaderboard for update
  using (auth.uid() = user_id);

create policy "Users can delete their own leaderboard row"
  on public.leaderboard for delete
  using (auth.uid() = user_id);
```

Note this table is intentionally public-readable (`display_name` and
`lessons_done` only) since that's the whole point of a leaderboard —
nobody's email, notes, or other progress details are ever in it, and a
user only appears here at all if they explicitly opt in.

## 9. Optional: lesson feedback (👍 / 👎)

Every lesson has a helpful / not-helpful control. Without this table those
ratings only ever live in the reader's own browser — which means **you can
never see them**, and the feature is decoration. Run this to make the
signal reach you.

```sql
create table if not exists public.lesson_ratings (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_key text not null,
  rating text not null check (rating in ('up','down')),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_key)
);

alter table public.lesson_ratings enable row level security;

-- Readers can only ever see and change their own rating. There is no
-- public read policy: individual votes stay private, and you read the
-- aggregate as the project owner via the SQL editor below.
create policy "Users manage their own lesson ratings"
  on public.lesson_ratings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

### Reading the results

In **SQL Editor**, this gives you the lessons most in need of a rewrite —
worst ratio first, ignoring lessons with too little feedback to mean
anything:

```sql
select
  lesson_key,
  count(*) filter (where rating = 'up')   as helpful,
  count(*) filter (where rating = 'down') as not_helpful,
  round(100.0 * count(*) filter (where rating = 'down') / count(*), 1) as pct_negative
from public.lesson_ratings
group by lesson_key
having count(*) >= 5
order by pct_negative desc, not_helpful desc;
```

`lesson_key` is `pathId/subId`, so `11-web-security/xss` maps to
`course/11-web-security/xss.md`.

Two honest caveats: ratings only reach this table for readers who are
**signed in** (anonymous visitors still rate, but it stays on their
device), and a `having count(*) >= 5` floor exists because three votes
tell you nothing. Expect this to be useful only once you have real
traffic.

## How merging works

When someone signs in for the first time on a given browser, the app
merges local progress with whatever's already stored for their account
(if anything) — it's a **union**, not an overwrite, so nothing gets
silently discarded: completed lessons, bookmarks, notes, and unlocked
achievements from both sides are combined, and for quiz scores it keeps
whichever attempt scored higher. After that, changes sync to the cloud
automatically in the background (debounced ~1 second) every time
progress changes.

## 10. Optional portfolio publishing

Run the [portfolio migration](supabase/migrations/20261128230000_portfolio.sql) in
a staging project first. It enables five scoped API functions. Direct table
access is denied to anonymous and signed-in site roles. Validate with two
test accounts before applying the same migration to the production project.
The Skill Record reports unavailable publishing when the migration is absent.
Private exports continue to work.

A signed-in learner can publish one reviewed snapshot under an alias. An
anonymous visitor can read a snapshot only with its generated link. Learners
can revoke their own link and publish a replacement. They can request account
deletion through the contact page. Once an administrator deletes their
Supabase account, foreign keys remove their published snapshot and reports.
Local progress copies remain under the learner's control.

Signed-in visitors can submit one report per snapshot. Review reports in the
Supabase table editor with administrative access. To take down a snapshot
while reviewing a report, set its `hidden` column to `true`. That immediately
blocks new reads by link. The owner can still revoke it. Inspect or delete
reports through administrative access. Revocation deletes reports tied to
that snapshot. Saved copies outside KashSec are outside the reach of these
controls.

Run `npm run test:portfolio-db` to exercise the migration against a disposable
PostgreSQL instance. `npm run test:studio-ui` exercises the browser workflow
with local API fixtures.

For an integration check without a hosted project, run `npm run test:portfolio-staging`
with Docker available. The test starts disposable PostgreSQL 16, GoTrue
and PostgREST services on an isolated local network. It uses randomly
generated test credentials, creates two synthetic accounts, makes real
portfolio RPC requests, and removes the temporary services afterward.
Hosted staging still needs the production project's own gateway, SMTP
and moderation configuration checks.

## 11. Self-service deletion and browser ownership

Apply the [account deletion migration](supabase/migrations/20261130104000_delete_own_account.sql)
on staging after the portfolio migration. The account menu requires the word
`DELETE` and a Supabase session created within the last 10 minutes. When the
server confirms deletion, KashSec signs out that session. The migration is
scoped to the caller and relies on the foreign keys in this guide to remove
cloud progress, feedback, leaderboard entries, portfolio snapshots and
reports. Verify any additional tables and Storage ownership in the staging
project before enabling it in production.

Browser-local progress stays on its device. Once cloud progress has synced,
the browser record is associated with that account. Switching accounts
pauses progress sync for that record. Use a separate browser profile for a
different account. This association is separate from the portable backup
so that a learner can still choose where to import a backup.

The local integration test also checks rejection of stale sessions and
verifies that deleting an account leaves a second account intact.
