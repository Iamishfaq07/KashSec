import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { scripts } = JSON.parse(read('package.json'));
const workflow = read('.github/workflows/ci.yml');
const suites = Object.keys(scripts).filter(name => name.startsWith('test:'));
const hosted = new Set(['test:portfolio-staging']);
const preview = new Set([
  'test:preview-search', 'test:preview-lessons', 'test:preview-platform',
  'test:preview-runtime', 'test:preview-notes', 'test:preview-path-guides',
  'test:preview-checks', 'test:preview-expert'
]);

function calledBy(source) {
  return [...source.matchAll(/\bnpm run (test:[a-z0-9-]+)\b/g)].map(match => match[1]);
}

function reachable(entries) {
  const checks = new Set(entries);
  for (const name of checks) {
    assert.ok(scripts[name], `Missing npm script ${name}`);
    calledBy(scripts[name]).forEach(child => checks.add(child));
  }
  return checks;
}

const matrix = workflow.match(/^\s+suite: \[([^\]]+)\]/m)[1].split(',').map(suite => `test:${suite.trim()}`);
assert.match(workflow, /npm run test:\$\{\{ matrix\.suite \}\}/);
const ci = reachable([...calledBy(workflow), ...matrix]);
const aggregate = reachable(calledBy(scripts.test));

for (const name of suites) {
  if (preview.has(name) || hosted.has(name)) {
    assert.ok(!ci.has(name) && !aggregate.has(name), `${name} needs its separate environment`);
  } else {
    assert.ok(ci.has(name), `${name} must run in CI or be explicitly classified`);
    assert.ok(aggregate.has(name), `${name} must be reachable from npm test`);
  }
}
for (const name of [...preview, ...hosted]) assert.ok(scripts[name], `Stale suite classification: ${name}`);
assert.match(workflow, /BASE=http:\/\/127\.0\.0\.1:3001 npm run test:lazy-data/);
console.log(`PASS: ${ci.size} required npm checks, ${preview.size} preview checks, and ${hosted.size} hosted-only check.`);
