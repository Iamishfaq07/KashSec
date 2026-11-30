import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { emptyStudioProgress, encodeStudioBackup, parseStudioBackup, STUDIO_STORAGE_KEY, STUDIO_RECOVERY_KEY } from '../studio/progress.js';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const source = emptyStudioProgress();
source.mastered = ['foundations.cia'];
source.fix.notes = 'My case note: café 🔐\n<private>';
source.researchRead = ['kashsec-invoice-boundary'];
const backup = encodeStudioBackup(source);
const file = text => ({ name: 'studio.json', mimeType: 'application/json', buffer: Buffer.from(text) });

async function context(raw = null) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 320, height: 850 }, reducedMotion: 'reduce' });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  await ctx.addInitScript(({ raw, key }) => {
    if (window !== top || sessionStorage.getItem('studio-backup-seeded')) return;
    sessionStorage.setItem('studio-backup-seeded', '1');
    if (raw !== null && localStorage.getItem(key) === null) localStorage.setItem(key, raw);
    if (!localStorage.getItem('kashsec_state_v1')) {
      localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, completed: { '03-linux/terminal-basics': 1700000000000 } }));
      localStorage.setItem('kashsec_expert_labs_v1', '{}');
    }
  }, { raw, key: STUDIO_STORAGE_KEY });
  return ctx;
}

async function test(name, raw, run) {
  const ctx = await context(raw);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await run(page, ctx);
    assert.deepEqual(errors, []);
    console.log('PASS: ' + name);
  } finally { await ctx.close(); }
}

async function go(page, path = '/passport/') {
  await page.goto(new URL(path, base).href);
}
const readStudio = page => page.evaluate(key => localStorage.getItem(key), STUDIO_STORAGE_KEY);

async function download(page, selector) {
  const event = page.waitForEvent('download');
  await page.locator(selector).click();
  return readFile(await (await event).path(), 'utf8');
}

try {
  let downloaded;
  await test('download contains the exact Studio records', JSON.stringify({ ...source, version: 1 }), async page => {
    await go(page);
    downloaded = await download(page, '#ksBackupDownload');
    assert.deepEqual(parseStudioBackup(downloaded), source);
  });
  await test('preview, cancel, exact restore in another browser, and unrelated storage preserved', null, async page => {
    await go(page);
    const input = page.locator('#ksBackupFile');
    const before = await page.evaluate(() => [localStorage.getItem('kashsec_state_v1'), localStorage.getItem('kashsec_expert_labs_v1')]);
    await input.setInputFiles(file(downloaded));
    await page.locator('#ksBackupPreview h3:focus').waitFor();
    assert.equal(await readStudio(page), null, 'no write during preview');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.locator('#ksCancelBackup').click();
    assert.equal(await readStudio(page), null);
    await input.setInputFiles(file(downloaded));
    await page.locator('#ksBackupPreview h3:focus').waitFor();
    await page.locator('#ksRestoreBackup').press('Enter');
    await page.getByText('Studio progress restored on this device.').waitFor();
    assert.deepEqual(await page.evaluate(() => [localStorage.getItem('kashsec_state_v1'), localStorage.getItem('kashsec_expert_labs_v1')]), before);
    await go(page, '/fix-verify/');
    assert.equal(await page.locator('#ksNotes textarea').inputValue(), source.fix.notes);
  });
  await test('invalid, oversized and stale restore attempts preserve the current save', null, async (page, ctx) => {
    await go(page);
    const input = page.locator('#ksBackupFile');
    for (const invalid of ['{broken', 'x'.repeat(524289)]) {
      await input.setInputFiles(file(invalid));
      await page.waitForFunction(() => document.querySelector('#ksBackupStatus').textContent.length > 0);
      assert.equal(await readStudio(page), null);
    }
    await input.setInputFiles(file(backup));
    await page.locator('#ksBackupPreview h3:focus').waitFor();
    const other = await ctx.newPage();
    await go(other, '/fix-verify/');
    await other.locator('#ksNotes textarea').fill('The second tab’s newer note');
    await other.getByRole('button', { name: 'Save note' }).click();
    await other.getByText('Note saved in this browser.').waitFor();
    const remote = await readStudio(other);
    await page.locator('#ksRestoreBackup').click();
    await page.getByText(/Studio changed in another tab/).waitFor();
    assert.equal(await readStudio(page), remote);
  });
  const damaged = JSON.stringify({ ...source, version: 1, plans: { 'security-plus': { days: null } }, practice: null });
  await test('malformed storage leaves the plan usable and preserves the exact original before a rewrite', damaged, async page => {
    await go(page, '/certlab/security-plus/');
    await page.locator('#ksPlan').waitFor();
    await page.getByText(/Some Studio data needed recovery/).waitFor();
    assert.equal(await readStudio(page), damaged, 'opening a repaired view does not write');
    await go(page, '/fix-verify/');
    const note = page.locator('#ksNotes textarea');
    assert.equal(await note.inputValue(), source.fix.notes);
    await note.fill('Repaired version');
    await page.getByRole('button', { name: 'Save note' }).click();
    await page.getByText('Note saved in this browser.').waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), STUDIO_RECOVERY_KEY), damaged);
    await go(page);
    assert.equal(await download(page, '#ksRecoveryDownload'), damaged);
  });
  await test('a future version can be downloaded and cannot be overwritten', '{"version":42,"future":"keep"}', async page => {
    await go(page, '/fix-verify/');
    await page.locator('#ksNotes textarea').fill('Temporary work');
    await page.getByRole('button', { name: 'Save note' }).click();
    await page.getByText(/Could not save this note/).waitFor();
    assert.equal(await readStudio(page), '{"version":42,"future":"keep"}');
    await go(page);
    assert.equal(await download(page, '#ksRecoveryDownload'), '{"version":42,"future":"keep"}');
  });
  await test('write refusal keeps the existing save and exports unsaved edits', JSON.stringify({ ...source, version: 1 }), async page => {
    await go(page, '/fix-verify/');
    const before = await readStudio(page);
    await page.evaluate(key => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new DOMException('Storage full', 'QuotaExceededError');
        return original.call(this, name, value);
      };
    }, STUDIO_STORAGE_KEY);
    await page.locator('#ksNotes textarea').fill('Unsaved changes stay available');
    await page.getByRole('button', { name: 'Save note' }).click();
    await page.getByText(/Could not save this note/).waitFor();
    assert.equal(await readStudio(page), before);
    await page.evaluate(() => { location.hash = '#/passport'; });
    const pending = parseStudioBackup(await download(page, '#ksBackupDownload'));
    assert.equal(pending.fix.notes, 'Unsaved changes stay available');
  });
} finally { await browser.close(); }
