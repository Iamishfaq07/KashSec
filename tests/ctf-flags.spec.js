#!/usr/bin/env node
/*
 * Path 19 CTF challenges: each challenge lesson has a flag box backed by a
 * hashed practice task. A correct flag records the solve, awards its points
 * and marks the lesson complete; the flag is not printed outside a spoiler.
 *
 *   node tests/ctf-flags.spec.js   (expects a server on :8000)
 */
import fs from 'node:fs';
import { chromium } from 'playwright';
import { TASK_SOURCE } from '../tasks-source.js';
const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const assert = (c, m) => { if (!c) throw new Error('FAIL: ' + m); console.log('  ok - ' + m); };
const PATH = '19-ctf-challenges';

const app = fs.readFileSync('app.js', 'utf8');
const PATHS = new Function(app.match(/const PATHS = \[[\s\S]*?\n\];/)[0] + '; return PATHS;')();
const subs = PATHS.find(p => p.id === PATH).subs.map(s => s.id);
const flagTasks = TASK_SOURCE.filter(t => t.path === PATH && t.lesson);
const withFlag = subs.filter(id => /^## Submit the flag$/m.test(fs.readFileSync(`course/${PATH}/${id}.md`, 'utf8')));
assert(withFlag.length === 29, `29 challenge lessons have a flag section (${withFlag.length})`);
assert(withFlag.every(id => flagTasks.filter(t => t.lesson === id).length === 1), 'every flag section has exactly one task');
assert(flagTasks.every(t => subs.includes(t.lesson)), 'every flag task points at a real lesson');
// Flags still appear inside some puzzles' evidence (an EXIF field, a log
// line, an API response) and in the write-up lessons, by design. What must
// not remain is the old plain answer section at the end of a challenge.
assert(subs.every(id => !/^## The flag$/m.test(fs.readFileSync(`course/${PATH}/${id}.md`, 'utf8'))), 'no challenge ends with a plain "The flag" answer section');
assert(withFlag.every(id => /<details><summary>[^<]*spoiler[^<]*<\/summary>\n\n```\nKASHSEC\{/.test(fs.readFileSync(`course/${PATH}/${id}.md`, 'utf8'))), 'each challenge keeps its flag behind a spoiler');
const shipped = fs.readFileSync('tasks.js', 'utf8');
assert(flagTasks.every(t => !shipped.toLowerCase().includes(t.answer[0].toLowerCase())), 'tasks.js never contains a flag in clear text');

const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
await ctx.route('**/*', r => new URL(r.request().url()).origin === new URL(BASE).origin ? r.continue() : r.abort());
await ctx.addInitScript(() => { if (window === window.top && !sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true })); } });
const p = await ctx.newPage();
const errors = []; p.on('pageerror', e => errors.push(e.message));
const lesson = 'web-idor-hunt';
const flag = flagTasks.find(t => t.lesson === lesson).answer[0];
await p.goto(`${BASE}/index.html#/lesson/${PATH}/${lesson}`);
const card = p.locator('.ctf-flag-slot .task-card');
await card.waitFor();
assert(await p.locator('.ctf-flag-slot .task-src').count() === 0, 'the flag box inside the lesson has no link back to itself');
assert(!(await p.evaluate(([path, id]) => isComplete(path, id), [PATH, lesson])), 'the lesson starts incomplete');
const before = await p.evaluate(() => totalScore());
await card.locator('.task-input').fill('KASHSEC{not_the_flag}'); await card.locator('button[type=submit]').click();
await p.waitForFunction(() => document.querySelector('.ctf-flag-slot .task-feedback')?.textContent.startsWith('Not quite'));
assert(!(await p.evaluate(([path, id]) => isComplete(path, id), [PATH, lesson])), 'a wrong flag does not complete the lesson');
await card.locator('.task-input').fill(flag.toLowerCase()); await card.locator('button[type=submit]').click();
await p.waitForFunction(() => document.querySelector('.ctf-flag-slot .task-feedback')?.textContent.startsWith('Correct'));
assert(await p.evaluate(([path, id]) => isComplete(path, id), [PATH, lesson]), 'the right flag (any letter case) marks the lesson complete');
assert((await p.textContent('#completeBtnLabel')).trim() === 'Completed', 'the lesson button shows Completed');
const pts = flagTasks.find(t => t.lesson === lesson).points;
assert(await p.evaluate(() => totalScore()) === before + pts + 2, `the solve adds ${pts} task points plus the lesson's 2`);
assert(!(await card.locator('.task-explain').isHidden()), 'the encrypted explanation unlocks');
await p.goto(`${BASE}/index.html#/lesson/${PATH}/ctf-briefing`); await p.locator('#content h1').waitFor(); await p.waitForTimeout(800);
assert(await p.locator('.ctf-flag-slot').count() === 0, 'lessons without a challenge get no flag box');
await p.goto(`${BASE}/practice.html`); await p.locator('.task-card').first().waitFor();
await p.evaluate(() => { location.hash = '#/tasks/19-ctf-challenges'; }); await p.waitForTimeout(1200);
const links = await p.locator(`.task-src a[href="#/lesson/${PATH}/${lesson}"]`).count();
assert(links === 1, 'the practice tasks page links each flag to its challenge');
const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
assert(sw <= cw + 1, 'the practice tasks page fits a phone screen');
assert(errors.length === 0, 'no page errors: ' + errors.join(' | '));
await b.close();
console.log('CTF flags: checked.');
