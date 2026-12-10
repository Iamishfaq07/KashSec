#!/usr/bin/env node
// Guards small layout regressions that screenshots caught: decorative hero
// art under the headline, a box drawn inside the lesson TOC card, an empty
// header progress ring, a squeezed study-planner prompt on phones; plus the
// visual refresh: weekly chain icons and meters, the 404 art and scroll ring.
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
  const feature = await page.locator('.feature-card').first().evaluate(el => [getComputedStyle(el).borderTopWidth, el.hasAttribute('data-spotlight')]);
  check(feature[0] === '0px' && feature[1] === false, `home reasons are a plain list, not hover cards (${feature})`);
  const route = page.locator('.career-card .career-route').first();
  check(await route.locator('li a').count() >= 2 && !/^\d+$/.test((await route.locator('li a').first().innerText()).trim()), 'home career cards name the paths in their route, not bare numbers');
  const eyebrow = await page.locator('.sec-eyebrow').first().evaluate(el => getComputedStyle(el).textTransform);
  check(eyebrow === 'none', `section labels are sentence case, not all caps (${eyebrow})`);
  const labMeta = await page.evaluate(() => ['terminal', 'sqli', 'phishing'].map(id => document.querySelector(`.labs-grid a.lab-card[href="#/labs/${id}"]`)?.textContent || ''));
  check(labMeta.every(t => /Goes with \S/.test(t) && !/\d+ pts/.test(t)), `home lab cards name the path they go with instead of points (${labMeta.length})`);
  const caps = await page.evaluate(() => ['.home-session-label', '.home-ai-badge', '.nav-new', '.foot-bottom'].map(sel => { const el = document.querySelector(sel); return el ? getComputedStyle(el).textTransform + '/' + /mono/i.test(getComputedStyle(el).fontFamily) : 'missing'; }));
  check(caps.every(v => v === 'none/false'), `home labels and badges are sentence case in the body font (${caps})`);
  check((await page.locator('.home-session-label').innerText()) === 'Your learning space', 'the learning space label is written in sentence case');
  check(await page.locator('.paths-cta').evaluate(el => getComputedStyle(el).borderTopStyle) === 'solid', 'the roadmap closing card has a solid border, not a placeholder dash');
  const footCols = await page.locator('.foot-cols > div').evaluateAll(cols => cols.map(c => c.querySelectorAll('a').length));
  check(footCols.length === 4 && Math.max(...footCols) - Math.min(...footCols) <= 3, `footer link columns are balanced (${footCols})`);

  await page.evaluate(() => { location.hash = '#/lesson/26-ai-for-everyone/what-is-ai'; });
  await page.locator('nav.toc details').waitFor();
  const details = await page.$eval('nav.toc details', el => { const s = getComputedStyle(el); return [s.borderTopWidth, s.backgroundColor]; });
  check(details[0] === '0px' && details[1] === 'rgba(0, 0, 0, 0)', `lesson TOC has a single card, not a callout inside it (${details})`);

  // Complete lessons through the app's own state API, then let it refresh the ring.
  await page.evaluate(() => {
    PATHS.flatMap(p => p.subs.map(x => p.id + '/' + x.id)).slice(0, 60).forEach(k => { STATE.completed[k] = Date.now(); });
    saveState();
    refreshProgressRing();
  });
  await page.waitForFunction(() => document.getElementById('ringTxt').textContent !== '0%');
  check(/^\d+%$/.test((await page.textContent('#ringTxt')).trim()), 'header progress ring updates after progress');

  await page.setViewportSize({width:390, height:844});
  await page.evaluate(() => { location.hash = '#/course'; });
  const entry = page.locator('.study-entry').first();
  await entry.waitFor();
  const [textBox, button] = await Promise.all([entry.locator(':scope > div').boundingBox(), entry.locator('a.btn-ghost').boundingBox()]);
  check(button.y >= textBox.y + textBox.height - 1, 'study planner button sits below its prompt on a phone');
  check(textBox.width > 250, `study planner prompt uses the card width on a phone (${Math.round(textBox.width)}px)`);

  await page.setViewportSize({width:1366, height:900});
  await page.evaluate(() => { location.hash = '#/weekly'; });
  await page.locator('.weekly-card').first().waitFor();
  check(await page.locator('.weekly-card .lab-ico svg.kico').count() === await page.locator('.weekly-card').count(), 'every weekly chain card has an SVG icon, not an emoji');
  check(await page.locator('.weekly-card h2').count() === await page.locator('.weekly-card').count() && await page.locator('.weekly-card h3').count() === 0, 'weekly cards use h2 under the page h1');
  check(await page.locator('.weekly-card .weekly-meter').count() === await page.locator('.weekly-card').count(), 'each weekly chain shows a progress meter');

  await page.evaluate(() => { location.hash = '#/no-such-page'; });
  await page.locator('.nf-art').waitFor();
  check(await page.locator('.nf-art').getAttribute('aria-hidden') === 'true', 'the 404 illustration is decorative');

  await page.evaluate(() => { location.hash = '#/lesson/26-ai-for-everyone/what-is-ai'; });
  await page.locator('nav.toc').waitFor();
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await page.waitForFunction(() => Number(document.querySelector('.to-top').style.getPropertyValue('--scrolled')) > 30);
  check(await page.locator('.to-top.show .to-top-ring').count() === 1, 'back-to-top shows a scroll ring halfway down a lesson');

  check(errors.length === 0, 'no page errors: ' + errors.join('; '));
  console.log(`Visual polish: ${checks} checks passed`);
} finally {
  await browser.close();
}
