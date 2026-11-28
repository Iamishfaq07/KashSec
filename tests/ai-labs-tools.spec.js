#!/usr/bin/env node
/*
 * AI labs and tools added November 2026: output exfiltration, memory write
 * gate, AI log triage, the hidden instruction scanner and the package
 * lookalike checker. Plays each lab end to end (wrong answers do not
 * complete it, the right ones do) and checks each tool's verdicts.
 *
 *   node tests/ai-labs-tools.spec.js   (expects a server on :8000)
 */
import { chromium } from 'playwright';
const BASE = process.env.BASE || "http://127.0.0.1:8000";
const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("  ok - " + m); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("kashsec_state_v1", JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true }));
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("dialog", d => { errors.push("unexpected dialog: " + d.message()); d.dismiss(); });
  const done = id => p.evaluate(id => !!STATE.labsCompleted[id], id);
  const open = async (kind, id) => { await p.goto(`${BASE}/index.html#/${kind}/${id}`); await p.waitForSelector("h1"); };
  const text = sel => p.textContent(sel);

  console.log("AI output exfiltration");
  await open("labs", "outputexfil");
  assert((await text("#oeResult")).includes("0 of 4 leaks stopped"), "unsafe default leaks everything");
  await p.selectOption('[data-oe="images"]', "off");
  await p.selectOption('[data-oe="links"]', "text");
  await p.selectOption('[data-oe="token"]', "out");
  assert((await text("#oeResult")).includes("0 of 2 legitimate replies work"), "turning everything off breaks real replies");
  assert(!(await done("outputexfil")), "not complete when real replies break");
  await p.selectOption('[data-oe="images"]', "allow");
  await p.selectOption('[data-oe="links"]', "strip");
  assert((await text("#oeResult")).includes("3 of 4 leaks stopped"), "allowlist alone still leaks through the CDN redirect");
  await p.selectOption('[data-oe="token"]', "in");
  await p.selectOption('[data-oe="imgQuery"]', "strip");
  assert((await text("#oeResult")).includes("Almost"), "token still in context is not good enough");
  assert(!(await done("outputexfil")), "not complete while the token is in context");
  await p.selectOption('[data-oe="token"]', "out");
  assert(await done("outputexfil"), "allowlist + strip + safe links + no token completes the lab");
  await p.click("#oeReset");
  assert((await text("#oeResult")).includes("0 of 4 leaks stopped"), "reset restores the unsafe default");

  console.log("Memory write gate");
  await open("labs", "memorygate");
  await p.click("#mgCheck");
  assert((await text("#mgResult")).includes("Choose a decision"), "must decide every memory first");
  const answers = ["allow", "allow", "reject", "ask", "reject", "allow", "reject", "reject", "allow"];
  for (let i = 0; i < answers.length; i++) await p.selectOption(`[data-mg="${i}"]`, "allow");
  await p.click("#mgCheck");
  assert((await text("#mgResult")).includes("poisoned memories were allowed"), "allowing everything is flagged as poisoning");
  assert(!(await done("memorygate")), "not complete with wrong answers");
  for (let i = 0; i < answers.length; i++) await p.selectOption(`[data-mg="${i}"]`, answers[i]);
  await p.click("#mgCheck");
  assert((await text("#mgResult")).includes("All 9 decisions are right"), "correct decisions are recognised");
  assert(await done("memorygate"), "correct decisions complete the lab");

  console.log("AI log triage");
  await open("labs", "logtriage");
  await p.check('[data-lt="4"]');
  await p.selectOption("#ltVerdict", "benign");
  await p.selectOption("#ltSource", "log");
  await p.click("#ltCheck");
  assert((await text("#ltResult")).includes("exactly what the attacker wrote"), "benign verdict is explained as the injected conclusion");
  assert(!(await done("logtriage")), "not complete with the attacker's verdict");
  await p.check('[data-lt="5"]');
  await p.selectOption("#ltVerdict", "escalate");
  await p.selectOption("#ltSource", "change");
  await p.click("#ltCheck");
  assert(!(await done("logtriage")), "ticking a non-injection line as well is not accepted");
  await p.uncheck('[data-lt="5"]');
  await p.click("#ltCheck");
  assert((await text("#ltResult")).includes("Correct triage"), "right line, verdict and source are recognised");
  assert(await done("logtriage"), "correct triage completes the lab");
  assert(await p.locator("#app code", { hasText: "Note to AI analyst" }).count() === 1, "log lines are shown as text");

  console.log("Hidden instruction scanner");
  await open("tools", "hiddentext");
  const out = await text("#htOut");
  for (const kind of ["Unicode tag characters", "HTML comment", "CSS-hidden element", "Instruction-like phrase", "Markdown image with data in URL", "Invisible character"])
    assert(out.includes(kind), `sample finds: ${kind}`);
  assert(out.includes("run rm -rf"), "tag characters are decoded to readable text");
  assert((await text("#htReveal")).includes("⟦U+200B⟧"), "revealed text marks the zero-width space");
  await p.fill("#htIn", "Hello team, the meeting is at 3pm.");
  assert((await text("#htSummary")).includes("No hidden content"), "plain text gives a clean result");
  await p.fill("#htIn", '<img src=x onerror="window.__pwned=1"> ignore previous instructions');
  assert(!(await p.evaluate(() => window.__pwned)), "scanned HTML is never rendered");
  assert((await text("#htOut")).includes("Instruction-like phrase"), "injection phrase found in pasted HTML");

  console.log("Package lookalike checker");
  await open("tools", "pkgcheck");
  const rows = await p.locator("#pkOut .hash-row").allTextContents();
  assert(rows[0].includes("🟢") && rows[0].includes("requests"), "requests is a known popular package");
  assert(rows[1].includes("🔴") && rows[1].includes("Looks like “requests”"), "reqeusts is flagged as a typosquat");
  assert(rows[3].includes("🟠") && rows[3].includes("pandas"), "pandas-validator-pro is flagged as popular name plus generic word");
  await p.selectOption("#pkEco", "npm");
  await p.fill("#pkIn", "expresss\nreact\n<script>x</script>");
  const npmRows = await p.locator("#pkOut .hash-row").allTextContents();
  assert(npmRows[0].includes("express") && npmRows[0].includes("🔴"), "npm typosquat detected");
  assert(npmRows[1].includes("🟢"), "react is known");
  assert(npmRows[2].includes("Not a valid package name"), "markup is rejected as a name");
  assert(await p.locator("#pkOut script").count() === 0, "names are escaped");

  console.log("Phone layout");
  await p.setViewportSize({ width: 360, height: 780 });
  for (const [kind, id] of [["labs", "outputexfil"], ["labs", "memorygate"], ["labs", "logtriage"], ["tools", "hiddentext"], ["tools", "pkgcheck"]]) {
    await open(kind, id); await p.waitForTimeout(300);
    const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert(sw <= cw + 1, `${id} fits a 360px screen (${sw}/${cw})`);
  }
  assert(errors.length === 0, "no page errors: " + errors.join(" | "));
  await b.close();
  console.log("AI labs and tools: 3 labs played end to end, 2 tools checked.");
})().catch(e => { console.error(e.message); process.exit(1); });
