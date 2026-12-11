import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';
import { LESSON_STARTER_LABS, LESSON_LAB_PATHS, REVIEWED_LESSON_PRACTICE, lessonLabId } from '../studio/lesson-labs.js';
import { gradeLab, labById } from '../studio/practice.js';
import { quickLabForLesson } from '../studio/lesson-practice.js';

const { paths } = JSON.parse(await readFile(new URL('../preview/src/data/catalog.json', import.meta.url)));
assert.deepEqual(Object.keys(LESSON_LAB_PATHS).sort(), paths.map(path => path.id).sort());
const keys = new Set(paths.flatMap(path => path.lessons.map(lesson => `${path.id}/${lesson.id}`)));
for (const [key, link] of REVIEWED_LESSON_PRACTICE) {
  assert.ok(keys.has(key) && labById(link.primaryActivityId), `Unknown lesson or lab in ${key}`);
  assert.ok(link.outcome.length > 20 && link.reviewedOn, `Missing rationale or date in ${key}`);
}
const coverage = { exact: 0, skill: 0, path: 0 };
for (const path of paths) {
  for (const lesson of path.lessons) {
    const practice = quickLabForLesson(path.id, lesson.id);
    assert.ok(practice.id && practice.estimatedMinutes > 0 && practice.rubricVersion > 0);
    coverage[practice.relevance]++;
    const key = `${path.id}/${lesson.id}`;
    const html = await readFile(new URL(`../lesson/${key}.html`, import.meta.url), 'utf8');
    assert.ok(html.includes(`<span class="ll-tag">${practice.label} · about ${practice.estimatedMinutes} min</span>`), key);
    assert.ok(html.includes(`href="/practice/lesson-lab/?from=${encodeURIComponent(key)}"`), `No starter link for ${key}`);
    assert.ok(html.includes(`href="/practice/external/?path=${path.n}&amp;access=browser"`), `No free resource link for ${key}`);
  }
}
assert.ok(coverage.exact >= 60);
assert.ok(coverage.skill > 0 && coverage.path > 0);
for (const lab of LESSON_STARTER_LABS) {
  assert.equal(lab.items.length, 2);
  assert.equal(gradeLab(lab, {}).passed, false);
  assert.equal(gradeLab(lab, lab.vulnerableInput).passedCount, 0);
  assert.equal(gradeLab(lab, lab.secureInput).passedCount, 2);
}
assert.equal(lessonLabId('__proto__', 'unknown'), '');

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const browser = process.env.KASH_BROWSER === 'firefox' ? await firefox.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await ctx.addInitScript(() => {
    if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true }));
  });
  const page = await ctx.newPage();
  const go = path => page.goto(new URL(path, base).href);
  await go('/lesson/03-linux/terminal-basics.html');
  await page.locator('#content[aria-busy="false"]').waitFor();
  await page.locator('#lessonLabs').getByText('Related path practice', { exact: false }).waitFor();
  await page.locator('.notes-panel summary').click();
  await page.locator('#lessonNotes').fill('Keep this Linux note.');
  await page.getByRole('link', { name: 'Start free lab' }).click();

  const form = page.locator('#ksPractice');
  await page.getByRole('heading', { level: 1, name: 'Check Linux file access' }).waitFor();
  const submit = form.getByRole('button', { name: 'Run checks' });
  await submit.click();
  await form.getByText('0 of 2 checks match.').waitFor();
  const lab = labById('starter-linux-access');
  for (const [name, answer] of Object.entries(lab.secureInput)) {
    await form.locator(`select[name="${name}"]`).selectOption(answer);
  }
  await submit.click();
  await form.getByText(/All 2 checks passed/).waitFor();
  await page.reload();
  await form.getByText(/All 2 checks passed/).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.getByRole('link', { name: 'Return to lesson', exact: true }).click();
  await page.locator('#lessonNotes').waitFor({ state: 'attached' });
  assert.equal(await page.locator('#lessonNotes').inputValue(), 'Keep this Linux note.');
  assert.equal(await page.evaluate(() => isComplete('03-linux', 'terminal-basics')), false);

  await page.evaluate(lab => {
    const key = 'kashsec_studio_v1';
    const state = JSON.parse(localStorage.getItem(key));
    state.practice[lab.id] = { input: lab.secureInput, ran: true, rubricVersion: 2 };
    localStorage.setItem(key, JSON.stringify(state));
  }, { id: lab.id, secureInput: lab.secureInput });
  await go('/practice/starter-linux-access/');
  await form.getByText('Run the checks again to verify this attempt against the current lab.').waitFor();
  assert.equal(await form.getByText(/All 2 checks passed/).count(), 0);
  await submit.click();
  await form.getByText(/All 2 checks passed/).waitFor();

  await go('/#/practice/retired-lab');
  await page.getByRole('heading', { level: 1, name: 'Lab not found' }).waitFor();
  assert.equal(await form.count(), 0);

  await go('/lesson/02-networking/routing-basics.html');
  await page.locator('#lessonLabs').getByText('Lesson practice', { exact: false }).waitFor();
  assert.equal(await page.locator('#llQuickForm').count(), 0, 'open the full routing fixture alongside its evidence');
  await page.getByRole('link', { name: 'Start free lab' }).click();
  await page.getByRole('heading', { level: 1, name: 'Verify a routing change' }).waitFor();
  assert.equal(await form.getAttribute('data-lab'), 'route-change-review');

  const lifecycle = labById('session-lifecycle-review');
  const mixed = { ...lifecycle.secureInput, idle: lifecycle.vulnerableInput.idle };
  assert.equal(gradeLab(lifecycle, mixed).passedCount, 4);
  await go('/practice/lesson-lab/?from=05-web-basics%2Fcookies-sessions');
  await page.getByRole('heading', { level: 1, name: lifecycle.title }).waitFor();
  await page.getByText('Training help desk timeline').waitFor();
  for (const [name, answer] of Object.entries(lifecycle.secureInput)) {
    await form.locator(`select[name="${name}"]`).selectOption(answer);
  }
  await submit.click();
  await form.getByText(/All 5 checks passed/).waitFor();
  await page.reload();
  await form.getByText(/All 5 checks passed/).waitFor();
  await page.getByRole('link', { name: 'Read the session verification writeup' }).click();
  await page.getByRole('heading', { level: 1, name: 'Writeup: verify sign-out and session rotation' }).waitFor();

  const noJS = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJS.newPage();
  await staticPage.goto(new URL('/practice/lesson-lab/', base).href);
  const footer = page => page.locator('#practice-coverage tfoot td');
  const expected = [coverage.exact, coverage.skill, coverage.path, 0].map(String);
  assert.deepEqual(await footer(staticPage).allTextContents(), expected);
  await noJS.close();
  await go('/practice/lesson-lab/');
  await page.getByText('Lesson practice coverage by path').click();
  assert.deepEqual(await footer(page).allTextContents(), expected);
  assert.equal(await page.locator('#practice-coverage tbody tr').count(), paths.length);

  for (const source of ['https://example.net/', '03-linux/not-a-lesson']) {
    await go(`/practice/lesson-lab/?from=${encodeURIComponent(source)}`);
    await page.getByRole('heading', { level: 1, name: 'Free browser labs' }).waitFor();
    assert.equal(await page.locator('.practice-return').count(), 0);
    assert.equal(await form.count(), 0);
  }
  console.log(`PASS: ${keys.size} free lab links, ${coverage.exact} lesson matches, ${coverage.skill} skill matches, ${coverage.path} path suggestions, stale attempt recheck, grading, reload, and return with preserved notes.`);
} finally {
  await browser.close();
}
