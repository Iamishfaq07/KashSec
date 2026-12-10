#!/usr/bin/env node
// Stage checks close each course stage with ten questions from its paths,
// and a path certificate unlocks once a path's lessons and quiz are done.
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

  await page.goto(BASE + '/#/course');
  await page.locator('.stage-check').first().waitFor();
  const rows = await page.locator('.stage-check').evaluateAll(els => els.map(e => e.dataset.stageCheck));
  check(rows.join() === 'start,beginner,intermediate,advanced,any', `every stage ends with a stage check (${rows})`);
  check(await page.locator('.path-group[data-group="start"] .stage-check a[href="#/quiz/stage-start"]').count() === 1, 'the check sits inside its own stage');

  // Answer the "Start here" check correctly.
  await page.evaluate(() => { location.hash = '#/quiz/stage-start'; });
  await page.locator('.quiz-opt').first().waitFor();
  check((await page.locator('.quiz-qn').innerText()).toLowerCase().includes('of 10'), 'the check asks ten questions');
  const correct = await page.evaluate(() => stageCheckQuiz('start').questions.map(q => q.correct));
  const fromPaths = await page.evaluate(() => {
    const ids = PATHS.filter(p => levelTier(p.level) === 'start').map(p => p.id);
    return stageCheckQuiz('start').questions.map(q => ids.find(id => QUIZZES[id].questions.includes(q)));
  });
  check(new Set(fromPaths).size >= 2 && fromPaths.every(Boolean), `questions come from several paths in the stage (${new Set(fromPaths).size})`);
  for (const answer of correct) {
    await page.locator(`.quiz-opt[data-oi="${answer}"]`).click();
    await page.locator('#quizNextBtn').click();
  }
  await page.locator('.quiz-result-msg').waitFor();
  check((await page.locator('.quiz-result-msg').innerText()).includes('cleared'), 'a full score clears the stage');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('kashsec_state_v1')).stageChecks?.start);
  check(saved?.passed && saved.pct === 100, 'the result is saved');
  check(await page.locator('a[href="#/course"]').filter({ hasText: 'Back to the course' }).count() === 1, 'the result links back to the course');

  await page.evaluate(() => { location.hash = '#/course'; });
  await page.locator('.stage-check.is-passed[data-stage-check="start"]').waitFor();
  check((await page.locator('.stage-check[data-stage-check="start"]').innerText()).includes('100%'), 'the course page shows the stage as cleared');
  await page.evaluate(() => { location.hash = '#/progress'; });
  await page.locator('.stage-badge.is-passed[data-stage-badge="start"]').waitFor();
  check(await page.locator('.stage-badge.is-passed').count() === 1, 'My Progress shows one cleared stage');
  check(await page.evaluate(() => !!STATE.achievements['stage-cleared']), 'clearing a stage earns the Stage Cleared badge');
  await page.evaluate(() => { location.hash = '#/quiz/stage-nope'; });
  await page.waitForTimeout(300);
  check(await page.locator('.quiz-opt').count() === 0, 'an unknown stage is not a quiz');

  // Path certificate: locked, then unlocked.
  await page.evaluate(() => { location.hash = '#/certificate/00-fresher-basics'; });
  await page.locator('.cert-steps').waitFor();
  check(await page.locator('.cert-steps li').count() === 2 && await page.locator('.cert-steps li.is-done').count() === 0, 'a fresh path certificate lists two steps to do');
  await page.evaluate(() => {
    const p = findPath('00-fresher-basics');
    p.subs.forEach(s => { STATE.completed[lessonKey(p.id, s.id)] = Date.now(); });
    STATE.quizScores[p.id] = { score: 9, total: 10, pct: 90, passed: true, ts: 1, answers: [] };
    saveState();
    location.hash = '#/lesson/00-fresher-basics';
  });
  await page.locator('a[href="#/certificate/00-fresher-basics"]').first().waitFor();
  check((await page.locator('a[href="#/certificate/00-fresher-basics"]').first().innerText()).includes('Get your path certificate'), 'the finished path offers its certificate');
  await page.evaluate(() => { location.hash = '#/certificate/00-fresher-basics'; });
  await page.fill('#certNameInput', 'Test Learner');
  await page.locator('#certForm button[type="submit"]').click();
  await page.locator('#certCanvas').waitFor();
  check(await page.evaluate(() => pathCertScope(findPath('00-fresher-basics')).canvasBody.includes('Computer Basics')), 'the certificate names the path');
  check(await page.evaluate(() => { const d = document.getElementById('certCanvas').getContext('2d').getImageData(700, 500, 1, 1).data; return d[3] > 0; }), 'the certificate is drawn');
  await page.evaluate(() => { location.hash = '#/progress'; });
  await page.locator('[data-path-cert="00-fresher-basics"]').waitFor();
  check(true, 'My Progress lists the earned path certificate');
  await page.evaluate(() => { location.hash = '#/certificate'; });
  await page.locator('.cert-locked').waitFor();
  check((await page.locator('.cert-locked').innerText()).includes('Final Exam'), 'the course certificate still needs the Final Exam');
  check(errors.length === 0, `no page errors (${errors})`);
  console.log(`Stage checks: ${checks} checks passed`);
} finally {
  await browser.close();
}
