# KashSec 2027 implementation tracker

Implementation starts from `main` at `095001e97a0ef947e45a39e01ffabbec841ceeb4`. Local branch `expansion/2027-foundations`. No remote writes or deployment authorized for this release. See [baseline](docs/expansion-2027/baseline.md), [verification](docs/expansion-2027/verification.md), [research](docs/expansion-2027/research.md), [architecture](docs/expansion-2027/architecture.md), and [content plan](docs/expansion-2027/content-plan.md).

| ID | Priority | Specification | Status | Evidence and next action |
|---|---|---|---|---|
| BASE-01 | P0 | Latest source and regression baseline | verified-existing | No commits after reference SHA. Baseline build/data/Studio model and canonical browser suites recorded. |
| REL-01 | P0 | Production asset boundary | implemented | `.assetsignore` denies unknown roots and excludes unshipped answer source. Local Wrangler contract passes. Production change awaits explicit release authorization. |
| REL-02 | P0 | CI script coverage | partial | Seven omitted root browser suites wired in a separate matrix. Hosted workflow pending; local results in verification. |
| REL-03 | P0 | Tracked local artifacts, CSP, offline update | partial | Tracked `.wrangler/` served as 404 locally and ignored for new files. Review tracked state before removing it. Audit first-party and third-party script needs before enforcing stricter CSP. Test old/new worker transitions. |
| DISC-01 | P0 | Activity manifest, cross-catalog discovery and navigation | partial | Existing canonical route and search inventory; unify typed descriptors, references and mobile focus. |
| CERT-01 | P0 | Honest formative coverage and scoring | partial | Starter tracks shipped. Correct unanswered, imported status and manual versus graded evidence semantics. |
| CERT-02 | P0 | Study scheduling and independent exam versions | partial | Existing plan form. Add bounded allocation, available weekdays and civil-date edge tests. Verify official objectives before publishing version maps. Integrate credential registry and planner without changing IDs. |
| SKILL-01 | P0 | Career joins and skills | partial | 21 Studio mappings versus 24 roles. Add canonical joins, safe zero-state, mobile mappings and graph coverage tests. |
| STATE-01 | P0 | Validated browser state and safe unified backup | partial | Separate existing course, Expert Labs and Studio storage. Audit import/export, conflict and reset contracts before migration. |
| RES-01 | P1 | Research Vault, writeups and source checks | partial | 19 published entries. Review dates/license, add editorial schema, actual writeups and local writing workflow. |
| LAB-01 | P1 | First wave lessons, labs, tools and expert cases | partial | Dedupe existing features and review sources before adding defensive fixtures. No new case counted in the baseline. |
| SIM-01 | P1 | CyberCity, SOC, AppSec, Agent Security and risk workflows | partial | Extend existing Northbridge evidence and analyst shift. Validate outcomes and scope on synthetic data. |
| UX-01 | P1 | Personal learning, accessibility, SEO and offline | partial | Keep current entry/reader flows, verify device matrix, add actionable next steps and characterize performance. |
| EVID-01 | P1 | Portfolio, career evidence, contributor tooling | partial | Keep local passport, distinguish evidence levels, add private artifact builder and review tools. |
| BACKEND-01 | P2 | Trusted grading and moderated community | blocked | Needs separate authorization, design review and infrastructure. Current formative and local practice remain usable independently. |
| SCALE-01 | P2 | Expansion counts beyond first release | deferred | Count only net-new reviewed publications and tested activities. |
