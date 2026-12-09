# Verification log

Environment: full-history Git clone, Node 24.22.3, npm 11.19.1, installed Chromium, Python fixture server at port 3000 and Wrangler 4.169.0 in local mode at port 3001. Production access was read-only and limited to asset and redirect checks.

- Baseline `npm ci && npm run build && git diff --exit-code` passed at `095001e` before editing. `npm run test:data` passed 64 checks, and `npm run test:studio` passed. Canonical security, 27 auth navigation and 32 refresh-free navigation checks passed on Chromium.
- Baseline Studio UI exercised its flows but failed on page errors from the test harness's storage seed in sandboxed frames. The fixture change keeps the same error assertion and seeds only the top page.
- `npm exec --yes --package=wrangler@4.169.0 -- wrangler dev --local --ip 127.0.0.1 --port 3001 --persist-to /tmp/kash-2027-wrangler` then `node tests/static-assets.test.js` passed. It checks all generated Studio routes, 12 representative runtime assets/routes and eight exclusions.
- GitHub workflow run `45850487211` was successful at baseline. Changes are local, so hosted CI has not run on them. Firefox, WebKit, live performance, two-user RLS and worker upgrade compatibility are open.

## Local release candidate

| Check | Result |
|---|---|
| `npm run build && git diff --exit-code` | Clean when rebuilt after implementation commit `a863adc3`. 83 generated Studio pages and 718 total sitemap entries. |
| `npm run test:studio` and `npm run test:data` | Passed. 64 integrity checks plus model regressions for fixed-day allocations, leap day/DST, invalid inputs, unanswered work, imported status values, all 24 role IDs and seven mobile fixture decisions. |
| `BASE=http://127.0.0.1:3001 CHROMIUM_PATH=/usr/bin/chromium npm run test:studio-ui` | Passed. Selected weekdays and plans survive reload, invalid edits preserve the prior plan, partial answers remain unanswered. Mobile fixtures pass/fail/reset/reload and existing Studio flows remain usable. |
| `CHROMIUM_PATH=/usr/bin/chromium node tests/static-assets.test.js` | Passed with the local Workers server. All 83 Studio routes, 12 public assets/routes and eight exclusions checked. Fresh service worker installs, warmed mobile lab reloads and grades offline, restores the result, focuses it after keyboard submission and fits 320/390/768/1280/1440 widths. |
| `test:seo`, `test:discovery`, `test:offline`, `test:progress` | Passed. 718 sitemap pages, nine input-escaping cases, seven discovery and ten offline practice cases, two offline pack checks and four progress recovery checks. |
| `test:search`, `test:tasks`, `test:audit`, `test:reader`, `test:path-guides` | Passed. Search model/reliability/abort checks plus 15 basic checks, 21 task checks, 507 lesson render and 50 browser lab route checks, 16 reader plus two note checks, 26 roadmap checks and nine path browser checks. |
| `test:lesson-checks`, `test:expert`, `test:ai-labs`, `test:orbit` | Passed. All 21 lesson checks, six expert cases and local reference suites including drafts/offline/backup checks, three AI labs and two tools, plus 752 Orbit link checks across 25 pages. |
| `test:career-hub`, `test:fuzz` | Passed during baseline verification. Career filter, planner and roadmap flows worked. 84 existing lab/tool inputs remained inert in the fixture checks. |

The aggregate baseline run passed through exam before the search harness reported opaque-frame init errors. The affected Studio, search and AI test setups now seed only the top-level document, and individual reruns passed. The original assertions remain in place. The baseline sequence also covered CVSS, threat studio, 41 smoke checks, 15 lesson resilience checks, 43 UI and 45 navigation-quality checks, planner, investigations, playground, onboarding, flashcards and study review. These results span multiple runs and are not a single final green aggregate run.

Cloudflare diagnosis: the original worker became redundant during installation when both `/` and `/index.html` were in the blocking precache. Wrangler followed `/index.html` to `/`. With the redirect duplicate removed, the worker activated and the offline lab passed. A local integration run also exposed an omitted `/fix-verify/` allowlist exception. The exception is restored and every generated Studio URL is now tested. Production still serves the old release until an authorized deployment. Browser testing here used Chromium. No remote account or production data was changed.

`test:web-labs` initially required the bundled Playwright binary, which this machine did not have. The test now accepts `CHROMIUM_PATH` like the other suites. Rerun passed all five local lab flows and mobile/catalog checks. The 390px mobile result screenshot was captured during the offline Workers test and inspected.

