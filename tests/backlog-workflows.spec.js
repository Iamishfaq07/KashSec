import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';
import { labById } from '../studio/practice.js';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const browser = process.env.KASH_BROWSER === 'firefox' ? await firefox.launch() :
  await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  let attempts = 0;
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/rest/v1/rpc/kashsec_delete_my_account') {
      assert.equal(route.request().headers().authorization, 'Bearer fixture-owner-token');
      assert.deepEqual(route.request().postDataJSON(), { p_confirmation: 'DELETE' });
      const first = ++attempts === 1;
      return route.fulfill({ status: first ? 403 : 200, json: first ? { code: '42501' } : true,
        headers: { 'access-control-allow-origin': '*' } });
    }
    return url.origin === base.origin ? route.continue() : route.abort();
  });
  await context.addInitScript(() => {
    if (window !== top) return;
    if (!localStorage.getItem('kashsec_state_v1')) {
      localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, notes: { '03-linux/terminal-basics': 'Local note' } }));
    }
    let session = sessionStorage.getItem('fixture-signed-out') ? null : {
      access_token: 'fixture-owner-token', user: { id: 'fixture-owner', email: 'owner@example.test' }
    };
    window.supabase = {
      createClient: () => ({
        auth: {
          getSession: async () => ({ data: { session } }),
          onAuthStateChange() {},
          signOut: async () => { session = null; sessionStorage.setItem('fixture-signed-out', 'yes'); }
        },
        from: () => ({ select() { return this; }, eq() { return this; }, maybeSingle: async () => ({ data: null }), upsert: async () => ({ error: null }) })
      })
    };
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const go = path => page.goto(new URL(path, base).href);

  await go('/certlab/security-plus/');
  const visible = page.locator('[data-edition="SY0-801"]:visible .ks-objective-map');
  await visible.getByText(/All 27 numbered objectives/).click();
  assert.equal(await visible.locator('li').count(), 27);
  await page.getByLabel('Exam edition').selectOption('SY0-701');
  await page.locator('[data-edition="SY0-701"]:visible .ks-objective-map').getByText(/All 28 numbered objectives/).click();
  await go('/certlab/isc2-cc/');
  await page.getByRole('heading', { level: 1, name: /ISC2 Certified in Cybersecurity/ }).waitFor();
  await page.getByLabel('Question focus').selectOption('Security Governance');
  assert.equal(await page.locator('[data-question-domain]:visible').count(), 2);

  await go('/#/certs/network-plus');
  await page.locator('[data-cert-id="network-plus"]').getByRole('link', { name: 'Open starter plan' }).click();
  await page.getByRole('heading', { level: 1, name: 'CompTIA Network+' }).waitFor();
  await page.locator('[data-edition="N10-009"]').getByText('Network troubleshooting · 24%').waitFor();
  await page.getByLabel('Exam edition').selectOption('N10-009');
  await page.waitForURL('**/#/certlab/network-plus/N10-009');
  const prefixAnswer = page.getByRole('radio', { name: 'The /24 route', exact: true });
  await prefixAnswer.check();
  await page.getByRole('button', { name: 'Check answers' }).click();
  await page.locator('#ksQuizResult').getByText('1 of 15 correct.').waitFor();
  await page.reload();
  assert.equal(await prefixAnswer.isChecked(), true);

  await page.getByRole('link', { name: 'Trace a network connection failure' }).click();
  const trace = labById('network-trace-review');
  await page.getByRole('heading', { level: 1, name: trace.title }).waitFor();
  for (const [field, answer] of Object.entries(trace.secureInput)) {
    await page.locator(`#ksPractice select[name="${field}"]`).selectOption(answer);
  }
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText(/All 5 checks passed/).waitFor();
  await page.getByRole('link', { name: 'Read the packet evidence writeup' }).click();
  await page.getByRole('heading', { level: 1, name: 'Writeup: isolate a failed connection by layer' }).waitFor();
  await go('/certlab/network-plus/');

  await page.getByRole('link', { name: 'Review a synthetic route change' }).click();
  await page.getByRole('heading', { level: 1, name: 'Verify a routing change' }).waitFor();
  const runRouteChecks = page.getByRole('button', { name: 'Run checks' });
  for (const [field, value] of Object.entries({ target: 'core', neighbor: 'core', outside: 'uplink', rollback: 'neighbor' })) {
    await page.locator(`#ksPractice select[name="${field}"]`).selectOption(value);
  }
  await runRouteChecks.click();
  await page.getByText(/3 of 4 checks match/).waitFor();
  await page.locator('#ksPractice select[name="target"]').selectOption('inspect');
  await runRouteChecks.click();
  await page.getByText(/All 4 checks passed/).waitFor();
  await page.getByRole('link', { name: 'Read the route verification writeup' }).click();
  await page.getByRole('heading', { level: 1, name: /verify a narrow routing change/ }).waitFor();

  await go('/certlab/oscp-plus/');
  await page.getByRole('link', { name: 'Write and review an authorized-scope report' }).click();
  const rubric = page.getByRole('button', { name: 'Open self-review and example' });
  await rubric.click();
  await page.getByText('Write a short draft first', { exact: false }).waitFor();
  const draft = page.locator('#ksWriteup textarea[name="summary"]');
  await draft.fill('Inventory fixture from 14:00 through 14:30 UTC.');
  await rubric.click();
  await page.getByRole('heading', { name: 'Example response' }).waitFor();
  assert.equal(await page.locator('#ksRubricResult input[type="checkbox"]').count(), 4);
  await page.getByText('Draft saved in this browser.').waitFor();
  await page.reload();
  assert.match(await draft.inputValue(), /Inventory fixture/);
  assert.equal(await page.locator('#ksRubricResult').isVisible(), false);

  await go('/passport/');
  await page.getByLabel('Target role').selectOption('soc');
  await page.getByRole('heading', { name: /Days 61–90/ }).waitFor();
  await page.locator('#ksCareerPlan').getByRole('link', { name: /empty hunt/ }).waitFor();
  const [file] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('button', { name: 'Download career plan' }).click()
  ]);
  assert.match(await readFile(await file.path(), 'utf8'), /SOC Analyst practice plan/);

  await go('/practice/evidence-custody/');
  const buffer = Buffer.from('training fixture');
  const digest = createHash('sha256').update(buffer).digest('hex');
  await page.getByLabel('Evidence file').setInputFiles({ name: 'sample.txt', mimeType: 'text/plain', buffer });
  await page.getByLabel('Expected SHA-256, optional').fill(digest);
  const calculate = page.getByRole('button', { name: 'Calculate SHA-256' });
  await calculate.click();
  await page.getByText('Digest matches the supplied value.').waitFor();
  assert.equal(await page.locator('#ksDigestOutput').innerText(), digest);
  await page.getByLabel('Expected SHA-256, optional').fill('0'.repeat(64));
  await calculate.click();
  await page.getByText('Digest differs from the supplied value.').waitFor();
  for (const [field, value] of Object.entries({ integrity: 'b', custody: 'a', original: 'b' })) {
    await page.locator(`#ksPractice select[name="${field}"]`).selectOption(value);
  }
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText(/All 3 checks passed/).waitFor();
  const studio = await page.evaluate(() => JSON.parse(localStorage.getItem('kashsec_studio_v1')));
  assert.ok(studio.practice['evidence-custody'].ran);
  assert.equal(studio.mastered.includes('soc.triage.logs'), false);


  // The request targets only the fake endpoint intercepted above.
  await go('/#/progress');
  await page.getByRole('button', { name: 'Manage cloud account' }).click();
  await page.getByText('Delete my cloud account', { exact: true }).click();
  const confirm = page.getByLabel('Type DELETE to confirm');
  const remove = page.getByRole('button', { name: 'Permanently delete cloud account' });
  await confirm.fill('delete');
  await remove.click();
  await page.getByText('Type DELETE exactly to confirm.').waitFor();
  assert.equal(attempts, 0);
  await confirm.fill('DELETE');
  await remove.click();
  await page.getByText(/Sign out and sign in again/).waitFor();
  assert.equal(attempts, 1);
  await remove.click();
  await page.getByText(/Cloud account deleted/).waitFor();
  assert.equal(attempts, 2);
  await page.locator('#hubSignInBtn').waitFor();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('kashsec_state_v1')).notes['03-linux/terminal-basics']), 'Local note');
  assert.deepEqual(errors, []);
  console.log('PASS: edition maps, ISC2 and Network+ practice, routing checks, private rubric and career export, digest checks, and confirmed cloud deletion preserving local notes.');
} finally { await browser.close(); }
