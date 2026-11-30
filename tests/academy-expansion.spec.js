import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const browser = process.env.KASH_BROWSER === 'firefox' ? await firefox.launch() :
  await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await context.addInitScript(() => {
    if (top === window && !localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', '{"tourSeen":true}');
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const go = path => page.goto(new URL(path, base).href);
  const readStudio = () => page.evaluate(() => JSON.parse(localStorage.getItem('kashsec_studio_v1')));
  await go('/certlab/security-plus/');
  const edition = page.getByLabel('Exam edition');
  const question = value => page.locator(`[name="secplus.q1"][value="${value}"]`);
  const check = page.getByRole('button', { name: 'Check answers' });
  await question(1).check();
  await check.click();
  await page.getByText('1 of 12 correct.', { exact: true }).waitFor();
  await page.getByLabel('Target window').selectOption('15');
  await page.getByLabel('Skip topics with all formative answers correct').check();
  await page.getByRole('button', { name: 'Rebuild plan' }).click();
  const sharedPlan = (await readStudio()).plans['security-plus'];
  assert.equal(sharedPlan.targetDays, 15);
  assert.ok(sharedPlan.skippedObjectives.includes('secplus.architecture'));
  await edition.selectOption('SY0-701');
  await page.waitForURL('**/#/certlab/security-plus/SY0-701');
  await page.locator('[data-edition="SY0-701"]:visible').waitFor();
  assert.equal(await question(1).isChecked(), false);
  await question(0).check();
  await check.click();
  await page.getByText('0 of 12 correct.', { exact: true }).waitFor();
  await page.getByLabel('Minutes per day').fill('45');
  await page.getByRole('button', { name: 'Rebuild plan' }).click();
  await edition.selectOption('SY0-801');
  await page.waitForURL('**/#/certlab/security-plus/SY0-801');
  await page.locator('[data-edition="SY0-801"]:visible').waitFor();
  assert.equal(await question(0).isChecked(), false);
  assert.equal(await page.getByLabel('Minutes per day').inputValue(), '30');
  await edition.selectOption('SY0-701');
  await page.reload();
  assert.equal(await edition.inputValue(), 'SY0-701');
  assert.equal(await question(0).isChecked(), true);
  assert.equal(await page.getByLabel('Minutes per day').inputValue(), '45');
  const state = await readStudio();
  assert.equal(state.answers['security-plus']['secplus.q1'], 1);
  assert.equal(state.answers['security-plus:SY0-701']['secplus.q1'], 0);
  assert.equal(state.plans['security-plus:SY0-701'].trackId, 'security-plus:SY0-701');

  await go('/certlab/sc-200/');
  const groups = page.locator('#ks-objective-groups').locator('xpath=..');
  await groups.waitFor();
  assert.equal(await groups.locator('tbody details li').count(), 54);
  await groups.getByText('11 tasks', { exact: true }).click();
  assert.ok(await groups.getByText('Defender email notifications').isVisible());

  await go('/#/search?type=cert&q=Security%2B');
  const hits = page.locator('#searchPageResults');
  await hits.locator('a[href="#/certlab/security-plus"]').waitFor();
  assert.ok(await hits.locator('a[href="#/certs/security-plus"]').isVisible());
  assert.equal(await hits.locator('[href^="#/lesson/"]').count(), 0);
  await page.getByRole('searchbox', { name: 'Search the course' }).fill('empty hunt');
  await page.getByLabel('Activity type').selectOption('research');
  await page.locator('#searchPageForm').getByRole('button', { name: 'Search' }).click();
  await hits.locator('[href="#/research/kashsec-silent-collector"]').waitFor();
  assert.equal(await hits.locator('[href^="#/practice/"]').count(), 0);
  await page.reload();
  assert.equal(await page.getByLabel('Activity type').inputValue(), 'research');

  await go('/lesson/22-devsecops-appsec/');
  await page.getByRole('link', { name: 'Skills and practice for this path' }).click();
  await page.getByRole('heading', { level: 1, name: /^Skills for / }).waitFor();
  assert.ok(await page.getByRole('link', { name: 'Verify an invoice-policy rollout' }).isVisible());

  await go('/practice/telemetry-gap/');
  await page.locator('#ksPractice select[name="status"]').selectOption('unknown');
  await page.locator('#ksPractice select[name="scope"]').selectOption('invoice');
  await page.locator('#ksPractice select[name="recover"]').selectOption('control');
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText(/All 3 checks passed/).waitFor();
  await page.getByRole('link', { name: 'Continue to Northbridge rollout verification' }).click();
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText(/0 of 3 checks match/).waitFor();
  for (const [name, value] of Object.entries({ canary: 'paired', production: 'pending', next: 'retest' })) {
    await page.locator(`#ksPractice select[name="${name}"]`).selectOption(value);
  }
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText(/All 3 checks passed/).waitFor();
  await page.getByRole('link', { name: 'Open the combined case note' }).click();
  assert.match(await page.locator('#ksReport textarea').inputValue(), /Rollout verification: 3 of 3 fixture checks passed./);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.deepEqual(errors, []);
  console.log('PASS: isolated edition records, SC-200 task groups, shareable catalog filters, path recommendations and connected defensive cases.');
} finally { await browser.close(); }