## PR #75 and certification discovery follow-up

- PR #75 merged at `bc2ec348`. The Cloudflare preview and production build checks passed. The live mobile lab returned 200, its service worker returned 200, and the authoring source returned 404. GitHub Actions did not start because of billing. The legacy Vercel integration rejected the branch author for preview deployment.
- The follow-up validates that all CertLab plans map to distinct catalog IDs. The career hub Chromium check covers all three forward links, the focused return to a credential, preservation of its existing status, accurate catalog-only labels, and failure of the optional prep module without disabling catalog search.
- The follow-up also passes 65 data checks, Studio model and browser checks, 27 auth navigation and 32 refresh-free navigation checks, and 718 sitemap page checks. The SC-200 model assertion now verifies the dated provider ranges. This work stays on the follow-up branch.

## Learner backup and Studio storage

- `npm run test:studio` covers the Studio v1 shape, current and older plans, recovery of valid fields, corrupted nested data, unsupported versions, and file bounds. The 65 integrity checks and 718-page SEO suite also pass.
- `BASE=http://127.0.0.1:3000 CHROMIUM_PATH=/usr/bin/chromium npm run test:progress` passed five recovery checks and the full cross-browser transfer. A single file larger than 512 KB restored into three separate stores through their existing pages. Each restore preserved the other stores. A simulated quota error preserved course progress during both import and reset.
- `npm run test:studio-ui` with the same local browser settings passed existing Studio flows and six backup scenarios. These cover exact download, restore and cancel, second-tab changes, invalid/oversized files, raw recovery after repair, future-version protection and locally downloadable edits after a failed save.
- `npm run test:expert` passed the existing main Expert Labs suite, and the standalone Expert backup suite passed in the React preview at port 3010. The first offline run caught a shared module loaded before the service worker controlled the page. Studio and Expert Labs now explicitly warm opened module dependencies. The offline regression waits for the new shared dependency and passes.
- `ASSET_BASE=http://127.0.0.1:3002 CHROMIUM_PATH=/usr/bin/chromium node tests/static-assets.test.js` passed against local Wrangler. The Studio module graph caches and the opened lab remains usable offline. Production and hosted CI were not exercised for this local batch.

## PR #76 and research/study follow-up

- PR #76 merged at `61a5b0e2`. Both Cloudflare builds passed, and the production app serves the full-backup control. GitHub Actions jobs did not start because of account billing. Vercel's legacy preview integration rejected the branch author.
- Local build and Studio unit checks cover the 26 Research Vault entries, 76 discovery routes, current and older learner backups, exact weekday calendars, and both new lab policies. Data integrity passed all 65 checks. The site still has 507 lessons and 50 core browser labs. The two new fixtures live in Studio.
- On Chromium, the research workflow checks lazy search, filters, draft preview/print/Markdown/JSON, saved drafts and cross-tab edits, section backups, two labs through incorrect/correct/reset/reload flows, the Security+ edition choices, and the calendar download. Tested the print view with a generated PDF that excluded the app chrome.
- Local search, progress recovery, canonical navigation, and SEO suites passed. SEO checked 729 sitemap pages. The local Wrangler asset contract passed and confirmed that cached discovery metadata and the Studio lab remain usable offline.

The first-wave extension passed the Studio unit checks and the Research workflow end to end, including the dated featured-case window and VEX lab fail/pass/reload/reset. SEO checked 738 sitemap pages and nine input-escaping cases. All 65 data checks passed. The Wrangler contract again passed, including offline discovery. These were local runs. The production merge is PR #76; the research/study branch remains local.

## Private portfolio and study catch-up

- Chromium checks confirm that portfolio exports start empty, require a fresh review after edits, and include only selected evidence and edited copies. The Markdown renderer and standalone HTML keep supplied markup literal. The PDF print view contains the inspected packet and excludes the surrounding app. Redaction leaves original drafts intact, and both Skill Record downloads include the displayed practice results.
- CertLab browser coverage moves unfinished blocks to the learner's allowed weekdays, warns when they cross the exam date, and preserves quiz results and marked dates after reload. A stale preview cannot replace a newer plan. Model tests check the leap-day calendar, retention of exact workloads and backup round-tripping for the new completion marks.
- Local Wrangler serves all Studio routes and caches the new module. The offline test adds a restored local fixture result to the portfolio after reload. Progress recovery and a three-store backup transfer passed. Data integrity passed 65 checks, SEO checked 738 sitemap pages, and all 15 lesson-load resilience checks passed in Chromium.
- The broader run rendered all 507 lessons and opened all 50 core lab routes. It surfaced a stale review heading in the AppSec vulnerability-prioritization check. The updated target focuses the lesson's comparison of risk signals. Chromium checked all 30 AppSec and AI lesson checks in both frontends, including review focus, keyboard retry and finish-and-continue.

