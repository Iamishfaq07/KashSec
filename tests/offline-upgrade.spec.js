import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const upstream = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const worker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const previous = worker.replace(/const CACHE_VERSION = '[^']+'/, "const CACHE_VERSION = 'facade-previous-test'");
assert.notEqual(worker, previous);
let current = previous;
let routeUnavailable = false;
const proxy = createServer(async (request, response) => {
  if (routeUnavailable) return response.writeHead(503).end();
  if (request.url === '/sw.js') {
    return response.writeHead(200, { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-store' }).end(current);
  }
  try {
    const destination = new URL(request.url, upstream);
    if (destination.origin !== upstream.origin) return response.writeHead(400).end();
    const actual = await fetch(destination, { signal: AbortSignal.timeout(10000) });
    response.writeHead(actual.status, { 'Content-Type': actual.headers.get('content-type') || 'application/octet-stream' });
    response.end(Buffer.from(await actual.arrayBuffer()));
  } catch {
    response.writeHead(502).end();
  }
});
await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve));
const local = new URL(`http://127.0.0.1:${proxy.address().port}`);
let browser;
try {
  browser = process.env.KASH_BROWSER === 'webkit' ? await webkit.launch() : process.env.KASH_BROWSER === 'firefox' ? await firefox.launch() :
    await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const context = await browser.newContext();
  await context.route('**/*', route => new URL(route.request().url()).origin === local.origin ? route.continue() : route.abort());
  await context.addInitScript(() => {
    if (top === window && !localStorage.getItem('kashsec_state_v1')) {
      localStorage.setItem('kashsec_state_v1', '{"tourSeen":true,"notes":{"03-linux/terminal-basics":"Upgrade fixture note"}}');
    }
  });
  const page = await context.newPage();
  const lessonUrl = '/lesson/03-linux/terminal-basics.html';
  const source = '/course/03-linux/terminal-basics.md';
  const target = new URL(lessonUrl, local).href;
  await page.goto(target);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.evaluate(async url => {
    const result = await fetch(url);
    if (!result.ok) throw Error('Lesson source unavailable');
    await result.text();
    await caches.open('independent-app-cache');
  }, source);
  await page.waitForFunction(url => caches.open('kashsec-content').then(cache => cache.match(url)).then(Boolean), source);
  assert.ok(await page.evaluate(() => caches.keys().then(keys => keys.includes('kashsec-shell-facade-previous-test'))));
  current = worker;
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  const refresh = page.getByRole('button', { name: 'Refresh', exact: true });
  await refresh.waitFor();
  assert.ok(await page.evaluate(() => navigator.serviceWorker.getRegistration().then(reg => Boolean(reg.waiting))));
  await Promise.all([page.waitForEvent('load'), refresh.click()]);
  await page.waitForFunction(() => caches.keys().then(keys => !keys.includes('kashsec-shell-facade-previous-test')));
  assert.ok(await page.evaluate(() => caches.keys().then(keys => keys.includes('independent-app-cache'))));
  assert.ok(await page.evaluate(url => caches.open('kashsec-content').then(cache => cache.match(url)).then(Boolean), source));
  routeUnavailable = true;
  await page.goto(target);
  await page.getByRole('heading', { name: 'Meet the terminal', exact: true, level: 1 }).waitFor();
  const notes = page.locator('#lessonNotes');
  await notes.waitFor({ state: 'attached' });
  assert.equal(await notes.inputValue(), 'Upgrade fixture note');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('kashsec_state_v1')).notes['03-linux/terminal-basics']), 'Upgrade fixture note');
  console.log('PASS: direct lesson loads register the root worker, an approved update preserves saved content and unrelated caches, and notes reload offline.');
} finally {
  await browser?.close();
  await new Promise(resolve => proxy.close(resolve));
}
