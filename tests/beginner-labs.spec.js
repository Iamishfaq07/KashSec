#!/usr/bin/env node
// Three beginner security labs: fake login pages, checking links, and 2FA.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
const LABS_UNDER_TEST = { fakelogin: 8, linkcheck: 6, twofactor: 6 };
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await ctx.addInitScript(() => { if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true })); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/#/labs');
  await page.locator('.lab-group').first().waitFor();
  for (const id of Object.keys(LABS_UNDER_TEST)) {
    check(await page.locator(`.lab-group[data-group="first"] a[href="#/labs/${id}"]`).count() === 1, `${id} is listed with the first labs`);
  }

  for (const [id, count] of Object.entries(LABS_UNDER_TEST)) {
    await page.evaluate(lab => { location.hash = '#/labs/' + lab; }, id);
    await page.locator('#clCheck').waitFor();
    check(await page.locator('.choice-lab .ss-case').count() === count, `${id} has ${count} cases`);
    // Checking early asks for every answer.
    await page.locator('#clCheck').click();
    check((await page.locator('#clResult').innerText()).includes(`${count} left`), `${id} asks for all answers first`);
    // One wrong answer, everything else right.
    const answers = await page.evaluate(lab => {
      const fn = { fakelogin: renderLabFakeLogin, linkcheck: renderLabLinkCheck, twofactor: renderLabTwoFactor }[lab];
      let cfg; const real = renderChoiceLab;
      renderChoiceLab = c => { cfg = c; return real(c); };
      try { fn(); } finally { renderChoiceLab = real; }
      return cfg.cases.map(c => ({ answer: c.answer, n: c.options.length }));
    }, id);
    check(answers.every(a => a.answer >= 0 && a.answer < a.n), `${id} answers point at real options`);
    for (let i = 0; i < answers.length; i++) {
      const pick = i === 0 ? (answers[0].answer + 1) % answers[0].n : answers[i].answer;
      await page.locator(`input[name="cl${i}"][value="${pick}"]`).check();
    }
    await page.locator('#clCheck').click();
    check((await page.locator('#clResult').innerText()).includes(`${count - 1} of ${count}`), `${id} reports a wrong answer`);
    check(await page.locator('#clFb0 .sqli-bad').count() === 1 && await page.locator('#clFb1 .sqli-ok').count() === 1, `${id} explains each answer`);
    check(await page.evaluate(lab => !STATE.labsCompleted[lab], id), `${id} is not complete with a wrong answer`);
    await page.locator(`input[name="cl0"][value="${answers[0].answer}"]`).check();
    await page.locator('#clCheck').click();
    check((await page.locator('#clResult').innerText()).includes(`All ${count} right`), `${id} can be finished`);
    check(await page.evaluate(lab => !!STATE.labsCompleted[lab], id), `${id} is saved as complete`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(overflow <= 1, `${id} fits a phone (${overflow}px)`);
  }
  await page.evaluate(() => { location.hash = '#/labs/fakelogin'; });
  await page.locator('.cl-url').first().waitFor();
  check(await page.locator('.cl-url').count() === 8, 'every fake-login case shows its address bar');

  const res = await page.request.get(BASE + '/labs/twofactor.html');
  check(res.ok() && (await res.text()).includes('Set Up 2FA Safely'), 'each lab has a static page');
  check(errors.length === 0, `no page errors (${errors})`);
  console.log(`Beginner labs: ${checks} checks passed`);
} finally {
  await browser.close();
}
