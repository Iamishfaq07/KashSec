#!/usr/bin/env node
// Guards small layout regressions that screenshots caught: decorative hero
// art under the headline, a box drawn inside the lesson TOC card, an empty
// header progress ring, and a squeezed study-planner prompt on phones.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
try {
  const context = await browser.newContext({viewport:{width:1366,height:900}, serviceWorkers:'block', reducedMotion:'reduce'});
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin
    ? route.continue() : route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({tourSeen:true}));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(BASE + '/#/');
  await page.locator('.home-hero h1').waitFor();
  const mask = await page.$eval('.home-hero .hero-art', el => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage);
  check(/^linear-gradient\(90deg, rgba\(0, 0, 0, 0\) 0(px|%), rgba\(0, 0, 0, 0\) 62%/.test(mask), `home hero art is masked away from the left-aligned copy (${mask})`);
  check((await page.textContent('#ringTxt')).trim() === '0%', 'header progress ring shows 0% for a new learner');

  await page.evaluate(() => { location.hash = '#/lesson/26-ai-for-everyone/what-is-ai'; });
  await page.locator('nav.toc details').waitFor();
  const details = await page.$eval('nav.toc details', el => { const s = getComputedStyle(el); return [s.borderTopWidth, s.backgroundColor]; });
  check(details[0] === '0px' && details[1] === 'rgba(0, 0, 0, 0)', `lesson TOC has a single card, not a callout inside it (${details})`);

  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('kashsec_state_v1'));
    s.completed = Object.fromEntries(PATHS.flatMap(p => p.subs.map(x => p.id + '/' + x.id)).slice(0, 60).map(k => [k, Date.now()]));
    localStorage.setItem('kashsec_state_v1', JSON.stringify(s));
  });
  await page.reload();
  await page.locator('#ringTxt').waitFor({state:'attached'});
  await page.waitForFunction(() => document.getElementById('ringTxt').textContent !== '0%');
  check(/^\d+%$/.test((await page.textContent('#ringTxt')).trim()), 'header progress ring updates after progress');

  await page.setViewportSize({width:390, height:844});
  await page.evaluate(() => { location.hash = '#/course'; });
  const entry = page.locator('.study-entry').first();
  await entry.waitFor();
  const [textBox, button] = await Promise.all([entry.locator(':scope > div').boundingBox(), entry.locator('a.btn-ghost').boundingBox()]);
  check(button.y >= textBox.y + textBox.height - 1, 'study planner button sits below its prompt on a phone');
  check(textBox.width > 250, `study planner prompt uses the card width on a phone (${Math.round(textBox.width)}px)`);

  check(errors.length === 0, 'no page errors: ' + errors.join('; '));
  console.log(`Visual polish: ${checks} checks passed`);
} finally {
  await browser.close();
}
