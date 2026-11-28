#!/usr/bin/env node
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const context = await browser.newContext({ viewport: { width: 320, height: 800 }, serviceWorkers: 'block' });
context.setDefaultTimeout(15000);
await context.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
await context.addInitScript(() => {
  if (window !== window.top) return;
  localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true }));
});
const page = await context.newPage();
await page.clock.setFixedTime(new Date('2026-11-18T12:00:00Z'));
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  await page.goto(BASE + '/certlab/');
  await page.getByRole('heading', { name: 'Certification prep', level: 1 }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Open plan' }).count(), 3);
  await page.getByRole('link', { name: 'CompTIA Security+' }).click();
  await page.getByRole('heading', { name: 'CompTIA Security+', level: 1 }).waitFor();
  await page.locator('#ksPlan input[name="minutes"]').fill('45');
  await page.locator('#ksPlan input[name="exam"]').fill('2026-11-19');
  await page.getByRole('button', { name: 'Rebuild plan' }).click();
  await page.getByText('This plan runs past the exam date').waitFor();
  await page.reload();
  await page.getByText('This plan runs past the exam date').waitFor();
  for (const day of await page.locator('#ksPlan input[name="weekday"]').all()) await day.uncheck();
  await page.getByRole('button', { name: 'Rebuild plan' }).click();
  await page.getByText('Choose at least one valid study day.').waitFor();
  await page.reload();
  await page.getByText('This plan runs past the exam date').waitFor();
  for (const day of await page.locator('#ksPlan input[name="weekday"]').all()) {
    if (await day.getAttribute('value') !== '3') await day.uncheck();
  }
  await page.getByRole('button', { name: 'Rebuild plan' }).click();
  await page.reload();
  await page.locator('#ksPlan input[name="weekday"][value="3"]').waitFor();
  assert.equal(await page.locator('#ksPlan input[name="weekday"]:checked').count(), 1);
  assert.equal(await page.locator('#ksPlan input[name="weekday"]:checked').inputValue(), '3');
  const plannedDates = await page.locator('.ks-days time').evaluateAll(days => days.map(day => day.dateTime));
  assert.ok(plannedDates.length > 0);
  assert.ok(plannedDates.every(date => new Date(`${date}T00:00:00Z`).getUTCDay() === 3));
  await page.locator('input[name="secplus.q1"][value="0"]').check();
  await page.getByRole('button', { name: 'Check answers' }).click();
  assert.match(await page.locator('#ksQuizResult').innerText(), /3 unanswered/);
  assert.doesNotMatch(await page.locator('#ksQuizResult').innerText(), /Every answer matched/);
  await page.locator('input[name="secplus.q1"][value="0"]').check();
  await page.locator('input[name="secplus.q2"][value="1"]').check();
  await page.locator('input[name="secplus.q3"][value="0"]').check();
  await page.locator('input[name="secplus.q4"][value="1"]').check();
  await page.getByRole('button', { name: 'Check answers' }).click();
  await page.getByText('3 of 4 correct').waitFor();
  assert.match(await page.locator('#ksQuizResult').innerText(), /trusted session/);
  assert.match(await page.locator('#ksQuizResult').innerText(), /review due/);
  await page.reload();
  await page.getByText('3 of 4 correct').waitFor();
  await page.getByRole('heading', { name: 'Review these first' }).waitFor();
  assert.equal(await page.locator('select[data-objective="secplus.architecture"]').inputValue(), 'review-due');
  assert.match(await page.locator('#ksReady').innerText(), /1 marked review due/);
  await page.locator('select[data-objective="secplus.concepts"]').selectOption('review-due');
  await page.locator('section[aria-labelledby="ks-review"]').getByRole('link', { name: 'Name the goal a control protects' }).waitFor();
  assert.match(await page.locator('#ksReady').innerText(), /2 marked review due/);

  await page.goto(BASE + '/cybercity/');
  await page.getByRole('heading', { name: 'Northbridge Billing', level: 1 }).waitFor();
  await page.getByRole('link', { name: 'Open the exchange' }).click();
  await page.getByRole('heading', { name: 'Tester desk', level: 1 }).waitFor();
  await page.getByLabel('The tenant and role in the query string').check();
  await page.getByRole('button', { name: 'Check the field' }).click();
  await page.getByText('That matches the fixture.').waitFor();

  await page.goto(BASE + '/cybercity/');
  await page.getByRole('link', { name: 'Open the log desk' }).click();
  await page.locator('#ksTriage select[name="login"]').selectOption('not-enough');
  await page.locator('#ksTriage select[name="cross"]').selectOption('suspicious');
  await page.locator('#ksTriage select[name="own"]').selectOption('expected');
  await page.locator('#ksTriage select[name="endpoint-gap"]').selectOption('not-enough');
  await page.locator('#ksTriage select[name="reset"]').selectOption('not-enough');
  await page.getByRole('button', { name: 'Check the lines' }).click();
  await page.getByText('All 5 lines match').waitFor();
  await page.locator('#ksHunt select[name="source"]').selectOption('api');
  await page.locator('#ksHunt select[name="token"]').selectOption('tenant=birch');
  await page.getByRole('button', { name: 'Run filter' }).click();
  await page.getByText('only the cross-tenant 200').waitFor();

  await page.goto(BASE + '/cybercity/');
  await page.getByRole('link', { name: 'Open the role' }).click();
  await page.locator('#ksIam select[name="actions"]').selectOption('invoices-read');
  await page.locator('#ksIam select[name="tenants"]').selectOption('caller');
  await page.locator('#ksIam select[name="principal"]').selectOption('billing-fn');
  await page.getByRole('button', { name: 'Run role cases' }).click();
  await page.getByText('All 4 role cases passed').waitFor();

  await page.goto(BASE + '/cybercity/');
  await page.getByRole('link', { name: 'Open the assistant' }).click();
  await page.locator('#ksAgent select[name="toolSource"]').selectOption('task');
  await page.locator('#ksAgent select[name="tenantSource"]').selectOption('task');
  await page.locator('#ksAgent select[name="objectSource"]').selectOption('task');
  await page.locator('#ksAgent select[name="honorApproved"]').selectOption('no');
  await page.getByRole('button', { name: 'Run assistant calls' }).click();
  await page.getByText('All 4 assistant calls matched').waitFor();

  await page.goto(BASE + '/cybercity/');
  await page.getByRole('link', { name: 'Write the timeline' }).click();
  await page.locator('#ksTimeline select[name="login"]').selectOption('context');
  await page.locator('#ksTimeline select[name="cross"]').selectOption('finding');
  await page.locator('#ksTimeline select[name="gap"]').selectOption('exclude');
  await page.locator('#ksTimeline select[name="reset"]').selectOption('exclude');
  await page.getByRole('button', { name: 'Check the note' }).click();
  await page.getByText('The note matches this fixture').waitFor();

  await page.goto(BASE + '/passport/');
  await page.getByRole('heading', { name: 'Skill record', level: 1 }).waitFor();
  await page.getByText('Cloud desk: billing role').waitFor();
  await page.goto(BASE + '/coach/');
  await page.getByRole('link', { name: 'What should I do next?' }).click();
  await page.getByText('starting skill').waitFor();

  await page.goto(BASE + '/practice/');
  await page.getByRole('link', { name: 'OAuth and OIDC debugger' }).click();
  await page.locator('#ksPractice select[name="stateCheck"]').selectOption('exact');
  await page.locator('#ksPractice select[name="nonceCheck"]').selectOption('exact');
  await page.locator('#ksPractice select[name="redirect"]').selectOption('exact');
  await page.locator('#ksPractice select[name="scope"]').selectOption('intersection');
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText('All 5 checks passed').waitFor();
  await page.getByText('A real identity provider still has to do this on the server.').waitFor();
  await page.getByRole('button', { name: 'Reset this lab' }).click();
  await page.getByText('Run the checks before the expected answers are shown.').waitFor();
  await page.goto(BASE + '/shift/');
  await page.getByRole('heading', { name: 'Analyst shift', level: 1 }).waitFor();
  await page.getByRole('button', { name: 'Expert' }).click();
  await page.goto(BASE + '/cybercity/');
  await page.getByText('Expert hides the fixture story').waitFor();
  await page.goto(BASE + '/coach/');
  await page.getByRole('link', { name: 'BOLA', exact: true }).click();
  await page.getByText('Broken object-level authorization').waitFor();
  await page.goto(BASE + '/start/');
  await page.locator('#sgForm').waitFor();
  await page.locator('input[name="goal"][value="pentest"]').check();
  await page.locator('input[name="minutes"][value="15"]').check();
  await page.getByRole('link', { name: 'Read what the three goals mean' }).waitFor();
  await page.goto(BASE + '/practice/http/');
  await page.locator('#ksPractice select[name="ok"]').selectOption('missing');
  await page.getByRole('button', { name: 'Expert' }).click();
  assert.equal(await page.locator('#ksPractice select[name="ok"]').inputValue(), 'missing');
  await page.getByText('Expert hides the hint').waitFor();

  await page.goto(BASE + '/practice/mobile-storage/');
  await page.getByRole('heading', { name: 'Synthetic inventory' }).waitFor();
  await page.getByRole('button', { name: 'Run checks' }).click();
  assert.match(await page.locator('#ksPracticeResult').innerText(), /2 of 7 checks match/);
  await page.getByLabel('Cloud backup selection').selectOption('preferences-only');
  await page.getByLabel('Device transfer selection').selectOption('preferences-only');
  await page.getByLabel('What the session cache contains').selectOption('handle');
  await page.getByRole('button', { name: 'Run checks' }).press('Enter');
  await page.getByText('All 7 checks passed.', { exact: false }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.reload();
  await page.getByText('All 7 checks passed.', { exact: false }).waitFor();
  await page.getByRole('button', { name: 'Reset this lab' }).click();
  await page.getByText('Run the checks before the expected answers are shown.').waitFor();

  await page.goto(BASE + '/foundations/');
  await page.getByRole('heading', { name: 'The CIA triad', level: 2 }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  await page.goto(BASE + '/fix-verify/');
  await page.getByRole('button', { name: 'Run cases' }).click();
  await page.getByText('The reference policy stays hidden').waitFor();
  await page.locator('#ksFix select[name="tenantSource"]').selectOption('session');
  await page.locator('#ksFix select[name="roleSource"]').selectOption('session');
  await page.locator('#ksFix select[name="ownerCheck"]').selectOption('match-user');
  await page.locator('#ksFix select[name="supportScope"]').selectOption('same-tenant');
  await page.getByRole('button', { name: 'Run cases' }).click();
  await page.getByText('All seven cases passed').waitFor();
  await page.locator('#ksNotes textarea').fill('Query tenant was the bug. <script>nope</script>');
  await page.getByRole('button', { name: 'Save note' }).click();
  await page.getByText('Note saved in this browser.').waitFor();
  await page.reload();
  assert.equal(await page.locator('#ksNotes textarea').inputValue(), 'Query tenant was the bug. <script>nope</script>');
  assert.equal(await page.locator('script', { hasText: 'nope' }).count(), 0);

  await page.goto(BASE + '/research/');
  await page.getByRole('button', { name: 'ai', exact: true }).click();
  assert.ok(await page.getByRole('link', { name: 'OWASP Top 10 for Large Language Model Applications' }).isVisible());
  assert.equal(await page.getByRole('link', { name: 'MITRE ATT&CK' }).isVisible(), false);
  await page.getByRole('link', { name: 'OWASP API Security Top 10' }).waitFor({ state: 'hidden' });

  await page.goto(BASE + '/skills/');
  await page.getByText('This is a starting skill').waitFor();
  await page.getByRole('link', { name: 'Confidentiality, integrity, and availability', exact: true }).click();
  await page.getByRole('button', { name: 'Mark this skill done' }).click();
  await page.getByText('This is next because you marked Confidentiality').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  assert.deepEqual(errors, []);
  console.log('PASS: CertLab weekdays and formative review, mobile policy fail/pass/reset/reload, Northbridge desks, research filter, and skills recommendation.');
} finally {
  await browser.close();
}
