/* Optional integration test. Uses disposable local Docker containers, synthetic
   accounts and an isolated database. It never connects to a hosted project. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

const suffix = randomBytes(4).toString('hex');
const network = `kashsec-portfolio-${suffix}`;
const password = randomBytes(18).toString('hex');
const signingKey = randomBytes(32).toString('hex');
const docker = (args, input) => execFileSync('docker', args, { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const containers = [];
function start(name, image, variables) {
  const id = network + '-' + name;
  docker(['run', '--detach', '--name', id, '--network', network, '--network-alias', name,
    ...(name === 'pg' ? ['--tmpfs', '/var/lib/postgresql/data:rw,size=256m'] : []),
    ...Object.entries(variables).flatMap(([key, value]) => ['-e', `${key}=${value}`]), image]);
  containers.push(id);
  return id;
}
const pg = (id, sql) => docker(['exec', '-i', id, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'], sql);
async function ready(check, service) {
  const container = service && network + '-' + service;
  let last;
  for (let attempt = 0; attempt < 50; attempt++) {
    if (container && docker(['inspect', '--format', '{{.State.Running}}', container]) !== 'true') {
      throw Error(service + ' exited during startup.');
    }
    try { if (await check()) return; } catch (error) { last = error; }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  throw Error('Local portfolio service did not start.', { cause: last });
}
function request(url, body, token) {
  const args = ['run', '--rm', '--network', network, 'curlimages/curl:8.14.1',
    '-sS', '--noproxy', '*', '--max-time', '5', '-w', '\n%{http_code}'];
  if (token) args.push('-H', 'Authorization: Bearer ' + token);
  if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data', JSON.stringify(body));
  const response = docker([...args, url]);
  const end = response.lastIndexOf('\n');
  return { status: Number(response.slice(end + 1)), json: JSON.parse(response.slice(0, end)) };
}

try {
  docker(['network', 'create', '--internal', network]);
  const db = start('pg', 'postgres:16-alpine', { POSTGRES_PASSWORD: password });
  await ready(() => docker(['exec', db, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres']).includes('accepting connections'));
  pg(db, `
    create schema auth;
    alter role postgres in database postgres set search_path = auth, public;
    create role anon nologin;
    create role authenticated nologin;
    create role authenticator noinherit login password '${password}';
    grant anon, authenticated to authenticator;
    create function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb)
    $$;
    create function auth.uid() returns uuid language sql stable as $$
      select (nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'sub')::uuid
    $$;
  `);
  start('auth', 'supabase/gotrue:v2.177.0', {
    GOTRUE_API_HOST: '0.0.0.0', GOTRUE_API_PORT: '9999', API_EXTERNAL_URL: 'http://localhost:9999',
    GOTRUE_SITE_URL: 'http://localhost:3000', GOTRUE_DB_DRIVER: 'postgres',
    GOTRUE_DB_DATABASE_URL: `postgres://postgres:${password}@pg/postgres?sslmode=disable`, GOTRUE_DB_NAMESPACE: 'auth',
    GOTRUE_JWT_SECRET: signingKey, GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated', GOTRUE_JWT_AUD: 'authenticated',
    GOTRUE_EXTERNAL_EMAIL_ENABLED: 'true', GOTRUE_MAILER_AUTOCONFIRM: 'true'
  });
  const auth = 'http://auth:9999';
  await ready(() => request(auth + '/health').status === 200, 'auth');
  pg(db, readFileSync(new URL('../supabase/migrations/20261128230000_portfolio.sql', import.meta.url), 'utf8'));
  pg(db, readFileSync(new URL('../supabase/migrations/20261130104000_delete_own_account.sql', import.meta.url), 'utf8'));
  pg(db, `
    create table public.user_state (user_id uuid primary key references auth.users(id) on delete cascade, state jsonb not null);
    grant select, insert, update on public.user_state to authenticated;
    alter table public.user_state enable row level security;
    create policy view_own on public.user_state for select using (auth.uid() = user_id);
    create policy insert_own on public.user_state for insert with check (auth.uid() = user_id);
    create policy update_own on public.user_state for update using (auth.uid() = user_id);
    grant usage on schema auth to authenticated;
  `);
  start('api', 'postgrest/postgrest:v12.2.12', {
    PGRST_DB_URI: `postgres://authenticator:${password}@pg/postgres`, PGRST_DB_SCHEMAS: 'public',
    PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: signingKey
  });
  const rest = 'http://api:3000';
  await ready(() => request(rest).status === 200, 'api');
  async function account(alias) {
    const result = await request(auth + '/signup', { email: `${alias}@example.test`, password: password + 'Aa1!' });
    assert.equal(result.status, 200, result.json.msg);
    assert.ok(result.json.access_token);
    return result.json.access_token;
  }
  const owner = await account('owner');
  const visitor = await account('reviewer');
  const call = (action, args, token) => request(rest + '/rpc/portfolio_' + action, args, token);
  const snapshot = { handle: 'Local fixture', repository: '', entries: [
    { title: 'Handoff', evidence: 'Learner-authored case note', text: 'A synthetic evidence note.' }
  ] };
  assert.equal((await call('publish', { p_snapshot: snapshot })).status, 401);
  const published = await call('publish', { p_snapshot: snapshot }, owner);
  assert.equal(published.status, 200, JSON.stringify(published.json));
  const share = published.json;
  assert.equal((await call('mine', {}, owner)).json.id, share);
  assert.equal((await call('mine', {}, visitor)).json, null);
  assert.equal((await call('revoke', { p_id: share }, visitor)).json, false);
  assert.deepEqual((await call('view', { p_id: share })).json, snapshot);
  assert.equal((await call('report', { p_id: share, p_reason: 'privacy' }, visitor)).json, true);
  assert.equal(pg(db, 'select count(*) from public.portfolio_reports'), '1');
  assert.equal((await call('revoke', { p_id: share }, owner)).json, true);
  assert.equal((await call('view', { p_id: share })).json, null);
  const remove = (confirmation, token) => request(rest + '/rpc/kashsec_delete_my_account', { p_confirmation: confirmation }, token);
  assert.equal((await remove('DELETE')).status, 401);
  assert.equal((await remove('no', owner)).status, 400);
  const active = await call('publish', { p_snapshot: snapshot }, owner);
  assert.equal(active.status, 200);
  pg(db, "insert into public.user_state select id, '{}'::jsonb from auth.users");
  const userId = token => JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).sub;
  assert.deepEqual((await request(rest + '/user_state?select=user_id', undefined, visitor)).json, [{ user_id: userId(visitor) }]);
  assert.equal((await request(rest + '/user_state', { user_id: userId(owner), state: {} }, visitor)).status, 403);
  pg(db, "update auth.sessions set created_at = now() - interval '11 minutes' where user_id in (select id from auth.users where email = 'owner@example.test')");
  assert.equal((await remove('DELETE', owner)).status, 403);
  assert.equal((await call('view', { p_id: active.json })).json.handle, 'Local fixture');
  const fresh = await request(auth + '/token?grant_type=password', { email: 'owner@example.test', password: password + 'Aa1!' });
  assert.equal(fresh.status, 200);
  const deletion = await remove('DELETE', fresh.json.access_token);
  assert.equal(deletion.json, true);
  assert.equal((await call('view', { p_id: active.json })).json, null);
  assert.equal(pg(db, 'select count(*) from auth.users'), '1');
  assert.equal(pg(db, 'select count(*) from public.user_state'), '1');
  assert.equal((await call('publish', { p_snapshot: snapshot }, visitor)).status, 200);
  console.log('PASS: GoTrue issued two distinct sessions. Real PostgREST RPCs enforced publish, view, report, owner-only revocation and recent-session account deletion.');
} catch (error) {
  // Emit service state without printing disposable credentials or session tokens.
  for (const id of containers) {
    try {
      const state = docker(['inspect', '--format', '{{.State.Status}} {{.State.ExitCode}}', id]);
      console.error(id, state);
      if (state.startsWith('exited')) {
        const output = spawnSync('docker', ['logs', '--tail', '6', id], { encoding: 'utf8' });
        console.error((output.stdout + output.stderr).replaceAll(password, '[redacted]').replaceAll(signingKey, '[redacted]'));
      }
    } catch {}
  }
  throw error;
} finally {
  for (const id of containers.reverse()) {
    try { docker(['rm', '--force', '--volumes', id]); } catch {}
  }
  try { docker(['network', 'rm', network]); } catch {}
}