## Certification depth, practice writeups, and unlisted publishing

- Studio checks verified eight additional study objectives and eight original questions across the three existing preparation tracks. The catalog contains 35 Research Vault cards and 15 Studio labs. The bounded query tests cover filter semantics, unsupported syntax, input bounds and backup round-tripping.
- The database migration ran against disposable PostgreSQL. Anonymous and signed-in roles cannot enumerate the tables. The tests checked snapshot validation, owner-only revocation, distinct user sessions, report deduplication, moderator takedown, new link IDs and account-deletion cascades. Chromium HTTP fixtures checked explicit consent and revision, session binding, the public viewer and its provenance, reporting, and revocation. The production Supabase database was left untouched.
- Browser regression checks rendered 507 lessons, opened 50 core lab routes and verified 742 sitemap pages. They also covered 30 lesson checks, canonical routes, 27 auth checks, 32 in-place navigation checks, escaping and three-store progress recovery. Local Wrangler served 107 generated Studio routes and the unindexed public viewer, excluded the migration source, and reopened the offline Skill Record.

## Edition workspaces, connected cases and staged publishing

- CertLab checks verified isolated edition plans, answers and calendar identifiers, with existing records available under Shared practice. An SC-200 map covers all 54 published task bullets. Target-window and formative-exclusion tests include a leap-day start, mixed answers and a validated backup round trip.
- Cross-catalog browser checks used shareable activity filters and opened path recommendations. The repository contains links for all 26 paths. Two connected defensive labs report separate checks in the Northbridge case note. The content audit rendered 507 lessons and opened 50 core lab routes, and SEO verified 746 sitemap URLs.
- Chromium and Firefox both completed the worker-upgrade test from a direct lesson URL. An approved update retired the old shell while preserving saved Markdown, unrelated cache data and the learner's offline notes. Both browsers passed progress recovery and the three-store backup transfer.
- A disposable local integration stack used GoTrue-issued tokens from two different accounts, PostgreSQL policies and real PostgREST calls. It confirmed anonymous reading, denied anonymous publishing and cross-account revocation, accepted an abuse report, and removed anonymous access when the owner revoked the snapshot. Hosted gateway, SMTP and production rollout remain unverified.

## Certification, career practice and account controls

- Verified 28 numbered objectives in the reviewed SY0-701 outline and 27 in SY0-801. The September 2026 ISC2 CC starter has five mapped domains and ten original questions. Security+ and SC-200 each have 24 original questions. Tests follow the edition maps and topic filter.
- Chromium and Firefox exercised the private reporting rubric, role-plan download, and local SHA-256 comparison and evidence decisions. Lab checks now stay separate from new skill marks. The updated AppSec and incident-response lessons link to the two new defensive fixtures and preserve their existing lesson identifiers.
- A browser two-account test covers late merge results and debounced writes. In the local GoTrue and PostgREST test, a stale session and incorrect confirmation could not delete an account. A fresh session deleted only its own cloud progress and portfolio. The browser test verified that the same action leaves local notes in place.
- The clean build and sitemap regression cover 752 pages. The source checker refreshed six official links. Remaining connection or publisher restrictions are recorded for manual review. Runtime cache files were removed from Git while leaving the local files available.

A full regression run reproduced a STRIDE worksheet overwrite between two tabs. Chromium could release the Web Lock before the other tab saw the latest localStorage snapshot. The worksheet now compares and writes its baseline in one IndexedDB transaction. Older localStorage worksheets still open, and the mirror is retained for compatibility. The targeted test passed with two real tabs, a blocked compatibility mirror, both storage mechanisms blocked, and an offline reload.

## Network+ and preview navigation on 8 December 2026

