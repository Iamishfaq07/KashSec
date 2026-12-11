import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { studioPages } from '../studio/model.js';
import { runtimeAssets } from './runtime-assets.js';

// Run against a local Wrangler instance so the asset matcher and edge-style
// HTML redirects are exercised, rather than Python's unrestricted file server.
const base = new URL(process.env.ASSET_BASE || 'http://127.0.0.1:3001');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use a local Wrangler instance');
const get = path => fetch(new URL(path, base), { signal: AbortSignal.timeout(10000) });

const assets = runtimeAssets();
for (let index = 0; index < assets.length; index += 16) {
  await Promise.all(assets.slice(index, index + 16).map(async path => {
    const response = await get(path);
    await response.arrayBuffer();
    assert.equal(response.status, 200, path);
    const type = response.headers.get('content-type') || '';
    if (path.endsWith('.js')) assert.match(type, /javascript/i, path);
    else if (path.endsWith('.css')) assert.match(type, /text\/css/i, path);
    else if (path !== '/') assert.doesNotMatch(type, /text\/html/i, path);
  }));
}
console.log(`PASS: ${assets.length} discovered runtime assets are served.`);

for (const page of studioPages()) {
  const response = await get(page.path);
  assert.equal(response.status, 200, page.path);
  assert.ok((await response.text()).includes('<main'), page.path);
}

for (const [path, token] of [
  ['/', 'KashSec'], ['/lesson/03-linux/terminal-basics', '<article'],
  ['/practice/', 'Practice'], ['/passport/view/', 'noindex,nofollow,noarchive'], ['/certlab/security-plus/', 'Security+'],
  ['/research/', 'Research'], ['/course/03-linux/terminal-basics.md', '# '],
  ['/changelog.js', 'const CHANGELOG'], ['/legal.js', 'const LEGAL'],
  ['/resource-hub.js', 'const RESOURCE_HUB'],
  ['/tasks.js', 'const TASKS'], ['/downloads/expert_security_lab.py', 'import '],
  ['/studio/model.js', 'STUDIO_VERSION'], ['/sw.js', 'CACHE'],
  ['/sitemap.xml', 'kashsec.com'], ['/vendor/marked.min.js', 'marked']
]) {
  const response = await get(path);
  assert.equal(response.status, 200, path);
  assert.ok((await response.text()).includes(token), path);
}

for (const path of [
  '/tasks-source.js', '/generate-tasks.js', '/package-lock.json', '/README.md',
  '/wrangler.jsonc', '/tip-desk.png', '/tip-mob.png',
  '/supabase/migrations/20261128230000_portfolio.sql',
  '/supabase/migrations/20261130104000_delete_own_account.sql',
  '/scripts/review-research-sources.js',
  '/tests/tasks.spec.js', '/docs/product/BASELINE_AUDIT.md', '/preview/package.json',
  '/.wrangler/state/v3/cache/miniflare-CacheObject/metadata.sqlite'
]) {
  const response = await get(path);
  assert.equal(response.status, 404, path);
}
console.log('PASS: Wrangler serves public routes, offline assets, and downloads; authoring and repository files return 404.');

const labPath = '/practice/mobile-storage/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' });
  await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await context.addInitScript(() => {
    if (window === top && !localStorage.getItem('kashsec_state_v1')) {
      localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true }));
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('/', base).href);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 25000 });
  await page.goto(new URL(labPath, base).href);
  const form = page.locator('#ksPractice');
  await form.waitFor();
  const requiredAssets = [labPath, '/studio/ui.js', '/studio/model.js', '/studio/practice.js', '/studio/progress.js', '/studio/learner-backup.js', '/studio/research.js', '/studio/calendar.js', '/studio/portfolio.js', '/studio/portfolio-share.js'];
  let cached = false;
  for (let attempt = 0; attempt < 30 && !cached; attempt++) {
    cached = await page.evaluate(async paths => {
      const responses = await Promise.all(paths.map(path => caches.match(path)));
      return responses.every(Boolean);
    }, requiredAssets);
    if (!cached) await new Promise(resolve => setTimeout(resolve, 150));
  }
  assert.ok(cached, 'opened route and modules are cached');
  const discovery = new URL('/studio/discovery.json', base).href;
  await page.evaluate(url => fetch(url).then(response => response.json()), discovery);
  let indexCached = false;
  for (let attempt = 0; attempt < 30 && !indexCached; attempt++) {
    indexCached = await page.evaluate(url => caches.match(url).then(Boolean), discovery);
    if (!indexCached) await new Promise(resolve => setTimeout(resolve, 150));
  }
  assert.ok(indexCached, 'the opened discovery index is cached');
  await context.setOffline(true);
  await page.reload();
  await form.waitFor();
  const policy = { cloud: 'preferences-only', transfer: 'preferences-only', session: 'handle' };
  for (const [name, value] of Object.entries(policy)) {
    await form.locator(`[name="${name}"]`).selectOption(value);
  }
  await page.getByRole('button', { name: 'Run checks' }).press('Enter');
  const result = page.locator('#ksPracticeResult');
  await result.getByText(/All 7 checks passed/).waitFor();
  assert.ok(await result.evaluate(node => node === document.activeElement));
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `fits ${width}px`);
  }
  if (process.env.KASHSEC_SCREENSHOT) {
    await page.setViewportSize({ width: 390, height: 900 });
    await form.screenshot({ path: process.env.KASHSEC_SCREENSHOT });
  }
  await page.reload();
  await page.getByText(/All 7 checks passed/).waitFor();
  await page.evaluate(() => { location.hash = '#/search?q=Cache%20privacy%20policy%20review'; });
  await page.locator('#searchPageResults a[href="#/practice/cache-privacy"]').waitFor();
  await page.evaluate(() => { location.hash = '#/passport'; });
  const portfolio = page.locator('#ksPortfolio');
  await portfolio.getByText(/Choose from \d+ saved items/).click();
  await portfolio.getByRole('checkbox', { name: /Local fixture passed/ }).check();
  await portfolio.getByRole('checkbox', { name: /I reviewed the preview/ }).check();
  assert.equal(await portfolio.locator('[data-portfolio-export="json"]').isEnabled(), true);
  assert.deepEqual(errors, []);
  console.log('PASS: opened lab reloads and grades offline via Wrangler. The result restores, fits 320–1440px, and is available to the offline portfolio.');
} finally {
  await browser.close();
}
