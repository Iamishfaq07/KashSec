import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
let published = null;
let writes = 0;
let reports = 0;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 880 }, serviceWorkers: 'block' });
  await context.addInitScript(() => {
    if (top !== window) return;
    localStorage.setItem('kashsec_state_v1', '{"tourSeen":true,"tourDone":true}');
    window.supabase = {
      createClient: () => ({
        auth: {
          getSession: async () => ({ data: { session: sessionStorage.getItem('testUser') ?
            { access_token: 'fixture-' + sessionStorage.getItem('testUser'),
              user: { id: sessionStorage.getItem('testUser'), email: 'private-owner@example.test' } } : null } }),
          onAuthStateChange() {}
        },
        from: () => ({ select() { return this; }, eq() { return this; }, maybeSingle: async () => ({ data: null }) })
      })
    };
  });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!url.pathname.startsWith('/rest/v1/rpc/portfolio_')) {
      return url.origin === base.origin ? route.continue() : route.abort();
    }
    const headers = { 'access-control-allow-origin': '*' };
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: { ...headers,
        'access-control-allow-headers': 'apikey, authorization, content-type', 'access-control-allow-methods': 'POST' } });
    }
    const token = route.request().headers().authorization;
    if (url.pathname.endsWith('_view')) {
      assert.ok(!String(token).includes('fixture-'));
      return route.fulfill({ json: published, headers });
    }
    assert.equal(token, url.pathname.endsWith('_report') ? 'Bearer fixture-bob' : 'Bearer fixture-alice');
    const args = route.request().postDataJSON();
    let data = null;
    if (url.pathname.endsWith('_mine')) data = published && { id, hidden: false };
    if (url.pathname.endsWith('_publish')) {
      published = args.p_snapshot;
      writes++;
      data = id;
    }
    if (url.pathname.endsWith('_report')) {
      assert.equal(args.p_id, id);
      assert.equal(args.p_reason, 'privacy');
      reports++;
      data = Boolean(published);
    }
    if (url.pathname.endsWith('_revoke')) {
      assert.equal(args.p_id, id);
      published = null;
      data = true;
    }
    await route.fulfill({ json: data, headers });
  });
  const owner = await context.newPage();
  const errors = [];
  owner.on('pageerror', error => errors.push(error.message));
  await owner.goto(new URL('/passport/', base).href);
  const controls = owner.locator('#ksPortfolioPublishing');
  await controls.getByText('Publish an unlisted link', { exact: true }).click();
  await controls.getByText(/choose Open account and then Delete my cloud account/).waitFor();
  assert.equal(await controls.getByRole('link', { name: 'Contact support' }).getAttribute('href'), '/contact.html');
  await controls.getByRole('button', { name: 'Check publishing access' }).click();
  await controls.getByText(/Sign in, then check/).waitFor();
  assert.equal(writes, 0);
  await owner.evaluate(() => sessionStorage.setItem('testUser', 'alice'));
  await controls.getByRole('button', { name: 'Check publishing access' }).click();
  await controls.getByText(/No public link exists/).waitFor();
  await owner.getByText('Add your own artifact', { exact: true }).click();
  const artifact = owner.getByLabel('Artifact text');
  await artifact.fill('Private contact person@example.test');
  await controls.getByLabel('Public alias').fill('Test alias');
  await controls.getByLabel('Public repository URL').fill('https://github.com/sample/review');
  const preview = controls.getByRole('button', { name: 'Preview public snapshot' });
  await preview.click();
  await controls.getByText(/Remove email addresses/).waitFor();
  const content = 'Synthetic evidence <img src=x>';
  await artifact.fill(content);
  await preview.click();
  await controls.getByText(content, { exact: true }).waitFor();
  const consent = controls.getByRole('checkbox', { name: /I reviewed the public/ });
  await consent.check();
  await artifact.fill(content + ' reviewed');
  assert.equal(await controls.getByRole('button', { name: 'Publish public link' }).isDisabled(), true);
  await preview.click();
  await consent.check();
  await owner.evaluate(() => sessionStorage.setItem('testUser', 'other-user'));
  await controls.getByRole('button', { name: 'Publish public link' }).click();
  await controls.getByText(/Sign in, then check/).waitFor();
  assert.equal(writes, 0, 'a different account cannot submit the earlier preview');
  await owner.evaluate(() => sessionStorage.setItem('testUser', 'alice'));
  await controls.getByRole('button', { name: 'Publish public link' }).click();
  await controls.getByText('Your unlisted public link is ready.').waitFor();
  assert.equal(writes, 1);
  assert.deepEqual(published, {
    handle: 'Test alias', repository: 'https://github.com/sample/review',
    entries: [{ title: 'Finding', evidence: 'Learner-supplied artifact', text: content + ' reviewed' }]
  });
  assert.ok(await owner.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

  const guest = await context.newPage();
  guest.on('pageerror', error => errors.push(error.message));
  const link = await controls.getByRole('link', { name: 'Open your public snapshot' }).getAttribute('href');
  await guest.goto(new URL(link, base).href);
  await guest.getByRole('heading', { name: 'Test alias' }).waitFor();
  assert.equal(await guest.locator('[data-public-content] img').count(), 0);
  await guest.getByRole('button', { name: 'Send report' }).click();
  await guest.getByText(/Sign in on KashSec/).waitFor();
  await guest.evaluate(() => sessionStorage.setItem('testUser', 'bob'));
  await guest.getByRole('button', { name: 'Send report' }).click();
  await guest.getByText('Report received for review.').waitFor();
  assert.equal(reports, 1);
  await controls.getByRole('checkbox', { name: /Revoke this link and/ }).check();
  await controls.getByRole('button', { name: 'Revoke public link' }).click();
  await controls.getByText('The public link was revoked.').waitFor();
  await guest.reload();
  await guest.getByText(/This snapshot is unavailable/).waitFor();
  assert.equal(await guest.getByRole('heading', { name: 'Test alias' }).count(), 0);
  for (const bad of [{ handle: 'Bad <alias>', entries: [] }, { handle: null, repository: 5, entries: 'x' }]) {
    published = bad;
    await guest.reload();
    await guest.getByText(/failed safety checks/).waitFor();
    assert.equal(await guest.getByText(/Try again when online/).count(), 0, 'malformed data is not reported as a network error');
    assert.equal(await guest.locator('[data-public-content] *').count(), 0);
  }
  published = null;
  assert.deepEqual(errors, []);
  console.log('PASS: publishing consent, snapshot isolation, account-change guard, anonymous viewing, reporting, and revocation in Chromium.');
} finally { await browser.close(); }
