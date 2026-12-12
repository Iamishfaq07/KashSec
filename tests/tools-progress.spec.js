#!/usr/bin/env node
// The tools page is grouped by task, and My Progress greets a new learner
// with ways to start instead of a page of zeros.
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

  await page.goto(BASE + '/#/tools');
  await page.locator('.tool-groups .lab-group').first().waitFor();
  const groups = await page.locator('.tool-groups .lab-group').evaluateAll(els => els.map(g => ({ id: g.dataset.group, n: g.querySelectorAll('.lab-card').length, h: g.querySelector('h2')?.textContent })));
  check(groups.length >= 5 && groups.every(g => g.n > 0 && g.h), `tools sit in named groups (${groups.map(g => g.id + ':' + g.n)})`);
  const hrefs = await page.locator('.tool-groups .lab-card').evaluateAll(as => as.map(a => a.getAttribute('href')));
  const total = await page.evaluate(() => TOOLS.length);
  check(hrefs.length === total && new Set(hrefs).size === total, `every tool appears exactly once (${hrefs.length}/${total})`);
  check(await page.evaluate(() => toolGroups().flatMap(g => g.tools).length === TOOLS.length), 'a tool missing from the groups would still be shown');
  await page.fill('#cardFilter', 'subnet');
  const shown = await page.locator('.tool-groups .lab-group:not([hidden])').evaluateAll(els => els.map(g => g.dataset.group));
  check(shown.join() === 'network', `filtering hides groups with no matching tools (${shown})`);
  check((await page.locator('#cardFilterCount').textContent()).includes(' of '), 'the count reports the filtered number');

  await page.selectOption('#cardGroup','career');
  check(await page.locator('.tool-groups .lab-group:not([hidden])').count()===0,'category combines with tool search');
  await page.fill('#cardFilter','');
  check(await page.locator('.tool-groups .lab-group:not([hidden])').getAttribute('data-group')==='career',
    'only the selected tool group remains');
  await page.reload();
  check(await page.inputValue('#cardGroup')==='career','the category survives reload');
  await page.locator('#resetCards').click();
  check(await page.locator('.tool-groups .lab-card:not(.is-filtered)').count()===total,'reset restores all tools');
  await page.evaluate(() => { location.hash = '#/progress'; });
  await page.locator('#hubWelcome').waitFor();
  const cards = await page.locator('#hubWelcome a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  check(cards.length === 3 && cards.includes('#/start'), `a new learner sees three ways to start (${cards})`);
  check(await page.locator('#shareCard').count() === 0, 'there is no share card before anything is done');
  check(await page.locator('.hub-h', { hasText: 'Activity' }).count() === 0, 'the empty activity grid is hidden');

  await page.evaluate(() => {
    STATE.completed[lessonKey('00-fresher-basics', 'what-is-a-computer')] = Date.now();
    saveState();
    location.hash = '#/tools';
  });
  await page.locator('.tool-groups').waitFor();
  await page.evaluate(() => { location.hash = '#/progress'; });
  await page.locator('.hub-grid').first().waitFor();
  check(await page.locator('#hubWelcome').count() === 0, 'the welcome goes away after the first lesson');
  check(await page.locator('#shareCard').count() === 1, 'the share card returns once there is progress');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `no sideways scroll on a phone (${overflow}px)`);
  check(errors.length === 0, `no page errors (${errors})`);
  console.log(`Tools and progress: ${checks} checks passed`);
} finally {
  await browser.close();
}
