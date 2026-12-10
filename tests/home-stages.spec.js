#!/usr/bin/env node
// The home roadmap shows the five course stages with progress and one next
// step for the stage the learner is in.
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
  await page.goto(BASE + '/#/');
  await page.locator('#homeStages .home-stage').first().waitFor();

  const stages = await page.locator('#homeStages .home-stage').evaluateAll(els => els.map(e => e.dataset.stage));
  check(stages.join() === 'start,beginner,intermediate,advanced,any', `home lists the five stages in order (${stages})`);
  check(await page.locator('#homeStages .home-stage.is-current').getAttribute('data-stage') === 'start', 'a new learner is in stage 1');
  const first = page.locator('.home-stage.is-current .home-stage-action a');
  check(await first.getAttribute('href') === '#/lesson/00-fresher-basics/what-is-a-computer' && (await first.innerText()).startsWith('Start'), 'stage 1 starts with lesson 1');
  const chips = await page.locator('#homeStages .home-stage-paths a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  check(chips.length === await page.evaluate(() => PATHS.length), 'every path is linked from its stage');
  check(await page.locator('#homeStages .path-card').count() === 0, 'the 27 path cards are gone from home');
  check(await page.locator('.home-stage[data-stage="beginner"] .home-stage-paths').isHidden(), 'on a phone only the current stage lists its paths');

  // Finish every stage 1 lesson: the next step becomes the stage check.
  await page.evaluate(() => {
    PATHS.filter(p => levelTier(p.level) === 'start').forEach(p => p.subs.forEach(s => { STATE.completed[lessonKey(p.id, s.id)] = Date.now(); }));
    saveState();
    location.hash = '#/course';
  });
  await page.locator('#coursePaths').waitFor();
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('#homeStages').waitFor();
  check(await page.locator('.home-stage.is-current .home-stage-action a').getAttribute('href') === '#/quiz/stage-start', 'with every lesson done, stage 1 points to its stage check');

  // Pass the check: stage 2 becomes current.
  await page.evaluate(() => {
    STATE.stageChecks.start = { score: 10, total: 10, pct: 100, passed: true, ts: Date.now(), answers: [] };
    saveState();
    location.hash = '#/course';
  });
  await page.locator('#coursePaths').waitFor();
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('#homeStages').waitFor();
  check(await page.locator('.home-stage[data-stage="start"]').evaluate(e => e.classList.contains('is-cleared')), 'a passed stage is marked cleared');
  check(await page.locator('.home-stage.is-current').getAttribute('data-stage') === 'beginner', 'the next stage becomes current');
  check(await page.locator('.home-stage.is-current .home-stage-action a').getAttribute('href') === '#/lesson/02-networking/what-is-a-network', 'stage 2 starts with its first lesson');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `no sideways scroll on a phone (${overflow}px)`);
  check(errors.length === 0, `no page errors (${errors})`);
  console.log(`Home stages: ${checks} checks passed`);
} finally {
  await browser.close();
}
