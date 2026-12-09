#!/usr/bin/env node
// Beginners search in questions ("what is hacking", "wifi hacking", "learn
// ai"). When the exact phrase finds little, search falls back to the
// meaningful words, word endings, spelling variants and synonyms, with
// beginner paths first on a tie. Exact-phrase results always stay on top.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await ctx.addInitScript(() => localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true })));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/');
  await page.evaluate(() => Promise.all([loadSearchBodies?.(), new Promise(r => setTimeout(r, 0))]).catch(() => {}));
  await page.waitForFunction(() => typeof SEARCH_CONTENT !== 'undefined' && Array.isArray(SEARCH_CONTENT) && SEARCH_CONTENT.length > 400, null, { timeout: 30000 });
  const search = q => page.evaluate(q => searchAll(q).filter(r => !r.run).map(r => ({ title: r.title, url: r.url })), q);

  const hacking = await search('what is hacking');
  check(hacking.length >= 5 && hacking.slice(0, 5).some(r => /hacker|hacking/i.test(r.title)), `"what is hacking" finds hacking lessons (${hacking.slice(0, 3).map(r => r.title)})`);
  const wifi = await search('wifi hacking');
  check(wifi.some(r => /wireless/i.test(r.title)), '"wifi hacking" finds the wireless pentesting lesson (Wi-Fi and wireless count)');
  const job = await search('ethical hacker job');
  check(job.slice(0, 5).some(r => /ethical hacking|hackers/i.test(r.title)), '"ethical hacker job" finds ethical hacking careers');
  const ai = await search('learn ai');
  check(ai[0]?.url === '#/lesson/26-ai-for-everyone', `"learn ai" opens with AI for Everyone (${ai[0]?.title})`);
  const start = await search('how to start');
  check(start.length >= 5, '"how to start" gives beginners something to open');
  const firewall = await search('firewall');
  check(/firewall/i.test(firewall[0]?.title), 'an exact single-word search keeps its exact results on top');
  check(await page.evaluate(() => searchTerms('what is the').length === 0), 'filler words alone search for nothing extra');
  check(await page.evaluate(() => { const t = searchTerms('ai'); return !t[0].some(a => typeof a !== 'string' && a.test('maintain')); }), '"ai" does not match inside other words');

  await page.locator('#searchBtn').click();
  await page.locator('#searchInput').fill('what is hacking');
  await page.locator('#searchResults .search-result').first().waitFor();
  check(await page.locator('#searchResults .search-empty').count() === 0, 'the search box no longer says nothing matched');
  check(errors.length === 0, 'no page errors: ' + errors.join('; '));
} finally { await browser.close(); }
console.log(`Smart search: ${checks} checks passed`);
