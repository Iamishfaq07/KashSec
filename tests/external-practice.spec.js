import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';
import { EXPERT_LABS } from '../expert-labs.js';
import { EXTERNAL_PRACTICE_PATH, EXTERNAL_PRACTICE_TOPICS, externalPracticeHref, externalPracticeTopic } from '../studio/external-practice.js';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const { paths } = JSON.parse(await readFile(new URL('../preview/src/data/catalog.json', import.meta.url)));
const topicIds = EXTERNAL_PRACTICE_TOPICS.map(topic => topic.id);
assert.equal(new Set(topicIds).size, topicIds.length);
const urls = new Set();
const mappedPaths = EXTERNAL_PRACTICE_TOPICS.flatMap(topic => topic.paths);
assert.deepEqual(mappedPaths.sort((a, b) => a - b), paths.map(path => Number(path.n)));
for (const path of paths) assert.ok(topicIds.includes(externalPracticeTopic(`?path=${path.n}`)));
for (const track of new Set(EXPERT_LABS.map(lab => lab.track))) {
  assert.notEqual(externalPracticeHref(track), EXTERNAL_PRACTICE_PATH);
}
for (const { local, resources } of EXTERNAL_PRACTICE_TOPICS) {
  assert.ok(resources.some(resource => resource.browserReady));
  const file = local[0].endsWith('/') ? `${local[0]}index.html` : local[0];
  await readFile(new URL(`..${file}`, import.meta.url));
  for (const { url, task, format } of resources) {
    assert.equal(new URL(url).protocol, 'https:');
    assert.ok(!urls.has(url) && task && format);
    urls.add(url);
  }
}
assert.equal(externalPracticeTopic('?topic=invalid&path=18'), '');
assert.equal(externalPracticeTopic('?path=00'), 'foundations');

const browser = process.env.KASH_BROWSER === 'firefox' ? await firefox.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('kashsec_state_v1')) {
      localStorage.setItem('kashsec_state_v1', JSON.stringify({
        tourSeen: true, tourDone: true, notes: { '02-networking/routing-basics': 'Existing learner note' }
      }));
    }
  });
  const page = await context.newPage();
  const go = path => page.goto(new URL(path, base).href);
  const collections = page.getByRole('navigation', { name: 'Lab collections' });
  const cards = page.locator('[data-external-topic]:visible');
  const filter = page.getByLabel('Practice topic');
  await go('/labs/');
  const saved = await page.evaluate(() => localStorage.getItem('kashsec_state_v1'));
  await collections.getByRole('link', { name: 'External practice' }).click();
  await filter.waitFor();
  assert.equal(await cards.count(), topicIds.length);
  await filter.selectOption('ai-security');
  await page.getByText('1 topic shown.').waitFor();
  assert.equal(await cards.count(), 1);
  const finbot = cards.getByRole('link', { name: /OWASP FinBot/ });
  assert.match(await finbot.getAttribute('href'), /docs\/architecture\.md/);
  assert.equal(await finbot.getAttribute('rel'), 'noopener noreferrer');
  await page.reload();
  await filter.waitFor();
  assert.equal(await filter.inputValue(), 'ai-security');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.equal(await page.evaluate(() => localStorage.getItem('kashsec_state_v1')), saved);

  await go('/lesson/03-linux/terminal-basics.html');
  await page.getByRole('link', { name: 'Free external resources' }).click();
  await page.getByText('1 free browser resource shown.').waitFor();
  assert.equal(await filter.inputValue(), 'linux');
  const onlyBrowser = page.getByRole('checkbox', { name: 'Free in browser, no sign-in' });
  assert.equal(await onlyBrowser.isChecked(), true);
  assert.equal(await cards.getByRole('link', { name: /ShellCheck/ }).count(), 1);
  assert.equal(await cards.getByRole('link', { name: /LabEx/ }).count(), 0);
  await filter.selectOption('');
  await page.waitForURL('**/practice/external/?access=browser');
  assert.equal(await cards.count(), topicIds.length);
  await page.reload();
  assert.equal(await onlyBrowser.isChecked(), true);
  await onlyBrowser.uncheck();
  await page.waitForURL('**/practice/external/');
  assert.equal(await cards.getByRole('link', { name: /LabEx/ }).count(), 1);

  const search = page.getByRole('searchbox', { name: 'Search resources' });
  await search.fill('DNSimple');
  await page.getByText('1 resource shown.').waitFor();
  assert.equal(await cards.getByRole('link', { name: /DNSimple/ }).count(), 1);
  await page.waitForURL('**/practice/external/?q=DNSimple');
  await page.reload();
  assert.equal(await search.inputValue(), 'DNSimple');
  await onlyBrowser.check();
  await page.getByText('1 free browser resource shown.').waitFor();
  await filter.selectOption('linux');
  await page.getByText('No resources match.', { exact: false }).waitFor();
  assert.equal(await cards.count(), 0);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.waitForURL('**/practice/external/');
  assert.equal(await search.inputValue(), '');
  assert.ok(await search.evaluate(input => input === document.activeElement));
  assert.equal(await cards.count(), topicIds.length);



  await go('/lesson/00-fresher-basics/');
  await page.getByRole('link', { name: 'External practice for this path' }).click();
  await filter.waitFor();
  assert.equal(await filter.inputValue(), 'foundations');

  await go('/expert-labs/');
  await page.locator('#exTrack').selectOption('Cloud');
  const related = page.getByRole('link', { name: 'External practice for Cloud' });
  await related.waitFor();
  assert.equal(await related.getAttribute('href'), '/practice/external/?topic=cloud');
  await go('/expert-labs/agent-tool-boundary.html');
  await page.getByRole('link', { name: 'External practice for AI Security' }).click();
  await filter.waitFor();
  assert.equal(await filter.inputValue(), 'ai-security');

  const staticContext = await browser.newContext({ javaScriptEnabled: false });
  await staticContext.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  const staticPage = await staticContext.newPage();
  await staticPage.goto(new URL(EXTERNAL_PRACTICE_PATH, base).href);
  assert.equal(await staticPage.locator('[data-external-topic]').count(), topicIds.length);
  assert.equal(await staticPage.getByRole('link', { name: /OWASP FinBot/ }).count(), 1);
  console.log(`PASS: ${topicIds.length} topics, ${urls.size} provider links, all ${paths.length} paths, Expert Labs joins, shared filters, static fallback and preserved learner progress.`);
} finally {
  await browser.close();
}
