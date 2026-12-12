#!/usr/bin/env node
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

/* Show a navigation link the way a user would: the phone menu when the bar
   is collapsed, otherwise the Learn/Practice/Career menu that holds it. */
async function revealNavLink(page, link) {
  if (await link.isVisible()) return;
  if (await page.locator('#hamb').isVisible()) { await page.locator('#hamb').click(); return; }
  const group = link.locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " nav-group ")]');
  if (await group.count()) await group.locator('.nav-group-btn').click();
}


const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = process.env.KASH_BROWSER === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let checks = 0;

// Exercise the real sync module and router without a real account or network.
async function makeContext({ signedIn = true, callback = false, delayMerge = false } = {}) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin
    ? route.continue() : route.abort());
  await context.addInitScript(({ signedIn, callback, delayMerge }) => {
    localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true }));
    const user = { id: 'navigation-test', email: 'learner@example.test' };
    window.__syncWrites = 0;
    const mergeReady = delayMerge ? new Promise(resolve => { window.__releaseMerge = resolve; }) : Promise.resolve();
    window.supabase = { createClient: () => ({
      auth: {
        getSession: async () => {
          // Supabase consumes callback tokens before notifying the app.
          if(callback) history.replaceState(null, '', location.pathname);
          return { data: { session: signedIn ? { user } : null } };
        },
        onAuthStateChange: listener => { window.__authChange = listener; }
      },
      from: () => ({
        select() { return this; },
        eq() { return this; },
        maybeSingle: async () => {
          window.__mergeStarted = true;
          await mergeReady;
          return { data: { state: { completed: { '03-linux/terminal-basics': 1730000000000 }, labsCompleted:{phishing:1730000000000} } } };
        },
        upsert: async () => { window.__syncWrites++; return {}; },
        order() { return this; },
        limit: async () => ({ data: [] })
      })
    }) };
  }, { signedIn, callback, delayMerge });
  return context;
}

async function expectLocation(page, target) {
  const expected = new URL(target, BASE);
  const actual = new URL(page.url());
  assert.equal(actual.pathname + actual.search + actual.hash,
    expected.pathname + expected.search + expected.hash, `navigation retains ${target}`);
  await page.waitForFunction(() => (document.getElementById('app')?.innerText.length || 0) > 100);
  assert.ok((await page.locator('#app').innerText()).length > 100, `${target} renders content`);
  checks++;
}

async function waitForSync(page) {
  await page.waitForFunction(() => window.__syncWrites > 0);
  await page.waitForFunction(() => document.getElementById('accountNavLink')?.textContent === 'learner@example.test');
  assert.equal(await page.evaluate(() => !!STATE.completed['03-linux/terminal-basics']), true,
    'cloud progress still merges');
}