- Confirmed PR #77 is merged as `da3d5c3e` and the ISC2 CC page serves its expected heading in production. The new work starts from GitHub `main` at `2278d576` and retains the AI plans and lesson changes added after that merge.
- `npm run build`, `npm run test:data` and `npm run test:studio` passed. Data integrity passed 70 checks. The Studio suite verified seven preparation tracks, 20 practice labs, 41 research cards, learner-state compatibility and disposable portfolio database access.
- The Chromium workflow opens Network+ from the credential registry, selects N10-009, scores and restores an answer, checks an incorrect routing decision, corrects it and opens the related writeup. At 1440 and 390 pixels, the new pages rendered without horizontal overflow.
- `npm run test:cdn`, `npm run test:path-guides` and `npm run test:seo` passed. They covered 15 lesson resilience cases, nine path-guide browser checks, 818 sitemap URLs and nine input-escaping cases.
- Preview typechecking passed. Preview unit tests passed 255 with four skipped. `npm run test:preview-lessons` tested retry, finish and continue, and the Studio links alongside the render check for all 547 lessons. All ten cross-site Practice and Research links resolve to generated Academy pages.
- Firefox passed the Network+ and routing checks on both runs. The first run timed out opening the existing OSCP+ draft rubric. The unchanged test and a rerun of the expanded test both passed. The timeout did not reproduce.
- All six scripts in `npm run test:studio-ui` passed in Chromium. A rebuild from the committed tree reproduced the generated files with no diff.

## External practice directory

- PR #104 passed the hosted browser test, Firefox workflow, CodeQL and Cloudflare preview build before merging as `7168c024`. [PR #104](https://github.com/Iamishfaq07/KashSec/pull/104)
- The directory test verified 15 topics, 20 distinct HTTPS links, all 27 course paths, and links from the expert case and its filter. Chromium verified the selected topic survives reload, non-JavaScript readers can reach the provider links, and existing learner notes survive navigation.
- Preview typechecking and all five Expert Labs scripts passed. Browser checks also verified that preview links from Labs, the AI path guide and the Expert Labs filter point to the canonical Academy directory with the expected topic.
- Local build, data integrity, Studio, SEO and offline checks passed. The SEO suite verified 819 sitemap URLs.

## Free lab entry points across the lesson catalog

- The generated HTML contains a valid lesson lab link on all 547 pages. Automated checks validate every path mapping and exact lesson override, every new lab’s expected and incorrect inputs, and the absence of a passing result with no answers.
- The Chromium and Firefox workflow checks grading, restores the result after reload and returns to the lesson with existing notes and reading completion preserved. Invalid lesson origins show the general practice entry. The new script runs inside `npm run test:studio-ui`.
- The preview retry and lesson navigation suite passed its free-lab link assertion and rendered all 547 lessons. The existing reader practice suite passed 46 checks. Data integrity, Studio and offline checks passed, and SEO checked 836 sitemap URLs.

## Free external resources from lessons

- Reviewed all 35 provider URLs on 8 December 2026. All returned a successful response. The NIST incident-response landing page returned a transient 503 during the batch check and succeeded on retry. Its official PDF also loaded.
- Chromium verified the no-sign-in filter, its shareable URL, switching topics, clearing the filter, and the link from a Linux lesson. All 547 generated lesson pages link to their path’s filtered directory. The directory remains readable as HTML before its filters load.
- The preview reader opens the same path-filtered destination. Preview typechecking and lesson tests passed, and local SEO verified all 836 sitemap routes.

- PR #105 merged as `31b6af59` after the hosted test job, CodeQL and Cloudflare preview passed. The existing OAuth fixture now grades a fixed registration match instead of evaluating callback URLs with an incomplete prefix comparison. The stored policy choice keys remain compatible. [PR #105](https://github.com/Iamishfaq07/KashSec/pull/105)
- The expanded resource branch passed all eight Studio browser scripts and reproduced its generated files from a clean worktree.

## External lab directory redesign

- Chromium and Firefox checked combined search and filters, shareable URLs, empty results, keyboard focus after clearing, lesson entry links and static access. The light and dark layouts fit 320, 390, 768 and 1440 pixels and resource buttons meet the 44-pixel touch target.
- Data, Studio, preview typechecking and SEO checks passed. The three added browser resources returned successful responses. [RegexOne](https://regexone.com/) · [Chrome DevTools Network](https://developer.chrome.com/docs/devtools/network/) · [NIST Privacy Framework](https://www.nist.gov/privacy-framework)
- One hosted run timed out while waiting for every resource in a new Labs tab to load. The navigation regression now waits for the Labs URL and heading, then still checks that the original tab stays on its existing page. The updated test passed locally.
