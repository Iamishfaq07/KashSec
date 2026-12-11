import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
import { STUDIO_STORAGE_KEY, emptyStudioProgress } from '../studio/progress.js';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const browser = process.env.KASH_BROWSER === 'webkit' ? await webkit.launch() : process.env.KASH_BROWSER === 'firefox'
  ? await firefox.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const courseKey = 'kashsec_state_v1';
const expertKey = 'kashsec_expert_labs_v1';
const course = { tourSeen: true, completed: { '03-linux/terminal-basics': 1700000000000 }, quizScores: {}, notes: { '03-linux/terminal-basics': 'Course note' } };
// Force the combined file above the standalone Expert/Studio limits.
course.notes['03-linux/terminal-basics'] += 'z'.repeat(540000);
const studio = { ...emptyStudioProgress(), version: 1 };
studio.fix.notes = 'Studio note café';
const drafts = { 'tenant-boundary': { notes: 'Expert note', answers: [0, null, null, null], version: 1 } };

async function open(seed) {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 850 }, reducedMotion: 'reduce' });
  await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await context.addInitScript(({ seed, courseKey }) => {
    if (window !== top || sessionStorage.getItem('full-backup-seeded')) return;
    sessionStorage.setItem('full-backup-seeded', '1');
    if (seed) for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.setItem(courseKey, JSON.stringify({ tourSeen: true }));
  }, { seed, courseKey });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
}
const go = (page, path) => page.goto(new URL(path, base).href);
const saved = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
const progress = '/#/progress';

try {
  const original = await open({ [courseKey]: course, [STUDIO_STORAGE_KEY]: studio, [expertKey]: drafts });
  await go(original.page, progress);
  const download = original.page.waitForEvent('download');
  await original.page.locator('#exportFullBackupBtn').click();
  const text = await readFile(await (await download).path(), 'utf8');
  assert.ok(Buffer.byteLength(text) > 524288);
  const data = JSON.parse(text);
  assert.equal(data.format, 'kashsec-learner-backup');
  assert.deepEqual(data.sections.studio.progress, studio);
  assert.deepEqual(data.sections.expert.drafts, drafts);
  assert.deepEqual(data.sections.course.notes, course.notes);
  assert.deepEqual(original.errors, []);
  await original.context.close();
  const upload = { name: 'learner-backup.json', mimeType: 'application/json', buffer: Buffer.from(text) };

  const destination = await open(null);
  const { page } = destination;
  await go(page, progress);
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#importProgressFile').setInputFiles(upload);
  await page.waitForFunction(() => !!STATE.completed['03-linux/terminal-basics']);
  const before = await saved(page, courseKey);
  assert.deepEqual(JSON.parse(before).notes, course.notes);
  assert.equal(await saved(page, STUDIO_STORAGE_KEY), null);
  assert.equal(await saved(page, expertKey), null);
  await go(page, '/passport/');
  await page.locator('#ksBackupFile').setInputFiles(upload);
  await page.locator('#ksRestoreBackup').click();
  await page.getByText('Studio progress restored on this device.').waitFor();
  assert.deepEqual(JSON.parse(await saved(page, STUDIO_STORAGE_KEY)), studio);
  assert.equal(await saved(page, expertKey), null);
  assert.equal(await saved(page, courseKey), before);
  await go(page, '/expert-labs/');
  await page.locator('#exBackupFile').setInputFiles(upload);
  await page.locator('#exRestoreNew').click();
  await page.getByText(/Restored 1 case draft/).waitFor();
  assert.deepEqual(JSON.parse(await saved(page, expertKey)), drafts);
  assert.deepEqual(JSON.parse(await saved(page, STUDIO_STORAGE_KEY)), studio);
  assert.equal(await saved(page, courseKey), before);
  assert.deepEqual(destination.errors, []);
  await destination.context.close();
  console.log('PASS: a single full backup round-trips all three stores into a separate browser, one section at a time, including a file over the standalone section limit.');
} finally { await browser.close(); }
