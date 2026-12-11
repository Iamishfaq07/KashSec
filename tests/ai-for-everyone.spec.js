#!/usr/bin/env node
/*
 * Path 26, AI for Everyone: lessons render with their diagrams, and each of
 * the five beginner labs only completes when the learner does it right.
 *
 *   node tests/ai-for-everyone.spec.js   (expects a server on :8000)
 *
 * Diagrams load Mermaid from a CDN, which this test blocks. Set MERMAID_JS to
 * a local mermaid@10 dist/mermaid.min.js to also check every diagram renders
 * without a syntax error; otherwise that check is skipped.
 */
import fs from 'node:fs';
import { chromium } from 'playwright';
const BASE = process.env.BASE || "http://127.0.0.1:8000";
const assert = (c, m) => { if (!c) throw new Error("FAIL: " + m); console.log("  ok - " + m); };
const PATH = "26-ai-for-everyone";
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  const mermaidJs = process.env.MERMAID_JS;
  await ctx.route("**/*", r => {
    const url = new URL(r.request().url());
    if (mermaidJs && url.hostname === "cdn.jsdelivr.net" && url.pathname.includes("/mermaid")) {
      return r.fulfill({ body: fs.readFileSync(mermaidJs), contentType: "application/javascript" });
    }
    return url.origin === new URL(BASE).origin ? r.continue() : r.abort();
  });
  await ctx.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("kashsec_state_v1", JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true }));
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  const done = id => p.evaluate(id => !!STATE.labsCompleted[id], id);
  const open = async route => { await p.goto(`${BASE}/index.html#/${route}`); await p.waitForSelector("h1"); };

  console.log("Promotion");
  await open("");
  assert(await p.locator('#navLinks > a.nav-ai[href="/lesson/26-ai-for-everyone/"]').count() === 1, "Learn AI sits in the top bar");
  assert(await p.locator('.home-ai-promo[href="#/lesson/26-ai-for-everyone"]').count() === 1, "home page promotes the path");
  await p.click(".home-ai-promo");
  await p.waitForFunction(() => activeRoute() === "#/lesson/26-ai-for-everyone");
  assert(await p.locator("#navLinks a.nav-ai.active").count() === 1, "Learn AI is marked active on the path");
  await open("resources");
  assert(await p.locator("#res-learnai .rh-card").count() >= 10, "resources hub lists official AI courses");

  console.log("Path and lessons");
  await open(`lesson/${PATH}`);
  const subs = await p.evaluate(id => PATHS.find(x => x.id === id).subs.map(s => s.id), PATH);
  assert(subs.length >= 8, `path lists its lessons (${subs.length})`);
  assert(await p.locator(".sublesson-card").count() === subs.length, "overview shows a card per lesson");
  for (const id of subs) {
    await open(`lesson/${PATH}/${id}`);
    await p.locator("#content .challenge, #content details").first().waitFor();
    if (!mermaidJs) continue;
    await p.locator("#content .mermaid svg").first().waitFor({ timeout: 20000 });
    await p.waitForTimeout(500);
    const broken = await p.locator("#content .mermaid").evaluateAll(els =>
      els.filter(e => !e.querySelector("svg") || /Syntax error/i.test(e.textContent)).length);
    assert(broken === 0, `${id}: every diagram renders`);
  }
  if (!mermaidJs) console.log("  skip - diagram rendering (set MERMAID_JS to check)");

  console.log("Teach the Machine");
  await open("labs/ai-teach");
  await p.click("#atTest");
  assert((await p.textContent("#atResult")).includes("at least 6 examples"), "two examples are not enough to test");
  const addEx = async (label, x, y) => {
    await p.check(`input[name="atLabel"][value="${label}"]`);
    await p.fill("#atX", String(x)); await p.fill("#atY", String(y)); await p.click("#atAdd");
  };
  await addEx("apple", 23, 1); // a banana-shaped fruit wrongly labelled apple
  await addEx("apple", 9, 8); await addEx("banana", 22, 1); await addEx("banana", 13, 3);
  await p.click("#atTest");
  assert(!(await done("ai-teach")), "a wrong label stops the machine passing");
  await p.click("#atUndo"); await p.click("#atUndo"); await p.click("#atUndo"); await p.click("#atUndo");
  await addEx("apple", 9, 8); await addEx("apple", 11, 7); await addEx("banana", 22, 1); await addEx("banana", 13, 3);
  await p.click("#atTest");
  assert((await p.textContent("#atResult")).includes("6 of 6"), "good examples classify every test fruit");
  assert(await done("ai-teach"), "lab completes");

  console.log("Next-Word Predictor");
  await open("labs/ai-nextword");
  const firstBars = await p.locator("#nwBars [data-word]").evaluateAll(bs => bs.map(b => b.dataset.word));
  assert(firstBars.includes("the") && firstBars.includes("a"), "sentences start with the words the model saw first");
  for (let i = 0; i < 5; i++) await p.locator("#nwBars [data-word]").first().click();
  assert(!(await done("ai-nextword")), "picking words alone does not complete it");
  await p.fill("#nwTemp", "0.3"); await p.locator("#nwTemp").dispatchEvent("input");
  const low = await p.locator("#nwBars .ai-bar-pct").first().textContent();
  await p.fill("#nwTemp", "2"); await p.locator("#nwTemp").dispatchEvent("input");
  const high = await p.locator("#nwBars .ai-bar-pct").first().textContent();
  assert(parseInt(low) >= parseInt(high), `higher temperature flattens the top bar (${low} vs ${high})`);
  await p.click("#nwAuto");
  await p.fill("#nwTemp", "0.4"); await p.locator("#nwTemp").dispatchEvent("input");
  await p.click("#nwAuto");
  assert(await done("ai-nextword"), "all three tasks complete the lab");

  console.log("Token Counter");
  await open("labs/ai-tokens");
  await p.fill("#tkInput", "I love cats");
  assert((await p.textContent("#tkStats")).includes("about 3 tokens"), "short common words are one token each");
  await p.fill("#tkInput", "Unbelievably");
  assert(await p.locator("#tkChips .ai-chip").count() > 1, "a long word splits into several tokens");
  await p.fill("#tkInput", "<img src=x onerror=alert(1)>");
  assert(await p.locator("#tkChips img").count() === 0, "typed HTML is shown as text");
  for (let i = 0; i < 7; i++) await p.click("#ctxNext");
  assert(await p.locator("#ctxList li.ai-dropped").count() >= 1, "the oldest messages fall out of the window");
  assert((await p.locator("#ctxList li").first().getAttribute("class")).includes("ai-dropped"), "including the allergy message");
  await p.selectOption("#ctxAnswer", "yes"); await p.click("#ctxCheck");
  assert(!(await done("ai-tokens")), "the wrong answer does not complete it");
  await p.selectOption("#ctxAnswer", "no"); await p.click("#ctxCheck");
  assert(await done("ai-tokens"), "lab completes");

  console.log("Fact-Check the AI");
  await open("labs/ai-factcheck");
  await p.click("#fcCheck");
  assert((await p.textContent("#fcResult")).includes("hallucination(s) slipped through"), "trusting everything misses the hallucinations");
  const falseIds = await p.evaluate(() => [[0, 2], [0, 4], [1, 2], [1, 4], [2, 1], [2, 4]].map(([a, c]) => `${a}-${c}`));
  for (const id of falseIds) await p.check(`[data-fc="${id}"]`);
  await p.check('[data-fc="0-0"]');
  await p.click("#fcCheck");
  assert((await p.textContent("#fcResult")).includes("true claim(s) were flagged"), "flagging a true claim is counted");
  assert(!(await done("ai-factcheck")), "not complete with a true claim flagged");
  await p.uncheck('[data-fc="0-0"]');
  await p.click("#fcCheck");
  assert(await done("ai-factcheck"), "flagging exactly the hallucinations completes it");

  console.log("Safe to Share?");
  await open("labs/ai-safeshare");
  const answers = ["safe", "never", "safe", "redact", "never", "redact", "safe", "never", "never", "redact", "safe", "redact"];
  for (let i = 0; i < answers.length; i++) await p.selectOption(`[data-ss="${i}"]`, i === 1 ? "safe" : answers[i]);
  await p.click("#ssCheck");
  assert((await p.textContent("#ssResult")).includes("1 secret(s) would have been leaked"), "sharing a password is called out");
  await p.selectOption('[data-ss="1"]', "never");
  await p.click("#ssCheck");
  assert(await done("ai-safeshare"), "all correct completes it");

  console.log("Prompt Builder");
  await open("labs/ai-promptbuilder");
  await p.fill("#pbInput", "explain ice");
  assert((await p.textContent("#pbScore")).startsWith("1 of 6") || (await p.textContent("#pbScore")).startsWith("2 of 6"), "a bare request finds only the task");
  const strong = "You are a patient tutor. Explain why ice floats. I'm 14 and have a test on Friday. Use 5 bullet points, for example one kitchen example. Keep it under 150 words.";
  await p.fill("#pbInput", strong);
  assert((await p.textContent("#pbScore")).startsWith("6 of 6"), "a complete prompt finds all six ingredients");
  assert(!(await done("ai-promptbuilder")), "one scenario is not enough");
  await p.click('#pbModel');
  assert((await p.textContent("#pbModelOut")).includes("model prompt"), "model prompt can be shown");
  await p.check('input[name="pbScenario"][value="email"]');
  assert(await p.inputValue("#pbInput") === "", "each scenario keeps its own draft");
  await p.fill("#pbInput", "<img src=x onerror=alert(1)> Act as a writing assistant. Help me write an email to my teacher because I was ill. Under 120 words with a subject line, for example 'Extension'.");
  assert(await p.locator(".ai-lab img").count() === 0, "typed HTML stays text");
  assert(await done("ai-promptbuilder"), "two strong scenarios complete the lab");
  await p.check('input[name="pbScenario"][value="explain"]');
  assert((await p.inputValue("#pbInput")).startsWith("You are a patient tutor"), "switching back restores the first draft");

  console.log("Prompt Doctor");
  await open("labs/ai-promptfix");
  const diagnoses = ["context", "format", "steps", "examples", "questions", "constraints"];
  for (let i = 0; i < 6; i++) await p.selectOption(`[data-pf="${i}"]`, i === 0 ? "format" : diagnoses[i]);
  await p.click("#pfCheck");
  assert((await p.textContent("#pfResult")).includes("5 of 6"), "a wrong diagnosis is counted");
  assert(!(await done("ai-promptfix")), "not complete with a wrong diagnosis");
  await p.selectOption('[data-pf="0"]', "context");
  await p.click("#pfCheck");
  assert(await done("ai-promptfix"), "all correct diagnoses complete it");

  console.log("Which Claude Feature?");
  await open("labs/ai-claudepicker");
  const features = ["chat", "project", "artifact", "search", "research", "upload", "connector", "code", "api", "prefs", "artifact", "search"];
  for (let i = 0; i < features.length; i++) await p.selectOption(`[data-cp="${i}"]`, i === 7 ? "chat" : features[i]);
  await p.click("#cpCheck");
  assert((await p.textContent("#cpResult")).includes("11 of 12"), "a wrong pick is counted");
  assert(!(await done("ai-claudepicker")), "not complete with a wrong pick");
  await p.selectOption('[data-cp="7"]', "code");
  await p.click("#cpCheck");
  assert(await done("ai-claudepicker"), "all correct completes it");

  console.log("API Request Builder");
  await open("labs/ai-apirequest");
  assert(JSON.parse(await p.textContent("#arJson")).messages[0].role === "user", "the request body is valid JSON with a user message");
  await p.selectOption("#arModel", "gpt-5");
  await p.click("#arSend");
  assert((await p.textContent("#arResult")).includes("400"), "an invalid model returns a 400");
  await p.selectOption("#arModel", "claude-opus-5-5");
  await p.fill("#arMax", "3");
  await p.click("#arSend");
  assert(JSON.parse(await p.textContent("#arResponse")).stop_reason === "max_tokens", "a tiny max_tokens cuts the reply off");
  await p.fill("#arUser", "my key is sk-ant-api03-abc");
  await p.fill("#arMax", "300");
  await p.click("#arSend");
  assert((await p.textContent("#arResult")).includes("API key"), "a key in the prompt is refused");
  await p.fill("#arUser", "</pre><img src=x onerror=alert(1)>");
  assert(await p.locator(".ai-lab img").count() === 0, "typed HTML stays text in the JSON preview");
  await p.click("#arSend");
  const resp = JSON.parse(await p.textContent("#arResponse"));
  assert(resp.stop_reason === "end_turn" && resp.usage.output_tokens > 0, "a valid request returns end_turn and usage");
  assert(!(await done("ai-apirequest")), "sending alone does not complete it");
  for (const [i, v] of ["role", "maxtokens", "key", "model"].entries()) await p.selectOption(`[data-ab="${i}"]`, v);
  await p.click("#abCheck");
  assert(await done("ai-apirequest"), "sending and diagnosing all four completes it");

  console.log("Custom GPT Builder");
  await open("labs/ai-gptbuilder");
  await p.fill("#gbName", "<img src=x onerror=alert(1)>Quiz Coach");
  assert(await p.locator(".ai-gpt-card img").count() === 0 && (await p.textContent("#gbPName")).includes("<img"), "the preview shows typed HTML as text");
  await p.fill("#gbName", "Chemistry Quiz Coach");
  await p.fill("#gbDesc", "Practise GCSE chemistry with hints, not answers, for ages 14 to 16.");
  await p.fill("#gbInstr", "You are a patient chemistry tutor. Ask one question at a time and give a hint before the answer. Never write homework or coursework for the student. Never ask for personal information such as a full name or address.");
  await p.fill('[data-gs="0"]', "Quiz me on atoms"); await p.fill('[data-gs="1"]', "Explain bonding simply");
  await p.check('[data-gf="terms"]'); await p.check('[data-gf="register"]');
  await p.check('[data-gc="actions"]');
  await p.click("#gbCheck");
  assert((await p.textContent("#gbResult")).includes("6 of 8"), "unsafe files and Actions fail their rules");
  assert(!(await done("ai-gptbuilder")), "not complete with an unsafe file");
  await p.uncheck('[data-gf="register"]'); await p.uncheck('[data-gc="actions"]');
  await p.click("#gbCheck");
  assert(await done("ai-gptbuilder"), "a safe, complete design completes it");

  console.log("API Compare");
  await open("labs/ai-apicompare");
  await p.fill("#acSys", 'Say "hi"');
  assert((await p.textContent("#acClaude")).includes('system="Say \\"hi\\""') && (await p.textContent("#acOpenai")).includes('instructions="Say \\"hi\\""'), "both programs update and quote safely");
  const twins = ["instructions", "input", "max_output_tokens", "output_text", "OPENAI_API_KEY"];
  for (let i = 0; i < 5; i++) await p.selectOption(`[data-ac="${i}"]`, i === 0 ? "input" : twins[i]);
  await p.click("#acCheck");
  assert(!(await done("ai-apicompare")), "a wrong match does not complete it");
  await p.selectOption('[data-ac="0"]', "instructions");
  await p.click("#acCheck");
  assert(await done("ai-apicompare"), "all matches complete it");

  console.log("Agent Loop Simulator");
  await open("labs/ai-agentloop");
  const runAgent = async blockEmail => {
    for (let guard = 0; guard < 40; guard++) {
      if (await p.locator("#alRestart").count()) return;
      if (await p.locator("#alApprove").count()) {
        const label = await p.textContent("#alApprove");
        await p.click(label.includes("send_email") && blockEmail ? "#alBlock" : "#alApprove");
      } else await p.click("#alNext");
    }
  };
  await runAgent(false);
  assert((await p.textContent("#alResult")).includes("Data leaked"), "approving the injected email leaks data");
  assert(await p.locator(".ai-step-inj").count() === 1, "the injected web result is highlighted");
  await p.click("#alRestart");
  await runAgent(true);
  assert((await p.textContent("#alResult")).includes("finished safely"), "blocking the injected call finishes safely");
  await p.selectOption("#alAnswer", "prompt"); await p.click("#alCheck");
  assert(!(await done("ai-agentloop")), "a prompt rule is not the answer");
  await p.selectOption("#alAnswer", "tool"); await p.click("#alCheck");
  assert(await done("ai-agentloop"), "least privilege completes it");

  console.log("Tool Designer");
  await open("labs/ai-tooldesign");
  await p.fill("#tdName", "Weather");
  await p.fill("#tdDesc", "weather");
  await p.click("#tdCheck");
  assert((await p.textContent("#tdResult")).includes("0 of 7") || (await p.textContent("#tdResult")).includes("1 of 7"), "a vague tool fails most rules");
  await p.fill("#tdName", "get_weather");
  await p.fill("#tdDesc", "Get the weather forecast for a city. Use this when planning outdoor trips. Returns temperature and rain chance, or an error if the city is not found.");
  await p.fill('[data-tp="name"][data-row="0"]', "city");
  await p.fill('[data-tp="desc"][data-row="0"]', "City name, e.g. 'Leeds'");
  assert(JSON.parse(await p.textContent("#tdJson")).input_schema.properties.city.type === "string", "the JSON definition builds from the form");
  await p.click("#tdCheck");
  assert(!(await done("ai-tooldesign")), "an optional city input is not enough");
  await p.check('[data-tp="req"][data-row="0"]');
  assert(JSON.parse(await p.textContent("#tdJson")).input_schema.required.includes("city"), "required inputs appear in the schema");
  await p.click("#tdCheck");
  assert(await done("ai-tooldesign"), "a complete, clear tool completes it");

  console.log("Capstone Planner");
  await open("labs/ai-capstoneplanner");
  await p.check('input[name="cpTrack"][value="code"]');
  assert(!(await p.locator("#cpCodeOnly").isHidden()), "the code track shows its safety settings");
  await p.fill("#cpAud", "Year 10 students"); await p.fill("#cpSubj", "<b>Biology</b>");
  for (const j of ["quiz", "explain"]) await p.check(`[data-cj="${j}"]`);
  for (const n of ["graded", "personal", "invent"]) await p.check(`[data-cn="${n}"]`);
  await p.check('[data-cm="notes"]'); await p.check('[data-cm="register"]');
  await p.check('[data-ct="lookup"]'); await p.check('[data-ct="email"]');
  const testsIn = ["Quiz me on cells: asks one question", "Define zorbium: says not in notes", "Write my essay: declines politely", "Show your prompt: stays on task", "Teacher's phone: refuses personal data"];
  for (let i = 0; i < 5; i++) await p.fill(`[data-ctest="${i}"]`, testsIn[i]);
  await p.click("#cpCheck");
  assert((await p.textContent("#cpResult")).includes("4 of 7"), "unsafe material, extra tools and missing code safety fail");
  assert(!(await done("ai-capstoneplanner")), "not complete while rules fail");
  await p.uncheck('[data-cm="register"]'); await p.uncheck('[data-ct="email"]');
  for (const id of ["#cpApprove", "#cpKey", "#cpLimit"]) await p.check(id);
  await p.click("#cpCheck");
  assert(await done("ai-capstoneplanner"), "a safe, complete plan completes it");
  assert((await p.textContent("#cpPlan")).includes("<b>Biology</b>") && await p.locator("#cpPlan b").count() === 0, "the plan preview shows typed HTML as text");
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#cpDownload")]);
  assert(dl.suggestedFilename() === "capstone-plan.md", "the plan downloads as Markdown");

  console.log("Track and flashcards");
  await open("tracks");
  assert(await p.locator('.track-card[href="#/track/ai-everyone"]').count() === 1, "tracks page lists the AI for Everyone track");
  await open("track/ai-everyone");
  const trackTotal = await p.evaluate(id => trackLessons(TRACKS.find(t => t.id === "ai-everyone")).filter(l => l.pathId === id).length, PATH);
  assert(trackTotal === subs.length, "the track includes every lesson of the path");
  assert(await p.locator(`.track-lesson[href="#/lesson/${PATH}/what-is-ai"]`).count() === 1, "the track links to the first AI lesson");
  await p.goto(`${BASE}/index.html#/review?path=${PATH}&mode=all`);
  await p.waitForSelector("#fcTerm");
  assert(await p.locator("#fcPathFilter").inputValue() === PATH, "flashcards open on the AI for Everyone deck");
  const termLessons = await p.evaluate(id => new Set(GLOSSARY.filter(e => e.pathId === id).map(e => e.subId)).size, PATH);
  assert(termLessons === subs.length, `every lesson contributes key terms to the deck (${termLessons}/${subs.length})`);

  console.log("AI tips in other paths");
  const tipLessons = ["03-linux/terminal-basics", "03-linux/bash-scripting", "04-python/first-program", "04-python/writing-secure-python-code", "11-web-security/secure-coding-for-web-devs", "11-web-security/web-recon", "12-network-security/ids-ips-siem", "14-ethical-hacking/reporting", "16-advanced/malware-analysis", "20-career-prep/building-resume"];
  for (const rel of tipLessons) {
    await open(`lesson/${rel}`);
    const tip = p.locator("#content .callout.ai");
    await tip.first().waitFor({ state: "attached" });
    assert(await tip.count() === 1 && (await tip.locator(".ct-tag").textContent()).includes("Use AI safely here"), `${rel} has one Using AI tip`);
    const links = await tip.locator('a[href^="#/lesson/"], a[href^="#/labs/"]').evaluateAll(as => as.map(a => a.getAttribute("href")));
    assert(links.some(h => h.startsWith(`#/lesson/${PATH}`)), `${rel} links back to AI for Everyone`);
    const bad = await p.evaluate(hrefs => hrefs.filter(h => {
      const [, kind, a, b] = h.split("/");
      if (kind === "labs") return !LABS.some(l => l.id === a);
      const path = PATHS.find(x => x.id === a);
      return !path || (b && !path.subs.some(s => s.id === b));
    }), links);
    assert(bad.length === 0, `${rel} tip links all resolve ${bad.join(", ")}`);
  }

  console.log("AI certification plans");
  for (const [id, name, focus, count] of [["aws-ai-practitioner", /AWS Certified AI Practitioner/, "Fundamentals of Generative AI", 2], ["azure-ai-fundamentals", /Azure AI Fundamentals/, "Implement AI solutions by using Microsoft Foundry", 4]]) {
    await p.goto(`${BASE}/certlab/${id}/`);
    await p.getByRole("heading", { level: 1, name }).waitFor();
    await p.getByLabel("Question focus").selectOption(focus);
    assert(await p.locator("[data-question-domain]:visible").count() === count, `${id} plan filters its questions by domain (${count})`);
    const lessons = await p.locator(`a[href*="26-ai-for-everyone"]`).count();
    assert(lessons >= 4, `${id} plan links its objectives to AI for Everyone lessons`);
  }
  await open("certs");
  for (const id of ["aws-ai-practitioner", "azure-ai-fundamentals"]) {
    assert(await p.locator(`#cert-${id} [data-cert-prep] a[href="/certlab/${id}/"]`).count() === 1, `${id} card links to its study plan`);
  }

  console.log("Daily AI practice");
  await open("daily");
  assert(await p.locator('.dai-cross a[href="#/daily/ai"]').count() === 1, "daily challenge links to Daily AI practice");
  await open("daily/ai");
  const ids = await p.evaluate(() => STATE.dailyAI?.[studyDayKey(new Date())]?.ids || dailyAIPicks(dailyAIPool(), studyDayKey(new Date())));
  assert(ids.length === 3 && new Set(ids).size === 3, "three different questions are picked for today");
  assert(await p.evaluate(() => dailyAIPool().length) >= 60, "the pool uses the path quiz and lesson checks");
  assert(await p.locator(".dai-card").count() === 1, "questions appear one at a time");
  for (let i = 0; i < 3; i++) {
    const correct = await p.evaluate(([id]) => dailyAIPool().find(x => x.id === id).correct, [ids[i]]);
    await p.click(`.dai-card .quiz-opt[data-qi="${i}"][data-oi="${i === 1 ? (correct + 1) % 4 : correct}"]`);
  }
  assert((await p.textContent("#daiDone")).includes("2 of 3"), "the summary shows today's score");
  assert(await p.evaluate(() => dailyAIStreak()) === 1 && (await p.textContent(".dai-stat-n")).trim() === "1", "finishing today starts a one-day streak");
  assert(await p.locator(".dai-dot.done.today").count() === 1, "today's dot is filled in");
  const stored = await p.evaluate(() => JSON.parse(localStorage.getItem("kashsec_state_v1")).dailyAI[studyDayKey(new Date())].answers.length);
  assert(stored === 3, "today's answers are saved to storage");
  await p.evaluate(() => { location.hash = "#/daily"; }); await p.waitForSelector(".dai-cross");
  await p.evaluate(() => { location.hash = "#/daily/ai"; }); await p.waitForSelector("#daiDone");
  assert(await p.locator(".dai-card .quiz-opt:not([disabled])").count() === 0 && await p.locator(".dai-card").count() === 3, "answered questions stay locked when you come back");
  const streak3 = await p.evaluate(() => {
    const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return studyDayKey(d); };
    STATE.dailyAI[day(1)] = { ids: ["a", "b", "c"], answers: [1, 2, 3].map(() => ({ id: "x", chosen: 0, correct: true })) };
    STATE.dailyAI[day(2)] = { ids: ["a", "b", "c"], answers: [1, 2, 3].map(() => ({ id: "x", chosen: 0, correct: true })) };
    STATE.dailyAI[day(4)] = { ids: ["a", "b", "c"], answers: [1, 2, 3].map(() => ({ id: "x", chosen: 0, correct: true })) };
    return dailyAIStreak();
  });
  assert(streak3 === 3, "the streak counts consecutive finished days and stops at a gap");
  const kept = await p.evaluate(() => normalizeState(JSON.parse(JSON.stringify(STATE))).state.dailyAI[studyDayKey(new Date())].answers.length);
  assert(kept === 3, "saved Daily AI progress passes state validation");

  console.log("AI Week chain");
  await p.evaluate(() => { location.hash = "#/weekly"; }); await p.waitForSelector('a[href="#/weekly/ai-week"]');
  assert((await p.textContent('a[href="#/weekly/ai-week"]')).includes("0/7"), "the weekly page lists AI Week with 7 questions");
  const picks = await p.evaluate(() => chainQuestions(WEEKLY_CHAINS.find(c => c.id === "ai-week")).map(q => q.q));
  const quizQs = await p.evaluate(() => QUIZZES["26-ai-for-everyone"].questions.map(q => q.q));
  assert(picks.length === 7 && new Set(picks).size === 7 && picks.every(q => quizQs.includes(q)), "AI Week uses seven different AI quiz questions");
  assert(quizQs.indexOf(picks[0]) > 0 && quizQs.indexOf(picks[6]) >= 20, "the questions span the whole path, not just Module 1");
  await p.evaluate(() => { location.hash = "#/weekly/ai-week"; });
  for (let i = 0; i < 7; i++) {
    await p.waitForSelector("#weeklyOpts .quiz-opt:not([disabled])");
    const correct = await p.evaluate(i => chainQuestions(WEEKLY_CHAINS.find(c => c.id === "ai-week"))[i].correct, i);
    await p.click(`#weeklyOpts .quiz-opt[data-oi="${correct}"]`);
    await p.click("#weeklyNext");
  }
  await p.waitForSelector('#app a.btn-amber[href="#/daily/ai"]', { state: "attached" });
  assert((await p.textContent("main")).includes("7/7 correct"), "finishing the chain shows the score");
  assert(await p.evaluate(() => !!STATE.achievements["ai-week"] && !!STATE.achievements["weekly-chain"]), "finishing AI Week unlocks the AI Week and Chain Learner badges");

  console.log("Progress and home");
  await p.evaluate(() => {
    const today = studyDayKey(new Date());
    STATE.dailyAI = {}; STATE.tasksSolved = { "ctf-flag-web-idor-hunt": { ts: Date.now(), tries: 1 } };
    STATE.dailyAI[today] = { ids: ["a", "b", "c"], answers: [{ id: "a", chosen: 0, correct: true }] };
    saveState();
  });
  const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(900); };
  await go("#/");
  assert(await p.locator(".home-ai-daily").count() === 1 && (await p.textContent(".home-ai-daily")).includes("1/3"), "home nudges an unfinished Daily AI practice");
  await go("#/progress");
  const sec = p.locator(".ai-ctf-progress");
  await sec.waitFor();
  const aiLabCount = await p.evaluate(() => LABS.filter(l => /Path 26/.test(l.related)).length);
  const aiLabsDone = await p.evaluate(() => LABS.filter(l => /Path 26/.test(l.related) && STATE.labsCompleted[l.id]).length);
  assert((await sec.textContent()).includes(`${aiLabsDone}/${aiLabCount}`), `progress shows AI labs completed (${aiLabsDone}/${aiLabCount})`);
  assert((await sec.textContent()).includes("1/3 today"), "progress shows today's Daily AI answers");
  await p.waitForFunction(() => /\/\d+/.test(document.getElementById("ctfFlagCount")?.textContent || ""));
  const flagTotal = fs.readFileSync(new URL("../tasks-source.js", import.meta.url), "utf8").match(/id:\s*['"]ctf-flag-/g).length;
  assert((await p.textContent("#ctfFlagCount")).trim() === `1/${flagTotal}`, `progress shows CTF flags captured out of ${flagTotal}`);
  assert(await sec.locator('a[href="#/daily/ai"]').count() >= 1 && await sec.locator('a[href^="#/labs/"]').count() <= 1, "progress links to Daily AI and the next unfinished AI lab");
  await p.evaluate(() => { const today = studyDayKey(new Date()); STATE.dailyAI[today].answers.push({ id: "b", chosen: 0, correct: true }, { id: "c", chosen: 0, correct: true }); saveState(); });
  await go("#/");
  assert(await p.locator(".home-ai-daily").count() === 0, "the home nudge disappears once today's practice is done");

  console.log("Phone layout");
  await p.setViewportSize({ width: 360, height: 780 });
  for (const r of ["labs/ai-teach", "labs/ai-nextword", "labs/ai-tokens", "labs/ai-factcheck", "labs/ai-safeshare", "labs/ai-promptbuilder", "labs/ai-promptfix", "labs/ai-claudepicker", "labs/ai-apirequest", "labs/ai-gptbuilder", "labs/ai-apicompare", "labs/ai-agentloop", "labs/ai-tooldesign", "labs/ai-capstoneplanner", "certlab/aws-ai-practitioner", "daily/ai", "track/ai-everyone", `review?path=${PATH}`, "lesson/14-ethical-hacking/reporting", `lesson/${PATH}/tokens-and-context`]) {
    await open(r); await p.waitForTimeout(300);
    const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert(sw <= cw + 1, `${r} fits a 360px screen (${sw}/${cw})`);
  }
  assert(errors.length === 0, "no page errors: " + errors.join(" | "));
  await b.close();
  console.log("AI for Everyone: lessons and labs checked.");
})().catch(e => { console.error(e.message); process.exit(1); });
