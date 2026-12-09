#!/usr/bin/env node
// A first-time visitor should find their way without knowing our product
// names: a "Start here" entry, plain-English menu labels, one Start/Continue
// button, and on phones a bottom tab bar for Home, Learn, Practice, Progress
// and Search.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
const context = async viewport => {
  const ctx = await browser.newContext({viewport, serviceWorkers:'block', reducedMotion:'reduce'});
  await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await ctx.addInitScript(() => {
    if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({tourSeen:true}));
  });
  return ctx;
};
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
try {
  const desk = await context({width:1366, height:900});
  const page = await desk.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/');
  await page.locator('#navLinks').waitFor();

  const top = await page.locator('#navLinks > a').evaluateAll(as => as.map(a => [a.textContent.trim(), a.getAttribute('href')]));
  check(top[0][0] === 'Start here' && top[0][1] === '/start/', `the first top-bar link is "Start here" (${top[0]})`);
  check(!top.some(([t]) => t === 'Home'), 'no separate Home link; the logo already goes home');
  check(await page.locator('#randomLessonBtn').count() === 0, 'no random-lesson dice in the header');
  const labels = await page.locator('#navLinks .nav-item-label').allInnerTexts();
  for (const jargon of ['Northbridge case', 'Analyst shift', 'Foundation bridges', 'Skill record', 'Practice tasks'])
    check(!labels.some(l => l.trim() === jargon), `menus use plain words, not "${jargon}"`);
  check(new Set(labels.map(l => l.trim())).size === labels.length, 'no menu item is listed twice');
  check(await page.locator('#tabBar').isHidden(), 'the phone tab bar stays hidden on desktop');
  check(await page.locator('.home-hero-copy .btn-amber').getAttribute('href') === '#/lesson/00-fresher-basics/what-is-a-computer',
    'the home page starts a new visitor at the very first beginner lesson (Path 00)');

  const start = page.locator('#startBtn');
  check((await start.innerText()).trim() === 'Start learning' && await start.getAttribute('href') === '/start/',
    'a new visitor sees "Start learning", which opens the starting guide');
  await go(page, '#/lesson/26-ai-for-everyone/what-is-ai');
  await page.locator('#content[aria-busy="false"]').waitFor();
  await go(page, '#/labs');
  await page.waitForFunction(() => document.getElementById('startBtn').textContent.trim() === 'Continue');
  check(await start.getAttribute('href') === '#/lesson/26-ai-for-everyone/what-is-ai',
    'after opening a lesson the button becomes "Continue" and reopens it');
  await desk.close();

  const phone = await context({width:390, height:844});
  const mob = await phone.newPage();
  mob.on('pageerror', e => errors.push(e.message));
  await mob.goto(BASE + '/');
  const bar = mob.locator('#tabBar');
  await bar.waitFor();
  check(JSON.stringify(await bar.locator('a, button').allInnerTexts()) === JSON.stringify(['Home', 'Learn', 'Practice', 'Progress', 'Search']),
    'the phone tab bar has Home, Learn, Practice, Progress and Search');
  const sizes = await bar.locator('a, button').evaluateAll(els => els.map(e => e.getBoundingClientRect()).map(r => Math.min(r.width, r.height)));
  check(sizes.every(s => s >= 44), `every tab is at least 44px (${sizes.map(Math.round)})`);
  const barBox = await bar.boundingBox();
  check(Math.round(barBox.y + barBox.height) === 844, 'the tab bar sits on the bottom edge');
  const activeTab = () => mob.locator('#tabBar [aria-current="page"]').innerText().catch(() => '');
  check((await activeTab()).trim() === 'Home', 'Home is the current tab on the home page');
  for (const [hash, tab] of [['#/lesson/26-ai-for-everyone/what-is-ai', 'Learn'], ['#/labs', 'Practice'], ['#/daily/ai', 'Practice'], ['#/progress', 'Progress'], ['#/course', 'Learn']]) {
    await go(mob, hash);
    await mob.waitForFunction(t => document.querySelector('#tabBar [aria-current="page"]')?.textContent.trim() === t, tab);
    check(true, `${tab} is the current tab on ${hash}`);
  }
  check(await mob.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the tab bar adds no sideways scroll');
  await mob.locator('#tabBar [data-tab="search"]').click();
  await mob.locator('.search-overlay input').waitFor();
  check(await mob.locator('.search-overlay input').isVisible(), 'the Search tab opens search');
  await mob.keyboard.press('Escape');
  await mob.locator('#hamb').click();
  await mob.waitForFunction(() => document.getElementById('navLinks').classList.contains('open'));
  check(await bar.isHidden(), 'the tab bar steps aside while the full menu is open');
  await mob.locator('#hamb').click();
  await mob.locator('#tabBar a[data-tab="learn"]').click();
  await mob.waitForURL(url => url.pathname.startsWith('/lesson') || url.hash.startsWith('#/course') || url.hash.startsWith('#/lesson'));
  check(true, 'the Learn tab opens the course');

  check(errors.length === 0, 'no page errors: ' + errors.join('; '));
  console.log(`Easy navigation: ${checks} checks passed`);
} finally {
  await browser.close();
}
