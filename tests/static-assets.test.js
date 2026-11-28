import assert from 'node:assert/strict';

// Run against a local Wrangler instance so the asset matcher and edge-style
// HTML redirects are exercised, rather than Python's unrestricted file server.
const base = new URL(process.env.ASSET_BASE || 'http://127.0.0.1:3001');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use a local Wrangler instance');
const get = path => fetch(new URL(path, base), { signal: AbortSignal.timeout(10000) });

for (const [path, token] of [
  ['/', 'KashSec'], ['/lesson/03-linux/terminal-basics', '<article'],
  ['/practice/', 'Practice'], ['/certlab/security-plus/', 'Security+'],
  ['/research/', 'Research'], ['/course/03-linux/terminal-basics.md', '# '],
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
  '/tests/tasks.spec.js', '/docs/product/BASELINE_AUDIT.md', '/preview/package.json',
  '/.wrangler/state/v3/cache/miniflare-CacheObject/metadata.sqlite'
]) {
  const response = await get(path);
  assert.equal(response.status, 404, path);
}
console.log('PASS: Wrangler serves public routes, offline assets, and downloads; authoring and repository files return 404.');
