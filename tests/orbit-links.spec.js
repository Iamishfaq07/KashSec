#!/usr/bin/env node
// Orbit links: only free pages that work without an account, opened safely,
// tagged with where they sit, and nothing from KashSec in the URL.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const FREE_PATHS = [/^\/roles\/(cybersecurity-analyst|devops-engineer)$/, /^\/warmup$/, /^\/resume-ai$/, /^\/interview-questions$/];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
let checks = 0;
try {
  const context = await browser.newContext({viewport: {width: 1280, height: 900}, serviceWorkers: 'block'});
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await context.addInitScript(() => window === window.top && localStorage.setItem('kashsec_state_v1', JSON.stringify({tourSeen: true, completed: {'01-introduction/what-is-cybersecurity': true}})));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const roles = await (async () => { await page.goto(BASE + '/index.html#/roadmap'); await page.waitForTimeout(600); return page.evaluate(() => CAREER_ROADMAPS.map(r => r.id)); })();
  const routes = [...roles.map(id => `#/roadmap/${id}`), '#/interview/bank'];
  for (const r of routes) {
    await page.goto(BASE + '/index.html' + r);
    await page.locator('.orbit-prep').first().waitFor();
    const links = await page.$$eval('a[href*="orbitanswer.com"]', as => as.map(a => ({href: a.href, target: a.target, rel: a.rel})));
    assert.ok(links.length >= 4, `${r}: Orbit prep links shown`);
    for (const l of links) {
      const u = new URL(l.href);
      assert.equal(u.origin, 'https://orbitanswer.com', `${r}: Orbit over HTTPS`);
      assert.ok(FREE_PATHS.some(p => p.test(u.pathname)), `${r}: free, no-account page only (${u.pathname})`);
      assert.equal(u.searchParams.get('utm_source'), 'kashsec', `${r}: campaign source`);
      assert.ok(u.searchParams.get('utm_campaign'), `${r}: campaign names the placement`);
      const allowed = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'track']);
      assert.ok([...u.searchParams.keys()].every(k => allowed.has(k)), `${r}: no other data in the URL`);
      assert.equal(l.target, '_blank', `${r}: opens in a new tab`);
      assert.ok(l.rel.split(/\s+/).includes('noopener'), `${r}: no opener access`);
      checks += 6;
    }
  }
  const cloud = await (async () => { await page.goto(BASE + '/index.html#/roadmap/cloud'); await page.locator('.orbit-prep').waitFor(); return page.$eval('.orbit-prep .orbit-res', a => new URL(a.href).pathname); })();
  assert.equal(cloud, '/roles/devops-engineer', 'cloud roles use the DevOps interview guide'); checks++;
  await page.setViewportSize({width: 360, height: 800});
  await page.locator('.orbit-prep a[href="#/resume"]').click();
  await page.locator('.orbit-view iframe').waitFor();
  for(const [label,tool] of [['Resume Builder','resume'],['Interview Prep','practice'],['Interview Questions','questions']]){
    await page.locator('.career-nav').getByRole('link',{name:label}).click();
    const frame = page.locator('.orbit-view iframe');
    await frame.waitFor();
    assert.equal(await frame.getAttribute('src'), 'https://orbitanswer.com/embed/kashsec/'+tool);
    assert.equal(await frame.getAttribute('referrerpolicy'), 'no-referrer');
    assert.equal(new URL(page.url()).origin,new URL(BASE).origin);
    checks += 3;
  }
  await page.goto(BASE + '/index.html#/resume/offline');
  await page.locator('#resumeRole').selectOption('cloud');
  const leaks = [];
  page.on('request', request => {
    if((request.url() + request.postData()).includes('Applicant')) leaks.push(request.url());
  });
  await page.fill('[data-draft="name"]', 'Example Applicant');
  await page.fill('[data-draft="skills"]', 'Linux and AWS');
  await page.fill('[data-draft="projects"]', '<b>Lab report</b>');
  await page.fill('[data-draft="job"]', 'AWS, Linux and Python');
  assert.match(await page.innerText('#resumeChecks'), /2 of 3/);
  assert.equal(await page.locator('#resumeGaps a').getAttribute('href'), '#/lesson/04-python');
  assert.deepEqual(await page.evaluate(() => RESUME_KEYWORDS.filter(item=>!findPath(item.pathId))), []);
  assert.equal(await page.locator('#resumeText b').count(), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const warmup = new URL(await page.getAttribute('#resumeWarmup','href'));
  assert.equal(warmup.searchParams.get('track'), 'role:devops-engineer');
  const ats = new URL(await page.getAttribute('.resume-page a[href*="resume-ai"]','href'));
  assert.equal(ats.hash, '#ats-check');
  assert.equal(ats.origin, 'https://orbitanswer.com');
  assert.ok(!ats.href.includes('Applicant'));
  const pending = page.waitForEvent('download');
  await page.click('#resumeSave');
  const download = await pending;
  assert.equal(download.suggestedFilename(), 'resume.txt');
  const file = await readFile(await download.path(), 'utf8');
  assert.equal(file, await page.textContent('#resumeText'));
  assert.ok(!file.includes('Python'));
  assert.ok(!JSON.stringify(await page.evaluate(() => [localStorage, sessionStorage, STATE])).includes('Example Applicant'));
  await page.emulateMedia({media: 'print'});
  assert.ok(await page.isVisible('#resumeText'));
  assert.ok(await page.isHidden('[data-draft="job"]'));
  await page.emulateMedia({media: 'screen'});
  await page.click('a[href="#/resume/interview"]');
  for(const expected of ['<b>Lab report</b>', 'Cloud', 'aws', 'python']){
    await page.locator('.mock-q').waitFor();
    assert.ok((await page.innerText('.mock-q')).toLowerCase().includes(expected.toLowerCase()));
    await page.click('#mockReveal');
    await page.click('#mockNailed');
  }
  await page.click('a[href="#/resume/offline"]:has-text("Return to resume")');
  assert.equal(await page.inputValue('[data-draft="name"]'), 'Example Applicant');
  page.once('dialog', dialog => dialog.accept());
  await page.click('#resumeClear');
  assert.ok(await page.isDisabled('#resumeSave'));
  assert.equal(await page.inputValue('[data-draft="job"]'), '');
  assert.deepEqual(leaks, []);
  checks += 23;
  await page.goto(BASE + '/index.html#/privacy');
  const privacy = await page.locator('#app').innerText();
  assert.ok(privacy.includes('Links to other sites') && privacy.includes('utm_source=kashsec'), 'privacy policy explains the Orbit links and their tag'); checks++;
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`Orbit links: ${checks} checks across ${routes.length} pages passed.`);
} finally { await browser.close(); }
