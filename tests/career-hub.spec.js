#!/usr/bin/env node
/*
 * Career hub pages added November 2026: the certification guide (filters,
 * ladders, budget planner), the free resources hub, and the career roadmap's
 * new fields, section nav and comparison table.
 *
 *   node tests/career-hub.spec.js   (expects a server on :8000)
 */
import { chromium } from 'playwright';
import { CERT_TRACKS } from '../studio/model.js';
const BASE = process.env.BASE || "http://127.0.0.1:8000";
const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("  ok - " + m); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.route("**/*", r => new URL(r.request().url()).origin === new URL(BASE).origin ? r.continue() : r.abort());
  await ctx.addInitScript(() => localStorage.setItem("kashsec_state_v1", JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true, certTracker: { "security-plus-adv": "studying" } })));
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  const open = async route => { await p.goto(`${BASE}/index.html#/${route}`); await p.waitForSelector("h1"); };
  const visible = sel => p.locator(sel).evaluateAll(els => els.filter(e => !e.hidden).length);

  console.log("Certification guide");
  await open("certs");
  const total = await p.evaluate(() => CERTS.length);
  assert(total >= 58, `at least 58 certifications (${total})`);
  assert(await p.evaluate(() => !CERTS.some(c => c.id === "security-plus-adv")), "duplicate PenTest+ entry is gone");
  assert(await p.evaluate(() => CERTS.filter(c => c.name === "CompTIA PenTest+").length === 1), "PenTest+ is listed once");
  assert(await p.evaluate(() => STATE.certTracker["pentest-plus"] === "studying" && !("security-plus-adv" in STATE.certTracker)), "old duplicate status moves to PenTest+");
  assert(await p.evaluate(() => CERTS.every(c => Array.isArray(c.domain) && c.domain.length && c.domain.every(d => CERT_DOMAINS.some(x => x[0] === d)))), "every certification has a known field");
  assert(await visible(".cg-card") === total, "all cards shown by default");
  await p.locator('#cert-security-plus [data-cert-prep] a').waitFor();
  for (const track of CERT_TRACKS) {
    const link = p.locator(`#cert-${track.certId} [data-cert-prep] a`);
    assert(await link.getAttribute('href') === `/certlab/${track.id}/`, `starter plan resolves for ${track.certId}`);
  }
  assert(await p.getByText('No dedicated plan yet', { exact: true }).count() === total - CERT_TRACKS.length,
    'catalog-only credentials are labeled without dead links');
  await p.selectOption('#cert-security-plus select', 'studying');
  await p.locator('#cert-security-plus [data-cert-prep] a').click();
  await p.getByRole('link', {name: 'View this credential in the certification guide'}).click();
  await p.locator('#cert-security-plus h3:focus').waitFor();
  assert(p.url().endsWith('#/certs/security-plus'), 'return lands on the credential and focuses its heading');
  assert(await p.locator('#cert-security-plus select').inputValue() === 'studying', 'return preserves certification status');
  await p.selectOption('#cert-security-plus select', 'not-started');

  await p.fill("#certSearch", "kubernetes");
  assert(await visible(".cg-card") >= 1 && await visible(".cg-card") < 5, "search narrows the list");
  await p.fill("#certSearch", "");
  await p.selectOption("#certDomainFilter", "grc");
  const grc = await visible(".cg-card");
  assert(grc >= 8, `GRC field shows its certifications (${grc})`);
  await p.click('[data-cg-tier="advanced"]');
  assert(await visible(".cg-card") < grc, "level chips combine with the field filter");
  await p.selectOption("#certCostFilter", "Low");
  await p.fill("#certSearch", "zzzz-no-such-cert");
  assert(!(await p.locator("#certEmpty").isHidden()), "empty state appears");
  await p.click("#certClear");
  assert(await visible(".cg-card") === total, "clear filters restores everything");
  assert((await p.textContent("#cgPlan")).includes("PenTest+"), "plan lists the migrated certification");
  await p.selectOption('.cert-status-select[data-cert="oscp"]', "scheduled");
  const plan = await p.textContent("#cgPlan");
  assert(plan.includes("OSCP") && plan.includes("$"), "plan updates with cost when a status changes");
  await p.click('[data-cg-mine]');
  assert(await visible(".cg-card") === 2, "My plan shows only planned certifications");
  await p.click('[data-cg-mine]');
  await p.selectOption("#certDomainFilter", "ai");
  await p.click('.cg-ladder-cert[data-jump="cissp"]');
  assert(!(await p.locator("#cert-cissp").isHidden()), "ladder jump reveals a filtered-out card");
  assert(await p.locator(".cg-ladder").count() === 7, "seven field ladders");
  assert(await p.locator("#cgFree .kico, #cgFree").count() >= 1 && await p.locator(".cr-free-all .cr-res").count() >= 10, "free certificates listed on the guide");
  assert((await p.title()).startsWith("Certification guide"), "page title");

  console.log("Resources hub");
  await open("resources");
  const resTotal = await p.evaluate(() => RESOURCE_HUB.reduce((n, c) => n + c.items.length, 0));
  assert(resTotal >= 100, `at least 100 resources (${resTotal})`);
  assert(await p.evaluate(() => RESOURCE_HUB.every(c => c.items.every(i => /^https?:\/\//.test(i[1]) && i[2].length > 10 && ["free", "freemium", "paid"].includes(i[3])))), "every resource has a link, description and cost");
  assert(await p.evaluate(() => { const u = RESOURCE_HUB.flatMap(c => c.items.map(i => i[1])); return new Set(u).size === u.length; }), "no duplicate links");
  assert(await p.evaluate(() => RESOURCE_STARTER.every(n => RESOURCE_HUB.some(c => c.items.some(i => i[0] === n)))), "starter picks exist");
  assert(await p.locator(".rh-cat").count() === await p.evaluate(() => RESOURCE_HUB.length), "one section per category");
  await p.fill("#resSearch", "forensics");
  const f = await visible(".rh-cat .rh-card");
  assert(f >= 2 && f < 20, `search finds forensics resources (${f})`);
  assert(await p.locator(".rh-starter").isHidden(), "starter pack hides while searching");
  await p.fill("#resSearch", "");
  await p.click('[data-res-cost-filter="free"]');
  assert(await p.locator('.rh-cat .rh-card[data-cost="paid"]').evaluateAll(els => els.every(e => e.hidden)), "Free only hides paid resources");
  await p.click('[data-res-jump="books"]');
  assert(await p.evaluate(() => document.activeElement.id === "res-books"), "category jump moves focus to the section");
  assert(await p.locator('.rh-card[target="_blank"][rel*="noopener"]').count() >= resTotal, "external links open safely");

  console.log("Career roadmap");
  for (const id of ["threathunter", "vulnresearch", "awareness"]) {
    await open(`roadmap/${id}`);
    assert(await p.locator(`#crTab-${id}[aria-selected="true"]`).count() === 1, `${id} field opens from its link`);
  }
  const rows = await p.locator(".cr-compare-table tbody tr").count();
  assert(rows === await p.evaluate(() => CAREER_ROADMAPS.length), `comparison table lists every field (${rows})`);
  assert(await p.evaluate(() => CAREER_ROADMAPS.every(r => ROADMAP_COMPARE[r.id])), "every field has comparison data");
  await p.click('[data-compare-role="soc"]');
  assert((await p.textContent(".cr-role-title")).includes("SOC Analyst"), "comparison row selects the field");
  assert(p.url().endsWith("#/roadmap/soc"), "and updates the link");
  assert(await p.locator(".cr-subnav-btn").count() === 5, "section nav in the field view");
  assert(await p.locator('.cr-cta a[href="#/resources"]').count() === 1, "roadmap links to the resources hub");

  console.log("Phone layout");
  await p.setViewportSize({ width: 360, height: 780 });
  for (const r of ["certs", "resources", "roadmap/vulnresearch"]) {
    await open(r); await p.waitForTimeout(300);
    const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert(sw <= cw + 1, `${r} fits a 360px screen (${sw}/${cw})`);
  }
  await ctx.route('**/studio/model.js', route => route.abort());
  await open('certs');
  await p.getByText('Availability could not load', {exact: true}).first().waitFor();
  await p.fill('#certSearch', 'Security+');
  assert(!(await p.locator('#cert-security-plus').isHidden()), 'catalog still works when the prep module fails');
  assert(errors.length === 0, "no page errors: " + errors.join(" | "));
  await b.close();
  console.log("Career hub: certification guide, resources hub and roadmap checked.");
})().catch(e => { console.error(e.message); process.exit(1); });
