#!/usr/bin/env node
// New visitors meet a live "is this sign-in page real?" check in the hero.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await ctx.addInitScript(() => { if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true })); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/');
  await page.locator('#heroCheck').waitFor();

  check(await page.locator('.home-hero h1').innerText() === 'Learn cybersecurity from zero.', 'new visitors get a plain headline');
  check(await page.locator('#hcUrl').innerText() === 'https://www.paypa1.com/signin', 'with reduced motion the address appears at once');
  check((await page.locator('#hcCount').innerText()).includes('1 of 3'), 'the check has three addresses');

  await page.locator('.hc-btn[data-answer="real"]').click();
  check((await page.locator('#hcWhy').innerText()).startsWith('Not quite. It\'s fake.'), 'a wrong answer is explained');
  check(await page.locator('#hcUrl mark').innerText() === 'paypa1.com', 'the real domain is marked in the address');
  check(await page.locator('#heroCheck').getAttribute('data-verdict') === 'fake', 'the window shows the verdict');
  check(await page.locator('.hc-btn:disabled').count() === 2, 'answers lock after choosing');
  check(await page.locator('.hc-btn[data-correct]').getAttribute('data-answer') === 'fake', 'a wrong guess still shows which answer was right');
  check(await page.locator('.home-ai-promo .home-ai-text span').isHidden(), 'on phones the AI banner is one slim row');

  await page.locator('#hcNext').click();
  check(await page.evaluate(() => document.activeElement?.dataset.answer === 'real'), 'next moves focus to the new answer buttons');
  check(await page.locator('#hcWhy').innerText() === '' && await page.locator('#heroCheck').getAttribute('data-verdict') === null, 'the next address starts fresh');
  check(await page.locator('.hc-btn[data-correct]').count() === 0, 'the right-answer mark clears for the next address');
  await page.locator('.hc-btn[data-answer="real"]').click();
  check((await page.locator('#hcWhy').innerText()).startsWith('Right. It\'s real.'), 'a right answer is confirmed');
  await page.locator('#hcNext').click();
  await page.locator('.hc-btn[data-answer="fake"]').click();
  check(await page.locator('#hcUrl mark').innerText() === 'sign-in-check.net', 'the decoy subdomain trick shows its real domain');
  check(await page.locator('#hcNext').isHidden(), 'there is no next after the last address');
  const last = page.locator('#hcCount a');
  check((await page.locator('#hcCount').innerText()).startsWith('2 of 3 right') && await last.getAttribute('href') === '#/labs/fakelogin', 'the score links to the full lab');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `no sideways scroll on a phone (${overflow}px)`);

  // Returning learners keep their own hero without the check.
  await page.evaluate(() => {
    STATE.completed[lessonKey('00-fresher-basics', 'what-is-a-computer')] = Date.now();
    STATE.lastVisited = { pathId: '00-fresher-basics', subId: 'how-internet-works', ts: Date.now() };
    saveState();
    location.hash = '#/course';
  });
  await page.locator('#coursePaths').waitFor();
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('.home-hero h1').waitFor();
  check(await page.locator('#heroCheck').count() === 0 && (await page.locator('.home-hero h1').innerText()).startsWith('Keep building'), 'returning learners see their own hero');
  check(errors.length === 0, `no page errors (${errors})`);
  console.log(`Hero check: ${checks} checks passed`);
} finally {
  await browser.close();
}
