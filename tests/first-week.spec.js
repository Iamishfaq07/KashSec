#!/usr/bin/env node
// Start here offers a fixed first week: a lesson and an activity a day,
// ticked off from saved progress.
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
  await page.goto(BASE + '/#/start');
  await page.locator('#firstWeek').waitFor();

  check(await page.locator('#firstWeek .sg-day').count() === 7, 'the plan has seven days');
  check(await page.locator('#firstWeek .sg-day').evaluateAll(days => days.every(d => d.querySelectorAll('a').length === 2)), 'each day has a lesson and an activity');
  check((await page.locator('.sg-week-count').innerText()).includes('0/7'), 'a new learner has done no days');
  check(await page.locator('.sg-day.is-today').getAttribute('data-day') === '1', 'day 1 is up next');
  check(await page.locator('#sgWeekContinue').getAttribute('href') === '#/lesson/00-fresher-basics/what-is-a-computer', 'continue opens the first lesson');

  // Every link in the plan resolves to real content.
  const links = await page.locator('#firstWeek .sg-day a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  const broken = await page.evaluate(hrefs => hrefs.filter(h => {
    let m;
    if ((m = h.match(/^#\/lesson\/([^/]+)\/([^/]+)$/))) return !findSubContext(m[1], m[2]);
    if ((m = h.match(/^#\/labs\/(.+)$/))) return !LABS.some(l => l.id === m[1]);
    if ((m = h.match(/^#\/playground\/(.+)$/))) return !KashLearningGuide.FIRST_WEEK.some(d => d.activity.id === m[1]);
    return true;
  }), links);
  check(broken.length === 0, `every step links to real content (${broken})`);
  check(!(await page.locator('#firstWeek').innerText()).match(/\b(undefined|null)\b/), 'no missing titles');

  await page.locator('#sgWeekJump').click();
  check(await page.evaluate(() => document.activeElement?.id === 'sgWeekHeading'), 'the jump button moves focus to the plan');

  // Finish day 1 and half of day 2.
  await page.evaluate(() => {
    STATE.completed[lessonKey('00-fresher-basics', 'what-is-a-computer')] = Date.now();
    STATE.playgroundCompleted.network = Date.now();
    STATE.completed[lessonKey('00-fresher-basics', 'how-internet-works')] = Date.now();
    saveState();
    location.hash = '#/course';
  });
  await page.locator('#coursePaths').waitFor();
  await page.evaluate(() => { location.hash = '#/start'; });
  await page.locator('#firstWeek').waitFor();
  check((await page.locator('.sg-week-count').innerText()).includes('1/7'), 'finishing both steps completes a day');
  check(await page.locator('.sg-day[data-day="1"]').evaluate(d => d.classList.contains('is-done') && d.textContent.includes('Day 1')), 'a finished day is marked and still named');
  check(await page.locator('.sg-day.is-today').getAttribute('data-day') === '2', 'day 2 is up next');
  check(await page.locator('#sgWeekContinue').getAttribute('href') === '#/labs/terminal', 'continue skips the finished half of the day');
  const weekLabs = await page.evaluate(() => KashLearningGuide.FIRST_WEEK.map(d => d.activity.id));
  check(['fakelogin', 'linkcheck', 'twofactor'].every(id => weekLabs.includes(id)), `the week uses the beginner security labs (${weekLabs})`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `no sideways scroll on a phone (${overflow}px)`);
  check(errors.length === 0, `no page errors (${errors})`);
  console.log(`First week: ${checks} checks passed`);
} finally {
  await browser.close();
}
