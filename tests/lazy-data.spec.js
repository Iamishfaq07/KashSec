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
let invalidResources = false;
const fetched = [];
await ctx.route('**/*', r => {
  const url = new URL(r.request().url());
  if (url.origin !== new URL(BASE).origin) return r.abort();
  fetched.push(url.pathname);
  if (failChangelog && url.pathname.endsWith('/changelog.js')) return r.fulfill({ status: 503, body: 'down' });
  if (invalidResources && url.pathname.endsWith('/resource-hub.js')) {
    return r.fulfill({ status: 200, contentType: 'text/javascript', body: '// missing bundle data' });
  }
  return r.continue();
});
await ctx.addInitScript(() => { if (window === window.top) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true })); });
const p = await ctx.newPage();
const errors = []; p.on('pageerror', e => errors.push(e.message));
const go = async h => { await p.evaluate(h => { location.hash = h; }, h); };

await p.goto(`${BASE}/index.html#/`); await p.waitForSelector('h1');
await go('#/labs'); await p.waitForSelector('.lab-card');
assert(!fetched.some(f => /\/(changelog|legal|resource-hub)\.js$/.test(f)), 'home and labs leave all three bundles unloaded');
await go('#/roadmap/soc');
await p.locator('.cr-role-title').waitFor();
assert(!fetched.some(f => f.endsWith('/resource-hub.js')), 'the career roadmap also leaves the resource listing deferred');
invalidResources = true;
await go('#/resources');
await p.waitForSelector('#dataRetry');
invalidResources = false;
await p.click('#dataRetry');
await p.locator('.rh-cat').first().waitFor();
assert(await p.locator('.rh-cat .rh-card').count() >= 100, 'a missing data symbol offers retry and restores the resource listing');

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
await ctx.close();

const offline = await b.newContext();
try {
  await offline.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin
    ? route.continue() : route.abort());
  await offline.addInitScript(() => {
    if (!localStorage.getItem('kashsec_state_v1')) {
      localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true }));
    }
  });
  const page = await offline.newPage();
  await page.goto(`${BASE}/#/changelog`);
  await page.waitForSelector('.changelog .cl-entry');
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.reload();
  await page.waitForSelector('.changelog .cl-entry');
  await page.waitForFunction(async () => Boolean(await caches.match('/changelog.js')));
  await offline.setOffline(true);
  await page.reload();
  await page.waitForSelector('.changelog .cl-entry');
  assert(true, 'a deep-linked changelog opens online and reloads from cache offline');

  await page.evaluate(() => { location.hash = '#/privacy'; });
  await page.waitForSelector('#dataRetry');
  assert((await page.textContent('#app h1')).startsWith('Couldn’t load'), 'an uncached legal bundle shows recovery offline');
  await offline.setOffline(false);
  await page.click('#dataRetry');
  await page.getByRole('heading', { level: 1, name: /privacy/i }).waitFor();
  await page.waitForFunction(async () => Boolean(await caches.match('/legal.js')));
  await offline.setOffline(true);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: /privacy/i }).waitFor();
  assert(true, 'legal content reloads offline after a successful retry');

  await offline.setOffline(false);
  await page.goto(`${BASE}/#/resources`);
  await page.locator('.rh-cat').first().waitFor();
  await page.waitForFunction(async () => Boolean(await caches.match('/resource-hub.js')));
  await offline.setOffline(true);
  await page.reload();
  await page.locator('.rh-cat').first().waitFor();
  assert(true, 'the resource list reloads offline after opening it online');
} finally {
  await b.close();
}
console.log('Lazy data: checked.');
