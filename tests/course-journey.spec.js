#!/usr/bin/env node
// The course page reads as a route: paths are grouped into numbered stages
// in the order a beginner should take them, and filters hide empty stages.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
try {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(BASE).origin ? route.continue() : route.abort());
    await ctx.addInitScript(() => { if (!localStorage.getItem('kashsec_state_v1')) localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true })); });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/#/course');
    await page.locator('#coursePaths .path-group').first().waitFor();
    const label = `${viewport.width}px`;

    const groups = await page.locator('#coursePaths .path-group').evaluateAll(els => els.map(g => ({
      tier: g.dataset.group,
      step: g.querySelector('.path-group-step').textContent.trim(),
      title: g.querySelector('h2').textContent.trim(),
      labelled: document.getElementById(g.getAttribute('aria-labelledby'))?.tagName,
      tiers: [...g.querySelectorAll('.path-card')].map(c => c.dataset.tier),
      paths: [...g.querySelectorAll('.path-card')].map(c => c.dataset.path)
    })));
    check(groups[0]?.tier === 'start' && groups[0].step === '1' && groups[0].title === 'Start here', `${label}: the first stage is "Start here"`);
    check(groups.map(g => g.tier).join() === 'start,beginner,intermediate,advanced,any', `${label}: stages run from start to specialise (${groups.map(g => g.tier)})`);
    check(groups.every(g => g.labelled === 'H2'), `${label}: each stage is a labelled section with its own heading`);
    check(groups.every(g => g.tiers.length && g.tiers.every(t => t === g.tier)), `${label}: every path sits in the stage for its level`);
    check(groups[0].paths.includes('00-fresher-basics'), `${label}: computer basics is in the first stage`);
    const all = groups.flatMap(g => g.paths);
    check(new Set(all).size === all.length && all.length === await page.locator('#coursePaths .path-card').count(), `${label}: every path appears exactly once`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(overflow <= 1, `${label}: no sideways scroll (${overflow}px)`);

    await page.locator('.tier-chip[data-tier="advanced"]').click();
    const visible = await page.locator('#coursePaths .path-group:not([hidden])').evaluateAll(els => els.map(g => g.dataset.group));
    check(visible.join() === 'advanced', `${label}: a level filter shows only that stage (${visible})`);
    await page.locator('.tier-chip[data-tier="all"]').click();
    await page.fill('#pathSearch', 'zzqqxx');
    await page.waitForFunction(() => !document.getElementById('tierEmpty').hidden);
    check(await page.locator('#coursePaths .path-group:not([hidden])').count() === 0, `${label}: a search with no results hides every stage`);

    // The labs page uses the same stages, keyed off the path each lab pairs with.
    await page.evaluate(() => { location.hash = '#/labs'; });
    await page.locator('.lab-group').first().waitFor();
    const labGroups = await page.locator('.lab-group').evaluateAll(els => els.map(g => ({
      id: g.dataset.group, title: g.querySelector('h2').textContent.trim(), cards: g.querySelectorAll('.lab-card').length
    })));
    check(labGroups.map(g => g.id).join() === 'first,core,advanced', `${label}: labs run first, core, advanced (${labGroups.map(g => g.id)})`);
    check(labGroups.every(g => g.cards > 0), `${label}: every lab stage has labs`);
    check(labGroups.reduce((n, g) => n + g.cards, 0) === await page.locator('.lab-card').count(), `${label}: every lab sits in one stage`);
    check(await page.locator('.lab-group[data-group="first"] a[href="#/labs/terminal"]').count() === 1, `${label}: the terminal lab is a first lab`);
    await page.fill('#cardFilter', 'sql injection');
    const shownLabs = await page.locator('.lab-group:not([hidden])').evaluateAll(els => els.map(g => g.dataset.group));
    check(shownLabs.join() === 'core', `${label}: filtering hides lab stages with no matches (${shownLabs})`);
    check(errors.length === 0, `${label}: no page errors (${errors})`);
    await ctx.close();
  }
  console.log(`PASS course journey (${checks} checks)`);
} finally {
  await browser.close();
}
