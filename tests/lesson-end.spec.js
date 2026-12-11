#!/usr/bin/env node
// The end of a lesson is one panel: the next lesson by name, one button that
// finishes this lesson and moves on, and a quiet link back.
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

  await page.goto(BASE + '/#/lesson/02-networking/what-is-a-network');
  const end = page.locator('.lesson-end');
  await end.waitFor();
  check(await page.locator('.lesson-end').count() === 1, 'a lesson has one end panel');
  check((await end.locator('.le-kicker').textContent()).trim() === 'Up next: lesson 2 of 20', 'the panel says where the next lesson sits in the path');
  const next = end.locator('a[rel="next"]');
  check(await next.getAttribute('href') === '#/lesson/02-networking/routing-basics' && (await next.textContent()).trim() === 'Routing basics', 'the next lesson title is a real link');
  check((await end.locator('.le-desc').textContent()).includes('default gateway'), 'the next lesson description is shown');
  check(await end.locator('a[rel="prev"]').getAttribute('href') === '#/lesson/01-introduction/security-mindset-lab', 'going back is a link to the previous lesson');
  check((await page.locator('#finishAndContinue').textContent()).trim() === 'Finish and continue →', 'an unfinished lesson offers Finish and continue');

  await page.locator('#completeBtn').click();
  check((await page.locator('#finishAndContinue').textContent()).trim() === 'Continue →', 'marking the lesson complete updates the panel button');
  await page.locator('#completeBtn').click();
  check((await page.locator('#finishAndContinue').textContent()).trim() === 'Finish and continue →', 'unmarking it restores Finish and continue');

  await page.locator('#finishAndContinue').click();
  await page.waitForFunction(() => location.hash === '#/lesson/02-networking/routing-basics' || location.pathname.includes('routing-basics'));
  check(await page.evaluate(() => isComplete('02-networking', 'what-is-a-network')), 'Finish and continue marks the lesson done and moves on');

  const lastOfPath = await page.evaluate(() => { const p = PATHS.find(x => x.id === '02-networking'); return p.subs[p.subs.length - 1].id; });
  await page.evaluate(id => navigateTo('#/lesson/02-networking/' + id), lastOfPath);
  await page.locator('.lesson-end.is-new-path').waitFor();
  check((await page.locator('.lesson-end .le-kicker').textContent()).includes('a new path, Operating Systems & Linux'), 'the last lesson of a path names the next path');

  const last = await page.evaluate(() => { const p = PATHS[PATHS.length - 1]; return p.id + '/' + p.subs[p.subs.length - 1].id; });
  await page.evaluate(k => navigateTo('#/lesson/' + k), last);
  await page.locator('.lesson-end a[href="#/quiz/final"]').waitFor();
  check((await page.locator('#finishAndContinue').textContent()).includes('Finish lesson') && await page.locator('.lesson-end a[rel="next"]').count() === 0, 'the last lesson of the course points to the final exam');

  check(errors.length === 0, `no page errors (${errors.join('; ')})`);
  console.log(`Lesson end: ${checks} checks passed`);
} finally {
  await browser.close();
}
