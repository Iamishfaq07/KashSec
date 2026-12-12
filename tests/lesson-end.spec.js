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

  const tick = page.locator('#sbNav [aria-current="page"] .sb-complete');
  await page.locator('#completeBtn').click();
  check(await tick.textContent()==='Completed','sidebar marks the completed lesson');
  check((await page.locator('#finishAndContinue').textContent()).trim() === 'Continue →', 'marking the lesson complete updates the panel button');
  await page.locator('#completeBtn').click();
  check(await tick.count()===0,'sidebar clears the mark when completion is undone');
  check((await page.locator('#finishAndContinue').textContent()).trim() === 'Finish and continue →', 'unmarking it restores Finish and continue');

  await page.locator('#finishAndContinue').click();
  await page.waitForFunction(() => location.hash === '#/lesson/02-networking/routing-basics' || location.pathname.includes('routing-basics'));
  check(await page.evaluate(() => isComplete('02-networking', 'what-is-a-network')), 'Finish and continue marks the lesson done and moves on');

  const lastOfPath = await page.evaluate(() => { const p = PATHS.find(x => x.id === '02-networking'); return p.subs[p.subs.length - 1].id; });
  await page.evaluate(id => navigateTo('#/lesson/02-networking/' + id), lastOfPath);
  await page.locator('.lesson-end.is-new-path').waitFor();
  check((await page.locator('.lesson-end .le-kicker').textContent()).includes('a new path, Operating Systems & Linux'), 'the last lesson of a path names the next path');

  const bridgeCase = await page.evaluate(() => {
    const source = findPath('05-web-basics');
    const target = findPath('11-web-security');
    const complete = (path, subs = path.subs) => {
      for(const sub of subs) STATE.completed[lessonKey(path.id, sub.id)] = Date.now();
    };
    complete(findPath('02-networking'));
    complete(source, source.subs.slice(0, -1));
    complete(target, target.subs.slice(0, 1));
    const last = source.subs.at(-1).id;
    return {hash: `#/lesson/${source.id}/${last}`, href: `#/lesson/${target.id}/${target.subs[1].id}`, last};
  });
  await page.evaluate(hash => navigateTo(hash), bridgeCase.hash);
  const bridge = page.locator('#lessonPathBridge .path-bridge');
  await bridge.waitFor();
  check(await bridge.locator('a').getAttribute('href') === bridgeCase.href &&
    (await bridge.textContent()).includes('last prerequisite'), 'a learner can see a ready downstream path and its first unfinished lesson');
  await page.locator('#completeBtn').click();
  check((await bridge.textContent()).includes('You’ve completed'), 'the bridge updates when the learner finishes the path');
  await page.locator('#completeBtn').click();
  await page.locator('.notes-panel summary').click();
  await page.locator('#lessonNotes').fill('Keep my notes when exploring another path.');
  await bridge.locator('a').click();
  await page.waitForFunction(href => activeRoute() === href, bridgeCase.href);
  check(await page.evaluate(id => !isComplete('05-web-basics', id) &&
    getNote('05-web-basics', id) === 'Keep my notes when exploring another path.', bridgeCase.last),
    'exploring a path preserves notes and leaves lesson completion to the learner');

  await page.evaluate(hash => {
    const webSecurity = findPath('11-web-security');
    for(const sub of webSecurity.subs) STATE.completed[lessonKey(webSecurity.id, sub.id)] = Date.now();
    STATE.studyPlan.pathId = '21-api-security';
    navigateTo(hash);
  }, bridgeCase.hash);
  await bridge.waitFor();
  check((await bridge.locator('a').getAttribute('href')).startsWith('#/lesson/21-api-security/'),
    'the bridge prefers the learner’s saved focus when its prerequisites are ready');

  const last = await page.evaluate(() => { const p = PATHS[PATHS.length - 1]; return p.id + '/' + p.subs[p.subs.length - 1].id; });
  await page.evaluate(k => navigateTo('#/lesson/' + k), last);
  await page.locator('.lesson-end a[href="#/quiz/final"]').waitFor();
  check((await page.locator('#finishAndContinue').textContent()).includes('Finish lesson') && await page.locator('.lesson-end a[rel="next"]').count() === 0, 'the last lesson of the course points to the final exam');
  await page.locator('#finishAndContinue').click();
  await page.reload();
  check((await page.locator('#finishAndContinue').textContent()).includes('Lesson finished'),
    'the last-course completion label is restored from saved progress');

  check(errors.length === 0, `no page errors (${errors.join('; ')})`);
  console.log(`Lesson end: ${checks} checks passed`);
} finally {
  await browser.close();
}
