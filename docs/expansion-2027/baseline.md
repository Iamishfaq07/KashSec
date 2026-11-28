# Expansion baseline, 28 November 2026

Fresh full-history checkout of the private `Iamishfaq07/KashSec` repository. Remote `refs/heads/main` and clean local `main` both resolved to `095001e97a0ef947e45a39e01ffabbec841ceeb4`. `095001e..HEAD` is empty. GitHub reported no open PRs and confirmed successful workflow run `45850487211` at the same hash. PR #74 is in this baseline. The reverted PR #57 is outside this release. No applicable `AGENTS.md` was found.

| Surface | Evidence at baseline | Reconciliation |
|---|---|---|
| Learn | `app.js` PATHS, `course/`, `lesson/` | 26 paths and 507 registered lessons. Build and 64 integrity checks pass, including internal lesson links. Shared activity metadata and complete prerequisites remain partial. |
| Practice | `/labs/`, `/practice/`, `/expert-labs/`, `studio/practice.js` | 50 browser labs, 104 typed tasks, 9 separate graded Studio fixtures, 6 expert cases. Mobile storage remains specified in Studio. |
| Career and credentials | `app.js` CAREER_ROADMAPS and CERTS, `/careers/`, `/certlab/` | PR #74 supplies 24 careers, 58 listings, 101 resources, seven ladders and a budget planner per the source-verified inventory. Studio has 21 career mappings and three starter prep tracks with 12 objectives and 12 questions. |
| Research | `/research/`, `studio/model.js` | 19 starters, including four KashSec originals. This is separate from the career resource directory. |
| Professional workflows | `/cybercity/`, `/shift/`, `/fix-verify/`, `/passport/`, `/coach/`, `/foundations/`, `/skills/`, `/start/` | Existing Northbridge desks, six-case shift, local passport, offline coach and 19 starter skills. Workflows and graph breadth are partial. |
| Production | `wrangler.jsonc`, `.assetsignore`, `_headers`, `sw.js`, `preview/` | Root static Workers assets are canonical. React preview is excluded. Read-only GETs returned 200 at `kashsec.com` and 308 from legacy Vercel home and sample lesson to the corresponding `kashsec.com` URL. `tasks-source.js` returned 200 with JavaScript content type on production. |
| State | `app.js`, `sync.js`, `studio/ui.js` | Production course state, optional Supabase sync, and separate Studio storage are existing contracts. Unified backup and conflict handling remain open. |
| Build | `generate-prerender.js`, `generate-studio.js`, `generate-sw.js`, lockfile and CI | Clean rebuild, 80 Studio pages, deterministic generated artifacts at baseline. Prerender calls Studio generation before the service worker and the aggregate build also repeats it afterward. |

The historical Ctrl-click failure was not reproduced. The local canonical suite passed, including 27 auth-navigation and 32 refresh-free checks. Local Studio UI baseline initially failed on page errors from its injected test script attempting to access localStorage inside opaque sandbox frames. The phase-one fixture now seeds only the top-level page. The older product audit remains historical. See [verification](verification.md) for current runs.
