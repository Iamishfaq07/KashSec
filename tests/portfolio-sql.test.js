import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const alice = '11111111-1111-4111-8111-111111111111';
const bob = '22222222-2222-4222-8222-222222222222';
const roles = ['anon', 'authenticated'];
const snapshot = { handle: 'Sample alias', repository: 'https://github.com/sample/web-review',
  entries: [{ title: 'Handoff', evidence: 'Learner-authored case note', text: 'One synthetic check.' }] };
const value = async (sql, args) => (await db.query(sql, args)).rows[0]?.value;
const role = async (name, uid = '') => {
  assert.ok(roles.includes(name));
  await db.exec('reset role; set role ' + name);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid]);
};
try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    insert into auth.users values ('${alice}'), ('${bob}');
  `);
  await db.exec(await readFile(new URL('../supabase/migrations/20261128230000_portfolio.sql', import.meta.url), 'utf8'));

  await role('anon');
  await assert.rejects(db.query('select public.portfolio_publish($1)', [snapshot]), { code: '42501' });
  await assert.rejects(db.query('select public.portfolio_mine()'), { code: '42501' });
  await assert.rejects(db.query('select * from public.portfolio_shares'), { code: '42501' });

  await role('authenticated', alice);
  await assert.rejects(db.query('select public.portfolio_publish($1)', [{ ...snapshot, privateDraft: 'never publish' }]), { code: '22023' });
  await assert.rejects(db.query('select public.portfolio_publish($1)', [{ ...snapshot, entries: [{ ...snapshot.entries[0], text: 'person@example.test' }] }]), { code: '22023' });
  await assert.rejects(db.query('select public.portfolio_publish($1)', [{ ...snapshot, repository: 'javascript:alert(1)' }]), { code: '22023' });
  const id = await value('select public.portfolio_publish($1) as value', [snapshot]);
  assert.deepEqual(await value('select public.portfolio_mine() as value'), { id, hidden: false });
  await assert.rejects(db.query('select public.portfolio_publish($1)', [snapshot]), { code: '23505' });
  await assert.rejects(db.query('select * from public.portfolio_shares'), { code: '42501' });

  await role('anon');
  assert.deepEqual(await value('select public.portfolio_view($1) as value', [id]), snapshot);
  await assert.rejects(db.query('select public.portfolio_report($1,$2)', [id, 'privacy']), { code: '42501' });
  await role('authenticated', bob);
  assert.equal(await value('select public.portfolio_mine() as value'), null);
  assert.equal(await value('select public.portfolio_revoke($1) as value', [id]), false);
  assert.equal(await value('select public.portfolio_report($1,$2) as value', [id, 'privacy']), true);
  assert.equal(await value('select public.portfolio_report($1,$2) as value', [id, 'abuse']), true);
  await db.exec('reset role');
  assert.equal(await value('select count(*)::int as value from public.portfolio_reports'), 1);
  await db.query('update public.portfolio_shares set hidden = true where id = $1', [id]);
  await role('anon');
  assert.equal(await value('select public.portfolio_view($1) as value', [id]), null);
  await role('authenticated', alice);
  assert.equal(await value('select public.portfolio_revoke($1) as value', [id]), true);
  await role('anon');
  assert.equal(await value('select public.portfolio_view($1) as value', [id]), null);
  await role('authenticated', alice);
  const replacement = await value('select public.portfolio_publish($1) as value', [snapshot]);
  assert.notEqual(id, replacement);
  assert.equal(await value('select public.portfolio_revoke($1) as value', [id]), false);
  await db.exec('reset role');
  await db.query('delete from auth.users where id = $1', [alice]);
  await role('anon');
  assert.equal(await value('select public.portfolio_view($1) as value', [replacement]), null);
  console.log('PASS: portfolio migration validates fields and separates anonymous, owner, second account, and moderator access. Revocation and account deletion remove snapshots.');
} finally { await db.close(); }
