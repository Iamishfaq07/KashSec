# 🛡️ KashSec Academy

**A completely free cybersecurity course, from absolute zero to job-ready.**

27 learning paths · 547 sub-lessons · 143 typed-answer practice tasks · 67 interactive labs · 34 browser-based tools · timed mock exams · always free

[![Live Site](https://img.shields.io/badge/live-kashsec.com-EFA43A?style=for-the-badge)](https://kashsec.com/)

## What's new

- **Lighter first load** — the changelog and the About, Contact, Privacy and Terms text moved out of `app.js` into `changelog.js` and `legal.js`, which load only on those pages. Every other page downloads about 20 KB less (compressed) and parses 80 KB less JavaScript.
- **AI Week challenge chain** — a [weekly challenge chain](https://kashsec.com/#/weekly/ai-week) of seven questions spread across all six AI for Everyone modules and its own "AI Week" badge, linked from Daily AI practice and the path's final lesson.
- **Four new AI security CTF challenges** — The Leaky Knowledge Base (cross-tenant RAG leak), The Chatbot That Wrote Script (XSS through model output), Fetch the Unfetchable (SSRF through an agent's URL tool) and Invisible Ink (instructions hidden in invisible Unicode tag characters), each with a flag box. Path 19 now has 29 challenges and 10 AI challenges.
- **AI & CTF progress** — the Progress page now shows your Daily AI streak, AI for Everyone lessons, AI labs completed and CTF flags captured, with links to what to do next. Learners who have started AI for Everyone get a Daily AI reminder on the home page until today's questions are done.
- **CTF challenges now count** — each of the 25 challenge lessons in Path 19 has a flag box. Submitting the right flag earns 5 to 10 points by difficulty, moves your rank, and marks the lesson complete. The printed flag is now behind a spoiler, and the flags also appear on the practice tasks page.
- **Accessibility and speed** — an axe-core scan of 33 pages in light and dark themes now finds no violations: the light-mode Learn AI link and a career-table tag meet AA contrast, and promo boxes no longer create nested landmarks. Lesson pages preload their Markdown and the renderer, and the app loads the renderer in parallel with the lesson text, so lessons finish rendering about 0.3 s sooner on a slow phone connection.
- **Three more AI labs** — [Spot the AI Scam](https://kashsec.com/labs/ai-scamspot.html) (voice clones, deepfakes and AI phishing), [Grounded Answer Builder](https://kashsec.com/labs/ai-grounding.html) (how RAG answers from your notes, and why injected notes are dangerous) and [Bias Detective](https://kashsec.com/labs/ai-bias.html) (measuring and fixing bias in a hiring AI). AI for Everyone now has 17 labs.
- **Daily AI practice** — [three AI questions a day](https://kashsec.com/#/daily/ai) drawn from the AI for Everyone quiz and lesson checks, with its own streak and a 14-day calendar. Linked from the Practice menu, the daily challenge and the path's final lesson.
- **More flashcards** — 16 lessons that had no key terms (Windows hardening, mobile testing, malware analysis and reverse engineering, YARA, API basics, vulnerability prioritisation, AI release gates and others) now end with one, and two AI security lessons whose terms were skipped are now parsed. The glossary and flashcards grow from 1,667 to 1,739 terms.
- **Course content fixes** — six lesson diagrams that showed a syntax error or a literal `\n` now render correctly, and 16 AI security and CTF lessons whose reference list showed a raw `???refs` marker now get the styled reference list. New data-integrity checks keep both from coming back.
- **AI certification study plans** — free starter plans for [AWS Certified AI Practitioner (AIF-C01)](https://kashsec.com/certlab/aws-ai-practitioner/) and [Azure AI Fundamentals (AI-901)](https://kashsec.com/certlab/azure-ai-fundamentals/), with each exam's domain weights, objectives mapped to Path 26 lessons and labs, and 22 original practice questions. A new skill, *Check an AI answer before you trust it*, links them together.
- **Using AI safely in security work** — ten lessons across the Linux, Python, web security, network security, ethical hacking, advanced and career paths now carry a short "Use AI safely here" tip with links back to AI for Everyone. Also fixed a rendering bug where an untitled callout (`:::tip` with no title) showed its text as the label and swallowed the sections after it, affecting 111 lessons.
- **AI for Everyone Track and flashcards** — a guided [AI for Everyone Track](https://kashsec.com/#/track/ai-everyone) (digital basics, all of Path 26, then the first AI security lessons) and a 193-term flashcard deck for Path 26's key terms.
- **New Path 26: AI for Everyone** — a from-zero introduction to AI for students who have never used it: what AI is, how machines learn, how chatbots write, tokens and context windows, hallucinations and the CHECK routine, safe and honest use, and a guided first chat with Claude or ChatGPT. Module 2 teaches prompting from the official Anthropic and OpenAI guides and Anthropic's AI Fluency framework: the six-ingredient recipe, examples and formats, step-by-step reasoning, fixing bad answers, studying with AI and a template toolkit. Module 3 covers Claude step by step, following Anthropic Academy's Claude 101 topics: the model family and apps, Projects and memory, Artifacts, files, web search, Research, connectors and skills, Claude Code, and a first Claude API program. Module 4 covers ChatGPT from OpenAI's help centre and OpenAI Academy topics: GPT models and the app, personalisation, memory and Projects, custom GPTs, search, deep research, Canvas, data analysis, images and agents, Codex, and a first Responses API program compared with Claude's. Eleven hands-on labs (adding Custom GPT Builder and API Compare). Module 5 covers AI agents from Anthropic's agent-building guidance and the MCP docs: the agent loop, tool calling, MCP with a tiny Python server, a complete 50-line Python agent, multi-agent systems and evaluations, and agent safety (prompt injection, the lethal trifecta, least privilege). Module 6 is the capstone: choosing between AI tools fairly, AI in cybersecurity work, building and testing your own AI study assistant (no-code or Python), and free official certificates and next steps. Fourteen hands-on labs in total (adding Agent Loop Simulator, Tool Designer and Capstone Planner) and a 30-question quiz.
- **Career hub** — a rebuilt [certification guide](https://kashsec.com/#/certs) with 58 credentials (search, field, level, cost and path filters, ladders for each field, and a budget planner for the certs you are studying for), a new [free resources hub](https://kashsec.com/#/resources) with 101 courses, labs, AI security tools, references, channels, books, podcasts and communities, and three new career roadmaps (Threat Hunter, Vulnerability Researcher, Security Awareness & Human Risk) with a comparison table across all 24 fields.

- **Certification prep, research vault, skills graph, Northbridge, practice labs, and a local skill record** — open `/certlab/` for Security+, OSCP+, and SC-200 starter plans, `/research/` for attributed source cards, `/skills/` for the connected skills, `/practice/` for graded fixtures, `/foundations/` for ten lesson bridges, `/cybercity/` for one fictional invoice, `/passport/` for a private evidence note, and `/coach/` for offline questions and a glossary. Nothing here is a vendor exam, a public profile, or a live model.

- **Resume expert casework** — Expert Labs shows saved answer/report-draft status, provides keyboard-accessible section and next-case links, and detects when another tab has changed the same saved case. Auto-save pauses in that situation so you can download your current report before inspecting or loading the latest saved version.

- **Expert Labs** — the Labs page now has a separate Expert Labs tab with four evidence-led AppSec and cloud cases: tenant isolation, webhook replay, release-artifact trust, and cloud permission scope. Each includes prerequisites, staged hints, a local Python repair exercise, reasoning review, and evidence/report downloads. Drafts stay in the browser separately from course progress. Open `/expert-labs/`; Python 3.10+ is required for coding, with no extra packages or cloud account. Run `npm run test:expert` and `npm run test:preview-expert` to verify both readers.
- **Find paths and take practice offline** — search path topics, lesson titles, and relevant certifications, combine with level filters, and keep the selection when returning from a roadmap. AppSec ZIPs include the runnable Python exercise and local links. Downloads validate files, show progress, and can be cancelled; browser offline saving also includes the exercise and rejects HTML error pages.
- **Path maps and AppSec practice** — every path now has four connected learning stages, suggested preparation, practical portfolio evidence, and relevant certification options with official provider links and eligibility notes. AppSec grows to 18 lessons with testable requirements, secure code review, and a downloadable, dependency-free Python Fix & Verify lab. Each AppSec lesson has its own optional question, explanation, retry, and review-section link in both readers. Certification plans are shared between each path and the filterable certification planner.
- **Smoother reading** — unfinished lessons offer an optional, device-local saved reading place. Progress follows the lesson text, unopened sidebar paths build their links only when expanded, mobile contents start collapsed, and section links move keyboard focus. Hovering or focusing the next-lesson control warms one Markdown file; data-saving and slow connections skip this. Clipboard failures select the code for manual copying, and notes explain when browser storage could not save them.
- **Start-here learning routes** — choose your experience and interest to preview a short route through existing lessons, experiments, and investigations (`#/start`). Saved routes follow real completion and point to the next unfinished step. Choices are backed up and optionally synced; setting the study-planner focus is a separate action that keeps your daily goal. Return links connect the learning formats back to the route.
- **Beginner Learning Playground** — three guided experiments teach web requests, UTF-8/Base64, and invoice access checks with immediate feedback and small goals. Use touch, mouse, or keyboard, with no timer or penalty for retrying. Open `#/playground` from Home, Course, My Progress, or search. Completed experiments sync with progress; typed messages and demo settings are never saved. Investigation cases also include optional hints, term explanations, and a quick-start guide.
- **Incident Workbench** — investigate three fictional cases with searchable evidence files, saved analyst notes, decision reviews, retries, and downloadable evidence packs and case reports. Open it from Home, Labs, My Progress, or the command palette (`#/investigations`). Casework is included in progress backups and optional cloud sync; cases you open are available offline.
- **Personal study planner** — choose a learning path and a daily lesson goal, see this week's completions in your local time, and open your next unfinished lessons. Saved plans are included in progress backups and support optional cloud sync. Open it from the course page, My Progress, or search (`#/planner`).
- **New advanced path: OT/ICS & Critical Infrastructure Security** — SCADA/ICS fundamentals, industrial protocols (Modbus, DNP3) and why they lack built-in security, the Purdue Model, real-world attacks (Stuxnet, the Ukraine grid attacks, Oldsmar, Triton), practical OT controls, and a full capstone security assessment
- **New advanced path: Zero Trust Architecture** — never trust/always verify, identity as the perimeter, device posture, micro-segmentation, ZTNA vs. VPN, continuous verification, Zero Trust in the cloud, and a practical rollout roadmap capped with a BeyondCorp case study and maturity-assessment capstone
- **New interactive labs**: 4 API Security labs (BOLA/BFLA, GraphQL introspection abuse, mass assignment, rate-limit bypass), 4 AI Red Teaming labs (prompt injection, jailbreak, indirect injection, an agentic-risk defensive exercise), and a guided 3-stage Active Directory Attack Lab (BloodHound recon, Kerberoasting, Golden Ticket)
- **Two new advanced paths**: **API Security** (OWASP API Top 10, BOLA/BFLA, JWT attacks, GraphQL security, capstone lab) and **DevSecOps & AppSec Program** (SAST/DAST/SCA, CI/CD security, secrets & supply chain, threat modeling, building an AppSec program)
- **Tools** — a suite of in-browser security utilities (`/tools/`): encoder/decoder, hash generator, JWT decoder, CVSS 4.0 + 3.1 calculator, subnet calculator, password-strength meter, and a cipher playground. All client-side; nothing leaves the browser.
- **Full-text search** — search now matches the body of every lesson, not just titles. Plus an activity heatmap on your progress page, reading preferences (text size, width, legibility boost), Markdown export of your notes, an interview question bank (`#/interview`), a changelog (`#/changelog`) with RSS feed.
- **Glossary & flashcards** — all 600+ Key Terms from every lesson in one searchable A–Z glossary (`#/glossary`), plus an active-recall flashcard mode (`#/review`) that remembers which terms you already know
- **Better lesson reading** — reading-time estimates, an "On this page" table of contents on longer lessons, one-click copy buttons and syntax highlighting on code blocks
- **Streaks, backups & shortcuts** — a visible day-streak counter, JSON export/import of all your progress (no account needed), quiz "review your last attempt", and keyboard shortcuts (`[` / `]` between lessons, `?` for the cheatsheet)
- **Installable & works offline** — Install KashSec from the browser (or "Add to Home Screen" on mobile). The app shell is saved automatically; lessons you open and paths you explicitly save are available offline. See [Offline / PWA support](#offline--pwa-support) below.
- **Four new beginner-friendly paths**: **Cryptography Fundamentals** (encoding vs. encryption vs. hashing, from zero), **Windows Security Basics** (Path 03's Linux depth, now for Windows), **Cloud Computing Basics** (the foundation Path 16's cloud security assumes), and **Digital Privacy & Personal Security** (your footprint, VPNs, secure messaging, identity theft)
- **Path 17 — Malware & Reverse Engineering**: PE internals, hands-on Ghidra disassembly, dynamic analysis and sandboxing, unpacking/obfuscation, and writing YARA detection rules, capped with a full analysis pipeline lab
- **Path 13 — Mobile App Security**: Android & iOS from the ground up — APK analysis, insecure storage, traffic interception, certificate pinning bypass, and exported component vulnerabilities, capped with a full assessment lab
- **Path 19 — CTF Challenges**: a standalone Capture The Flag zone with 24 self-contained puzzles across Web, API, JWT, Crypto, Forensics, AI, Misc, and Linux privilege escalation, with difficulty tiers and a solution write-up template
- **Progress tracking, bookmarks & notes** on every lesson, plus an interactive roadmap and a personal progress dashboard
- **26 path quizzes + a Final Exam**, with a canvas-drawn **certificate of completion** (PNG download, print-to-PDF, LinkedIn share)
- **14 achievements**, a light/dark **theme toggle**, global **search** (Ctrl/Cmd+K), and "continue where you left off"
- Optional **cloud sync** — sign in to back up progress across devices; the site works fully without it (see [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md))
- **Path 00**: Computer Basics & Security Mindset, now fully expanded for absolute freshers with zero prior exposure
- **Path 20**: Career Prep — resume, portfolio, interviews, and the job search, now fully expanded
- ~30 hands-on lab lessons folded into the existing paths (Linux forensics, JWT attacks, cloud misconfig, threat hunting, LLM red-teaming, and more)

## Quick start
```bash
git clone https://github.com/iamishfaq07/KashSec.git
cd KashSec
npm ci
npm run build
python3 -m http.server 8000
```

Open http://localhost:8000

**Start here →** Path 00 for complete beginners.

## 📁 Project structure

```
KashSec/
├── index.html              # app shell and offline fallback
├── styles.css               # design system (dark · amber · teal)
├── app.js                   # router, markdown renderer, course data
├── generate-prerender.js    # canonical, crawlable lesson and tool pages
├── generate-sw.js           # versioned offline service worker
├── .nojekyll                 # tells GitHub Pages: don't run Jekyll
├── DEPLOY.md                 # full deployment walkthrough
└── course/
    ├── 00-fresher-basics/    # one folder per path
    │   ├── what-is-a-computer.md
    │   └── ...
    ├── 01-introduction/
    └── ...22-devsecops-appsec/
```

## 🗺️ The 27 paths

`00` Computer Basics & Security Mindset · `01` Introduction · `02` Networking · `03` Linux & Operating Systems · `04` Programming & Python · `05` How the Web Works · `06` Cryptography Fundamentals · `07` Windows Security Basics · `08` Cloud Computing Basics · `09` Digital Privacy & Personal Security · `10` Cybersecurity Fundamentals · `11` Web Security & Hacking · `12` Network Security · `13` Mobile App Security · `14` Ethical Hacking · `15` Bug Bounty · `16` Advanced Topics · `17` Malware & Reverse Engineering · `18` AI & AI Security · `19` CTF Challenges · `20` Career Prep · `21` API Security · `22` DevSecOps & AppSec Program · `23` GRC & Compliance · `24` Zero Trust Architecture · `25` OT/ICS & Critical Infrastructure Security · `26` AI for Everyone: Claude, ChatGPT & Agents

## ✍️ Writing a lesson

Lessons are plain Markdown with a few custom blocks the renderer understands:

```md
:::tip
A short, friendly tip.
:::

:::danger Custom title here
Something the reader must not skip.
:::

​```mermaid
flowchart LR
  A --> B
​```

~~~svg Diagram caption
<svg>...</svg>
~~~

???refs
- [OWASP Top 10](https://owasp.org/Top10/) — the industry-standard checklist
???
```

To add a brand-new sub-lesson: drop a `.md` file in the right `course/<path>/` folder and add an entry to the `PATHS` array near the top of `app.js`.

## 🛠️ Tech stack

- **[marked](https://marked.js.org/)** — Markdown → HTML
- **[Mermaid](https://mermaid.js.org/)** — diagrams as code
- **[Supabase](https://supabase.com)** *(optional)* — auth + Postgres for cross-device sync; the site never depends on it being configured
- `npm run build` regenerates crawlable pages, search data, freshness dates, the service worker, and the preview course/quiz/roadmap data. Edit the root course files and `PATHS`/`PATH_GUIDES`/`CERTS` in `app.js`; generated preview copies follow them. When counts change, also run `CHROMIUM_PATH=/path/to/chromium npm run build:og` for the share images. Commit generated files with source changes; CI checks that they match.

## 👋 Contact

KashSec Academy is built and maintained by **Ishfaq** — connect or send feedback on [LinkedIn](https://www.linkedin.com/in/iamishfaq07/).

## 🌐 Deployment

The site auto-deploys to **Cloudflare Workers** from `main`. Generated pages are committed and served as static files at [kashsec.com](https://kashsec.com/). Lesson, lab, and tool links use canonical paths such as `/lesson/03-linux/terminal-basics`. Existing Vercel URLs redirect to their corresponding pages, and the app resolves older `#/lesson/...` links.

Use the [2027 implementation tracker](IMPLEMENTATION_TRACKER_2027.md) to resume release work. The [verification log](docs/expansion-2027/verification.md) gives the local Wrangler command for checking canonical routes, private authoring files and offline startup. New public routes or root assets must have a matching `.assetsignore` exception.


## ☁️ Optional cloud sync

Progress, bookmarks, notes, and quiz scores live in `localStorage` by
default — no account needed, ever. If you want people to be able to
sign in and sync across devices, see [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md)
for a step-by-step guide (free Supabase tier, ~10 minutes). Until it's
configured, the sign-in UI stays hidden and nothing changes.

## 📴 Offline / PWA support

KashSec is an installable Progressive Web App. Its service worker (`sw.js`) caches the app shell at install. Lessons are cached when opened. On any path overview, **Save path for offline use** downloads that path's lessons into the browser cache and reports progress or partial failures. The separate ZIP offline pack is also available there. Canonical lesson links use the cached shell when their individual HTML page has not been saved. Cloud sync and external resources still require a connection.

- **Install it**: most browsers show an install icon in the address bar, or use the install button in the site header (desktop Chrome/Edge, Android). On iOS Safari, use Share → **Add to Home Screen**.
- **Regenerating the precache list**: `sw.js` is generated, not hand-written. After adding, removing, or renaming any path or lesson, run:
  ```bash
  npm run build:sw
  ```
  This reads the `PATHS` array in `app.js` and rewrites `sw.js`'s lesson list to match — commit the regenerated file.
- **Update flow**: when a new version deploys, the site shows a "Refresh" toast instead of silently swapping content under you mid-session.
- Supabase auth/sync calls are never cached and always go straight to the network — sync only ever reflects live, current data.

## 💰 Ads (optional, off by default)

The site can carry Google AdSense ads to help cover costs. Ads are **fully disabled** until configured — no script loads, no ad slot renders, nothing shifts layout. To turn them on:

1. Apply at [adsense.google.com](https://adsense.google.com) with this site and get approved (Google reviews the site first — usually a few days).
2. Open `ads.js` and set `ADS_CONFIG.clientId` to your publisher ID (`ca-pub-...`).
3. Update `/ads.txt` at the repo root with the same publisher ID — Google requires this file to actually pay out on impressions.
4. In the AdSense dashboard, create two manual ad units (one for the lesson sidebar, one for below lesson content) and copy each unit's slot ID into `ADS_CONFIG.slots` in `ads.js`.
5. In the AdSense dashboard under **Privacy & messaging**, enable Google's built-in consent tool. That's the actual GDPR/UK consent requirement for serving ads to EU/UK visitors — it's a dashboard toggle, not code, and works automatically with the loader already in place. Don't build a custom consent banner instead; ad consent has to come from a certified CMP, and Google's own tool already is one.

Placement is deliberately minimal — one slot in the lesson sidebar, one below lesson content — so ads don't get in the way of actually finishing a lesson. Tool pages, labs, quizzes, and the homepage stay ad-free.

## 🤝 Contributing

Found a typo, a broken link, or want to write a missing sub-lesson? PRs are welcome — the whole point of this project is that free security education should keep getting better.

---

<div align="center">

**Learn · Practise · Get hired.**

Free forever, for everyone starting from zero.

</div>

### Search visibility and current AI practice

The homepage and all lesson/lab pages contain useful HTML before JavaScript runs. Shared links use the same canonical paths as the app router. The AI path includes MCP authorization, RAG isolation and release-gate lessons, with two local Python expert cases. Rebuild generated pages after content changes and run `npm run build:og` when lesson counts change. See the [dated research and SEO follow-up](docs/research-2026-10-ai-seo.md) for sources, limitations and the owner's Search Console steps.
