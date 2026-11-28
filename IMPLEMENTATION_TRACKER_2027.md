# KashSec 2027 implementation tracker

Implementation starts from `main` at `095001e97a0ef947e45a39e01ffabbec841ceeb4`. Local branch `expansion/2027-foundations`. No remote writes or deployment authorized for this release. See [baseline](docs/expansion-2027/baseline.md), [verification](docs/expansion-2027/verification.md), [research](docs/expansion-2027/research.md), [architecture](docs/expansion-2027/architecture.md), and [content plan](docs/expansion-2027/content-plan.md).

| ID | Priority | Specification | Status | Evidence and next action |
|---|---|---|---|---|
| BASE-01 | P0 | Latest source and regression baseline | verified-existing | No commits after reference SHA. Baseline build/data/Studio model and canonical browser suites recorded. |
| REL-01 | P0 | Production asset boundary | implemented | `.assetsignore` denies unknown roots and excludes unshipped answer source. Local Wrangler contract passes. Production change awaits explicit release authorization. |
| REL-02 | P0 | CI script coverage | partial | Seven omitted root suites and the local Workers contract wired in CI. Fixed opaque-frame storage seeding in Studio, search and AI fixture setup. Hosted workflow pending. |
| REL-03 | P0 | Tracked local artifacts, CSP, offline update | partial | Tracked `.wrangler/` served as 404 locally and ignored for new files. Review tracked state before removing it. Fixed fresh worker installation on Cloudflare and verified opened lab offline. Audit script needs before stricter CSP. Full old/new worker transition still open. |
| DISC-01 | P0 | Activity manifest, cross-catalog discovery and navigation | partial | Existing canonical route and search inventory; unify typed descriptors, references and mobile focus. |
| CERT-01 | P0 | Honest formative coverage and scoring | implemented | `studio/model.js` and `studio/ui.js` validate status keys and answer ranges. Unanswered, wrong and correct are distinct. Only objectives with fully correct mapped questions advance to practiced. Self-reported demonstration stays labeled. |
| CERT-02 | P0 | Study scheduling | partial | Existing plans survive; explicit rebuild adds bounded chunks, weekdays, invalid date errors, exact final-day comparison and indivisible overload. Tested in model and browser. Validated mastery exclusions, catch-up and calendar export remain open. |
| CERT-03 | P0 | Version-specific exam preparation and catalog joins | partial | Existing three generic starter tracks and 58 credentials. Review official objective PDFs and effective dates. Add version-specific learner records and connect the existing registry. |
| SKILL-01 | P0 | Career joins and skills | partial | All 24 canonical role IDs covered and checked against `CAREER_ROADMAPS`. Two mobile skills added. Zero and missing-skill states are explicit. Broader 26-path mapping and mastery/evidence model remain open. |
| STATE-01 | P0 | Validated browser state and safe unified backup | partial | Separate existing course, Expert Labs and Studio storage. Audit import/export, conflict and reset contracts before migration. |
| RES-01 | P1 | Research Vault, writeups and source checks | partial | 19 published entries. Nine-platform benchmark and source register started. Next: review article rights and provenance, then build a connected reader and local writeup workflow. |
| LAB-01 | P1 | First wave lessons, labs, tools and expert cases | partial | One net-new graded Studio lab `mobile-storage` and one rewritten lesson `13-mobile-security/insecure-data-storage`. Verified positive, negative, reset/reload and offline flows. Continue with remaining first-wave defensive fixtures, tools and expert cases after duplicate checks. |
| SIM-01 | P1 | CyberCity, SOC, AppSec, Agent Security and risk workflows | partial | Extend existing Northbridge evidence and analyst shift. Validate outcomes and scope on synthetic data. |
| UX-01 | P1 | Personal learning, accessibility, SEO and offline | partial | Keep current entry/reader flows, verify device matrix, add actionable next steps and characterize performance. |
| EVID-01 | P1 | Portfolio, career evidence, contributor tooling | partial | Keep local passport, distinguish evidence levels, add private artifact builder and review tools. |
| BACKEND-01 | P2 | Trusted grading and moderated community | blocked | Needs separate authorization, design review and infrastructure. Current formative and local practice remain usable independently. |
| SCALE-01 | P2 | Expansion counts beyond first release | deferred | Count only net-new reviewed publications and tested activities. |
