#!/usr/bin/env node
/*
 * The changelog and the legal pages keep their data out of app.js. These
 * checks make sure ordinary pages never download it, the pages that need
 * it still render, and a failed download offers a working retry.
 *
 *   node tests/lazy-data.spec.js   (expects a server on :8000)
 */
import fs from 'node:fs';
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const assert = (c, m) => { if (!c) throw new Error('FAIL: ' + m); console.log('  ok - ' + m); };

const app = fs.readFileSync('app.js', 'utf8');
assert(!/const CHANGELOG = \[/.test(app) && !/const LEGAL = \{/.test(app), 'app.js no longer carries the changelog or legal text');

const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
let failChangelog = false;
const fetched = [];
await ctx.route('**/*', r => {
  const url = new URL(r.request().url());
  if (url.origin !== new URL(BASE).origin) return r.abort();
  fetched.push(url.pathname);
  if (failChangelog && url.pathname.endsWith('/changelog.js')) return r.fulfill({ status: 503, body: 'down' });
  return r.continue();
});
await ctx.addInitScript(() => { if (window === window.top) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true })); });
const p = await ctx.newPage();
const errors = []; p.on('pageerror', e => errors.push(e.message));
const go = async h => { await p.evaluate(h => { location.hash = h; }, h); };

await p.goto(`${BASE}/index.html#/`); await p.waitForSelector('h1');
await go('#/labs'); await p.waitForSelector('.lab-card');
assert(!fetched.some(f => /\/(changelog|legal)\.js$/.test(f)), 'home and labs do not download changelog.js or legal.js');

failChangelog = true;
await go('#/changelog');
await p.waitForSelector('#dataRetry');
assert((await p.textContent('#app h1')).includes("Couldn’t load"), 'a failed changelog download explains itself');
failChangelog = false;
await p.click('#dataRetry');
await p.waitForSelector('.changelog .cl-entry');
assert(await p.locator('.cl-entry').count() > 10 && (await p.textContent('#app h1')) === "What's new", 'retry loads and renders the changelog');

await go('#/privacy'); await p.waitForFunction(() => /privacy/i.test(document.querySelector('#app h1')?.textContent || ''));
assert(fetched.filter(f => f.endsWith('/legal.js')).length === 1, 'the privacy page loads legal.js once');
await go('#/terms'); await p.waitForFunction(() => /terms/i.test(document.querySelector('#app h1')?.textContent || ''));
assert(fetched.filter(f => f.endsWith('/legal.js')).length === 1, 'the terms page reuses it without another download');
assert(errors.length === 0, 'no page errors: ' + errors.join(' | '));
await b.close();
console.log('Lazy data: checked.');
