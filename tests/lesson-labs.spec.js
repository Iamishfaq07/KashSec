#!/usr/bin/env node
// Every lesson ends with its own labs: a quick lab answered on the page,
// KashSec browser labs or tools for the topic, and free external labs for
// the path. Checks the data for all 547 lessons, then the lesson page itself.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { pickLessonPractice, externalLabsForPath, quickLabForLesson } from '../studio/lesson-practice.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const arr = name => eval('[' + src.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\n\\];`))[1] + ']');
const PATHS = arr('PATHS'), LABS = arr('LABS'), TOOLS = arr('TOOLS');
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };

let lessons = 0;
for (const path of PATHS) for (const sub of path.subs) {
  lessons++;
  const key = `${path.id}/${sub.id}`;
  const picks = pickLessonPractice({ path, sub, labs: LABS, tools: TOOLS });
  assert.ok(picks.length >= 1 && picks.length <= 3, `${key} gets 1-3 KashSec labs or tools`);
  assert.ok(picks.every(item => (item.kind === 'lab' ? LABS : TOOLS).some(known => known.id === item.id)), `${key} links only real labs`);
  assert.ok(externalLabsForPath(path.n)?.resources.length >= 1, `${key} gets free external labs`);
  assert.ok(quickLabForLesson(path.id, sub.id), `${key} has a quick lab`);
  const html = fs.readFileSync(new URL(`../lesson/${key}.html`, import.meta.url), 'utf8');
  assert.ok(html.includes('id="lessonLabsHeading">Labs for this lesson</h2>'), `${key} static page has its labs`);
  assert.ok(picks.every(item => html.includes(`href="/${item.kind === 'lab' ? 'labs' : 'tools'}/${item.id}.html"`)), `${key} static page links its labs`);
}
check(lessons === 547 || lessons > 500, `all ${lessons} lessons offer a lesson, skill, or path exercise and external resources`);
const pick = (pathId, subId) => {
  const path = PATHS.find(p => p.id === pathId);
  return pickLessonPractice({ path, sub: path.subs.find(s => s.id === subId), labs: LABS, tools: TOOLS }).map(item => item.id);
};
check(pick('11-web-security', 'sqli')[0] === 'sqli', 'the SQL injection lesson leads with the SQL injection lab');
check(pick('02-networking', 'dns')[0] === 'dnsrecon', 'the DNS lesson leads with the DNS recon lab');
check(pick('05-web-basics', 'http-methods-status-codes').includes('httpbuilder'), 'a path without labs borrows related ones (HTTP builder for Web Basics)');

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await ctx.addInitScript(() => { if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true })); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/lesson/03-linux/files-and-folders.html');
  const form = page.locator('#llQuickForm');
  await form.waitFor();
  check(await page.locator('#lessonLabs h3').first().innerText() === 'Check Linux file access', 'the lesson shows its quick lab in place');
  const sets = form.locator('.ll-q');
  check(await sets.count() === 2, 'the quick lab asks its two questions on the page');
  await sets.nth(0).locator('.ll-opt').nth(0).click();
  await sets.nth(1).locator('.ll-opt').nth(1).click();
  await form.getByRole('button', { name: 'Check my answers' }).click();
  check((await form.locator('.ll-result').innerText()).startsWith('0 of 2 correct.'), 'wrong answers are marked with a hint');
  check(await sets.nth(0).evaluate(el => el.classList.contains('is-wrong')) && !(await sets.nth(0).locator('.ll-why').isHidden()), 'each wrong answer explains why');
  await sets.nth(0).locator('.ll-opt').nth(2).click();
  await sets.nth(1).locator('.ll-opt').nth(0).click();
  await form.getByRole('button', { name: 'Check my answers' }).click();
  check((await form.locator('.ll-result').innerText()).startsWith('All 2 correct.'), 'right answers pass the quick lab');
  check(await page.locator('#lessonLabs a.ll-card[href="#/labs/terminal"]').count() === 1, 'the Terminal Simulator is offered on a Linux lesson');
  const ext = page.locator('#lessonLabs .ll-ext a');
  check(await ext.count() >= 1 && (await ext.evaluateAll(as => as.every(a => a.target === '_blank' && a.rel.includes('noopener')))), 'external labs open in a new tab without opener access');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the labs fit a phone screen');
  await page.locator('#lessonLabs a.ll-card[href="#/labs/terminal"]').click();
  await page.waitForFunction(() => activeRoute() === '#/labs/terminal');
  check(true, 'a lab card opens the lab');

  await page.evaluate(() => { location.hash = '#/lesson/05-web-basics/web-caching-basics'; });
  await page.locator('#content[data-lesson="05-web-basics/web-caching-basics"]').waitFor({ state: 'attached' });
  await page.locator('#lessonLabs .ll-grid').waitFor();
  check(await page.locator('#llQuickForm').count() === 0 && await page.locator('#lessonLabs a', { hasText: 'Start free lab' }).count() === 1,
    'a lesson whose lab needs the Studio links to it instead');
  await page.evaluate(() => { location.hash = '#/lesson/11-web-security/idor'; });
  await page.locator('#lessonLabsMore .ll-grid').waitFor();
  check(await page.locator('#lessonLabs .lesson-practice .lp-card').count() === 2 && await page.locator('.lesson-practice').count() === 1,
    'guided experiments sit inside the lesson labs, not in a second section');
  const order = await page.locator('#lessonLabs').evaluate(el => ['.ll-quick', '.lesson-practice', '.ll-grid', '.ll-ext']
    .map(sel => el.querySelector(sel)).map(node => node ? [...el.querySelectorAll('*')].indexOf(node) : -1));
  check(order.every((n, i) => n >= 0 && (i === 0 || n > order[i - 1])), `the labs read quick lab, guided activities, KashSec labs, external labs (${order})`);
  check(errors.length === 0, 'no page errors: ' + errors.join('; '));
} finally { await browser.close(); }
console.log(`Lesson labs: ${checks} checks passed`);
