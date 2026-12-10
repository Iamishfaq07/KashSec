#!/usr/bin/env node
// Tap-to-define: the first time a lesson uses one of its own key terms, the
// word opens that term's definition in place.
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
  await page.goto(BASE + '/lesson/11-web-security/idor.html');
  await page.locator('#content[aria-busy="false"]').waitFor();
  await page.locator('.term-tip').first().waitFor();
  const tips = page.locator('#content .term-tip');
  const terms = await tips.evaluateAll(els => els.map(e => e.dataset.term));
  check(terms.includes('IDOR') && terms.includes('BOLA'), `lesson key terms become tappable (${terms})`);
  check(new Set(terms).size === terms.length, 'each term is linked once, at its first use');
  check(await page.locator('#content :is(a, code, pre, h1, h2, h3, .key-terms) .term-tip').count() === 0,
    'links, code, headings and the key-terms list itself are left alone');
  const key = page.locator('ul.key-terms li', { hasText: 'IDOR' }).first();
  const def = (await key.locator('.kt-def').innerText()).trim();

  const idor = page.locator('#content .term-tip[data-term="IDOR"]');
  await idor.scrollIntoViewIfNeeded();
  await idor.click();
  const pop = page.locator('#termPop');
  await pop.waitFor();
  check((await pop.innerText()).includes(def), 'tapping shows the definition from the lesson key terms');
  check(await idor.getAttribute('aria-expanded') === 'true', 'the term reports it is expanded');
  const box = await pop.boundingBox();
  check(box.x >= 0 && box.x + box.width <= 390, 'the definition fits a phone screen');
  await page.keyboard.press('Escape');
  check(await pop.isHidden() && await page.evaluate(() => document.activeElement?.dataset.term === 'IDOR'), 'Escape closes it and returns focus to the term');
  await idor.focus();
  await page.keyboard.press('Enter');
  await pop.waitFor();
  check(true, 'the keyboard opens a definition too');
  await page.mouse.click(10, 300);
  check(await pop.isHidden(), 'tapping elsewhere closes it');
  await idor.click();
  await pop.waitFor();
  await page.evaluate(() => { location.hash = '#/labs'; });
  await page.waitForFunction(() => document.getElementById('termPop').hidden);
  check(true, 'leaving the lesson closes it');

  // Each definition links to the glossary, already filtered to that term.
  await page.goto(BASE + '/lesson/11-web-security/idor.html');
  await page.locator('#content .term-tip[data-term="IDOR"]').waitFor();
  await page.locator('#content .term-tip[data-term="IDOR"]').click();
  const more = page.locator('#termPop a[href^="#/glossary?q="]');
  check(await more.getAttribute('href') === '#/glossary?q=IDOR', 'the definition links to the glossary for that term');
  await more.click();
  await page.locator('#glossaryList .glossary-item').first().waitFor();
  check(await page.inputValue('#glossarySearch') === 'IDOR', 'the glossary opens filtered to the term');
  check(await page.locator('#glossaryList .glossary-item').count() >= 1 && await page.locator('#glossaryList .glossary-item').evaluateAll(items => items.every(i => i.textContent.toLowerCase().includes('idor'))), 'only matching terms are listed');
  check(await page.evaluate(() => document.title.startsWith('Cybersecurity glossary')), 'the filtered glossary keeps its page title');
  check(await page.locator('#termPop').isHidden(), 'the popover closes when you go to the glossary');
  await page.evaluate(() => { location.hash = '#/glossary?q=' + encodeURIComponent('<img src=x onerror=alert(1)>'); });
  await page.waitForTimeout(400);
  check(await page.locator('#glossaryList img').count() === 0, 'a query in the address is treated as text');
  check(errors.length === 0, 'no page errors: ' + errors.join('; '));
} finally { await browser.close(); }
console.log(`Term tips: ${checks} checks passed`);