try {
  for(const [url,query,filter,value,result] of [
    ['/lesson/','linux','#pathStatus','started','.path-card[data-path="03-linux"]'],
    ['/labs/','phishing spotter','#labStatus','done','.lab-card[data-lab="phishing"]']
  ]){
    const directory = await makeContext({delayMerge:true});
    const view = await directory.newPage();
    await view.goto(BASE+url);
    await view.waitForFunction(()=>window.__mergeStarted);
    const search = view.locator('#cardFilter,#pathSearch');
    await search.fill(query);
    await view.selectOption(filter,value);
    await search.focus();
    assert.ok(await view.locator(result).isHidden());
    await view.evaluate(()=>window.__releaseMerge());
    await waitForSync(view);
    await view.locator(result).waitFor();
    assert.equal(await search.inputValue(),query);
    assert.equal(await view.inputValue(filter),value);
    assert.ok(await search.evaluate(el=>document.activeElement===el));
    await directory.close();
    checks++;
  }
  const homeContext = await makeContext({delayMerge:true});
  const homePage = await homeContext.newPage();
  await homePage.goto(BASE+'/');
  await homePage.waitForFunction(()=>window.__mergeStarted);
  await homePage.click('[data-session="practice"]');
  await homePage.evaluate(()=>window.__releaseMerge());
  await waitForSync(homePage);
  await homePage.waitForFunction(()=>document.querySelector('.home-session-progress > p').textContent.startsWith('1 of'));
  assert.equal(await homePage.locator('[data-session="practice"]').getAttribute('aria-pressed'),'true');
  assert.match(await homePage.locator('#homeSessionPick').innerText(),/Spot the signs/);
  const pct = await homePage.evaluate(()=>overallProgress().pct);
  assert.equal(await homePage.locator('.home-progress-track').getAttribute('aria-valuenow'),String(pct));
  assert.equal(await homePage.locator('.home-progress-track > span').evaluate(el=>el.style.width),pct+'%');
  await homePage.locator('#homeSessionPick a').click();
  assert.equal(await homePage.evaluate(()=>currentHomeRefresh),null);
  await homeContext.close();checks++;
  const context = await makeContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for(const target of ['/', '/index.html', '/lesson/', '/lesson/03-linux/',
    '/lesson/03-linux/terminal-basics.html', '/labs/', '/labs/sqli.html',
    '/tools/', '/tools/jwt.html', '/practice.html', '/exam.html', '/faq.html',
    '/#/glossary', '/#/progress']) {
    await page.goto(BASE + target, { waitUntil: 'load' });
    await waitForSync(page);
    await expectLocation(page, target);
  }

  // Follow real links from My Progress across canonical and hash routes.
  for(const [href, target] of [['#/course', '/lesson/'],
    ['#/lesson/03-linux', '/lesson/03-linux/'],
    ['#/lesson/03-linux/terminal-basics', '/lesson/03-linux/terminal-basics.html'],
    ['#/labs', '/labs/'], ['#/tools', '/tools/'], ['#/glossary', '/#/glossary']]) {
    const canonical = await page.evaluate(h=>canonicalPathForHash(h),href);
    const link = page.locator(`a[href="${href}"]${canonical ? `,a[href="${canonical}"]` : ''}`).first();
    await revealNavLink(page, link);
    await link.click();
    await page.waitForURL(BASE + target);
    await waitForSync(page);
    await expectLocation(page, target);
  }
  await page.reload({ waitUntil: 'load' });
  await waitForSync(page);
  await expectLocation(page, '/#/glossary');
  assert.deepEqual(errors, [], 'signed-in navigation has no JavaScript errors');
  await context.close();

  for(const callback of ['/#access_token=test&refresh_token=test&type=magiclink',
    '/lesson/03-linux/terminal-basics.html?code=test']) {
    const callbackContext = await makeContext({ callback: true });
    const callbackPage = await callbackContext.newPage();
    await callbackPage.goto(BASE + callback, { waitUntil: 'load' });
    await waitForSync(callbackPage);
    await callbackPage.waitForURL(BASE + '/#/progress');
    await expectLocation(callbackPage, '/#/progress');
    await callbackContext.close();
  }

  const delayed = await makeContext({ callback: true, delayMerge: true });
  const delayedPage = await delayed.newPage();
  await delayedPage.goto(BASE + '/#access_token=test');
  await delayedPage.waitForFunction(() => window.__mergeStarted);
  await revealNavLink(delayedPage, delayedPage.locator('a[href="#/glossary"]').first());
  await delayedPage.locator('a[href="#/glossary"]').first().click();
  await delayedPage.waitForURL(BASE + '/#/glossary');
  await delayedPage.evaluate(() => window.__releaseMerge());
  await waitForSync(delayedPage);
  await expectLocation(delayedPage, '/#/glossary');
  await delayed.close();

  const restoring = await makeContext({delayMerge:true});
  const restoringPage = await restoring.newPage();
  await restoringPage.goto(BASE + '/lesson/03-linux/terminal-basics.html');
  await restoringPage.waitForFunction(()=>window.__mergeStarted);
  await restoringPage.locator('.notes-panel summary').click();
  await restoringPage.locator('#lessonNotes').fill('Keep editing while sync finishes');
  const generation = await restoringPage.evaluate(()=>{
    window.__editingNotes = document.getElementById('lessonNotes');
    return renderGeneration;
  });
  await restoringPage.evaluate(()=>window.__releaseMerge());
  await waitForSync(restoringPage);
  assert.equal(await restoringPage.evaluate(()=>renderGeneration), generation, 'session restoration does not rerender the page');
  assert.equal(await restoringPage.evaluate(()=>document.getElementById('lessonNotes') === window.__editingNotes), true);
  assert.equal(await restoringPage.locator('#lessonNotes').inputValue(), 'Keep editing while sync finishes');
  assert.equal(await restoringPage.locator('#completeBtn').getAttribute('aria-pressed'), 'true', 'merged progress still updates visible completion');
  checks++;
  await restoring.close();

  const signedOut = await makeContext({ signedIn: false });
  const signedOutPage = await signedOut.newPage();
  await signedOutPage.goto(BASE + '/lesson/03-linux/terminal-basics.html');
  await signedOutPage.locator('#content h1').waitFor();
  await expectLocation(signedOutPage, '/lesson/03-linux/terminal-basics.html');
  await signedOut.close();
  const switched = await browser.newContext({ serviceWorkers: 'block' });
  await switched.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
  await switched.addInitScript(() => {
    if (window !== top) return;
    localStorage.setItem('kashsec_state_v1', '{"tourSeen":true}');
    const first = { id: 'account-a', email: 'first@example.test' };
    const second = { id: 'account-b', email: 'second@example.test' };
    const firstReady = new Promise(resolve => { window.__releaseFirstAccount = resolve; });
    window.__syncAccountReads = [];
    window.__syncAccountWrites = [];
    window.supabase = { createClient: () => ({
      auth: {
        getSession: async () => ({ data: { session: { user: first } } }),
        onAuthStateChange: listener => { window.__switchAccount = value => listener('SIGNED_IN', { user: value === 'first' ? first : second }); }
      },
      from: () => {
        let user;
        return {
          select() { return this; },
          eq(column, id) { user = id; return this; },
          async maybeSingle() {
            window.__syncAccountReads.push(user);
            if (user === first.id) await firstReady;
            return { data: { state: { notes: { '03-linux/terminal-basics': user } } } };
          },
          async upsert(entry) { window.__syncAccountWrites.push(entry); return {}; }
        };
      }
    }) };
  });
  const switchedPage = await switched.newPage();
  await switchedPage.goto(BASE + '/#/progress');
  await switchedPage.waitForFunction(() => window.__syncAccountReads.includes('account-a'));
  await switchedPage.evaluate(() => window.__switchAccount('second'));
  await switchedPage.waitForFunction(() => STATE.notes['03-linux/terminal-basics'] === 'account-b');
  await switchedPage.evaluate(() => {
    SupabaseSync.pushState(STATE);
    window.__switchAccount('first');
    window.__releaseFirstAccount();
  });
  await switchedPage.waitForFunction(() => SupabaseSync.progressSyncBlocked());
  await switchedPage.evaluate(() => SupabaseSync.pushNow(STATE));
  await switchedPage.waitForTimeout(1000); // Give the interrupted debounce a chance to run.
  assert.deepEqual(await switchedPage.evaluate(() => window.__syncAccountReads), ['account-a', 'account-b']);
  assert.deepEqual(await switchedPage.evaluate(() => window.__syncAccountWrites.map(row => [row.user_id, row.state.notes['03-linux/terminal-basics']])),
    [['account-b', 'account-b']]);
  assert.equal(await switchedPage.evaluate(() => STATE.notes['03-linux/terminal-basics']), 'account-b');
  assert.equal(await switchedPage.evaluate(() => localStorage.getItem('kashsec_course_sync_owner_v1')), 'account-b');
  await switched.close(); checks++;
  console.log(`Auth navigation: ${checks} checks passed.`);
} finally {
  await browser.close();
}
