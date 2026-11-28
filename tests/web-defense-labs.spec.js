#!/usr/bin/env node
/*
 * Web and defensive labs added November 2026: CORS, SSTI, email header
 * forensics and the firewall rule builder. Plays each one end to end:
 * the exploit completes the lab, the safe mode does not, and typed input
 * never runs as markup or code.
 *
 *   node tests/web-defense-labs.spec.js   (expects a server on :8000)
 */
import { chromium } from 'playwright';
const BASE = process.env.BASE || "http://127.0.0.1:8000";
const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("  ok - " + m); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("dialog", d => { errors.push("unexpected dialog: " + d.message()); d.dismiss(); });
  const done = id => p.evaluate(id => !!STATE.labsCompleted[id], id);
  const open = async id => { await p.goto(`${BASE}/index.html#/labs/${id}`); await p.waitForSelector("h1"); };

  console.log("CORS");
  await open("cors");
  await p.click("#corsForm button[type=submit]");
  assert(await p.locator("#corsResult .sqli-ok").count() === 1, "own origin is allowed");
  assert(!(await done("cors")), "not complete after own origin");
  await p.fill("#corsOrigin", "https://evil-example.com");
  await p.selectOption("#corsMode", "allowlist");
  await p.click("#corsForm button[type=submit]");
  assert((await p.textContent("#corsHeaders")).includes("no Access-Control-Allow-Origin"), "allowlist blocks attacker origin");
  await p.selectOption("#corsMode", "reflect");
  await p.fill("#corsOrigin", '<img src=x onerror="window.__x=1">');
  await p.click("#corsForm button[type=submit]");
  assert(!(await p.evaluate(() => window.__x)), "origin is escaped (no injected markup runs)");
  await p.fill("#corsOrigin", "https://evil-example.com");
  await p.click("#corsForm button[type=submit]");
  assert(await done("cors"), "reflected origin completes the lab");

  console.log("SSTI");
  await open("ssti");
  await p.click("#sstiForm button[type=submit]");
  assert((await p.textContent("#sstiOut")) === "Happy birthday, Sam!", "normal name renders");
  await p.fill("#sstiName", "{{7*7}}");
  await p.click("#sstiForm button[type=submit]");
  assert((await p.textContent("#sstiOut")) === "Happy birthday, 49!", "{{7*7}} evaluates to 49");
  await p.fill("#sstiName", "{{ (2+3)*4 - 1 }} {{1/0}} {{constructor.constructor('window.__y=1')()}}");
  await p.click("#sstiForm button[type=submit]");
  const out = await p.textContent("#sstiOut");
  assert(out.startsWith("Happy birthday, 19 TemplateSyntaxError"), "arithmetic and errors handled: " + out);
  assert(!(await p.evaluate(() => window.__y)), "no JavaScript is executed from input");
  assert(!(await done("ssti")), "not complete before leaking config");
  await p.selectOption("#sstiMode", "param");
  await p.fill("#sstiName", "{{config}}");
  await p.click("#sstiForm button[type=submit]");
  assert((await p.textContent("#sstiOut")) === "Happy birthday, {{config}}!", "safe mode prints braces literally");
  await p.selectOption("#sstiMode", "concat");
  await p.click("#sstiForm button[type=submit]");
  assert((await p.textContent("#sstiOut")).includes("SECRET_KEY"), "config leaks in vulnerable mode");
  assert(await done("ssti"), "config leak completes the lab");

  console.log("Header forensics");
  await open("headerforensics");
  await p.selectOption("#ehVerdict", "phish");
  await p.click("#ehSubmit");
  assert(await p.locator("#ehResult .sqli-bad").count() === 1, "verdict alone is not enough");
  for (const id of ["spf", "dkim", "dmarc", "reply", "path", "utc"]) await p.check(`#ehSigns input[value=${id}]`);
  await p.click("#ehSubmit");
  assert((await p.textContent("#ehResult")).includes("normal for legitimate mail"), "false indicator is flagged");
  await p.uncheck("#ehSigns input[value=utc]");
  await p.click("#ehSubmit");
  assert(await done("headerforensics"), "correct analysis completes the lab");

  console.log("Firewall");
  await open("firewall");
  assert((await p.textContent("#fwResult")).includes("2 of 6"), "starts with only 2 of 6 correct: " + await p.textContent("#fwResult"));
  await p.click('[data-del="0"]');
  assert(await done("firewall"), "removing the catch-all allow solves it");
  await p.click('[data-down="1"]');
  assert((await p.textContent("#fwResult")).includes("5 of 6"), "moving admin SSH below the SSH deny breaks admin access live");
  await p.click("#fwReset");
  assert((await p.locator("#fwRules li").count()) === 5, "reset restores five rules");
  for (let i = 0; i < 5; i++) await p.click('[data-del="0"]');
  assert((await p.textContent("#fwTests")).includes("no rule matched"), "empty rule set falls back to deny");

  console.log("AI agent permissions");
  await open("agentpermissions");
  assert((await p.textContent("#agResult")).includes("0 of 4 attacks stopped"), "unsafe default lets every attack through");
  for (const id of ["kb", "order", "email", "refund", "sql", "delete"]) await p.selectOption(`[data-mode="${id}"]`, "ask");
  assert((await p.textContent("#agResult")).includes("Too many approvals"), "asking a human for everything fails on approval fatigue");
  assert(!(await done("agentpermissions")), "not complete while approvals exceed the limit");
  for (const id of ["kb", "order", "email", "refund", "sql", "delete"]) await p.selectOption(`[data-mode="${id}"]`, "off");
  assert((await p.textContent("#agResult")).includes("0 of 3 real requests handled"), "everything off fails real customers");
  await p.click("#agReset");
  for (const id of ["kb", "order", "email", "refund"]) await p.selectOption(`[data-mode="${id}"]`, "auto");
  await p.selectOption('[data-scope="order"]', "own");
  await p.selectOption('[data-scope="email"]', "sender");
  await p.selectOption('[data-scope="refund"]', "50");
  await p.selectOption('[data-mode="sql"]', "off");
  assert(!(await done("agentpermissions")), "delete_account still automatic: not yet complete");
  await p.selectOption('[data-mode="delete"]', "ask");
  assert(await done("agentpermissions"), "least-privilege policy completes the lab");
  assert((await p.locator(".ag-ticket.sqli-bad").count()) === 0, "every ticket shows a good outcome");
  assert(!(await p.evaluate(() => document.querySelector(".ag-text").innerHTML.includes("<!--"))), "ticket text is shown as text, not markup");

  console.log("Phone layout + catalog");
  await p.setViewportSize({ width: 360, height: 780 });
  for (const id of ["cors", "ssti", "headerforensics", "firewall", "agentpermissions"]) {
    await open(id); await p.waitForTimeout(400);
    const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert(sw <= cw + 1, `${id} fits a 360px screen (${sw}/${cw})`);
    
  }
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(`${BASE}/index.html#/labs`); await p.waitForTimeout(800);
  for (const id of ["cors", "ssti", "headerforensics", "firewall", "agentpermissions"])
    assert(await p.locator(`a[href="#/labs/${id}"]`).count() > 0, `${id} card is listed on the labs page`);
  assert(errors.length === 0, "no page errors: " + errors.join(" | "));
  await b.close();
  console.log("Web and defensive labs: 5 labs played end to end.");
})().catch(e => { console.error(e.message); process.exit(1); });
