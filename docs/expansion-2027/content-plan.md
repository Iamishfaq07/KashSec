# Content reconciliation and publication register

Local candidate adds one Studio lab, improves one existing lesson and adds two reviewed mobile skill mappings. Production publication awaits explicit authorization. Net-new lessons, Expert Labs, tools, Vault articles and exam versions are all zero. Preserve current stable IDs and review priority overlaps before expanding the catalog.

| Proposed batch | Existing overlap | Review before adding |
|---|---|---|
| Agent security and AI release checks | PRs #70–73, agent and RAG expert cases, AI incident and tool fixtures | Inventory existing activities and add evaluation coverage only where missing. |
| Mobile storage and backup | `13-mobile-security/insecure-data-storage` plus Studio's specified mobile entry | Android sources reviewed, stale claims replaced, `mobile-storage` validates cloud, transfer and session boundaries. iOS platform evidence and native device testing remain open. |
| SOC and query practice | Incident Workbench, Studio shift and existing limited filters | Review subset semantics, add normal traffic and uncertainty cases. |
| AppSec, release trust and cloud IAM | AppSec path, Trust Boundary fixture, existing expert cases | Add evidence traceability and underrepresented requirements. |
| Research Vault | 19 Studio entries and 101 separately curated career resources | Deduplicate canonical URLs and distinguish article, documentation and original exercise. |
| Certifications | 58 catalog credentials, seven ladders and three starter prep tracks | Check provider versions, exact objectives and eligibility for each selected version before producing a new question bank. |


## Research and study batch

- New graded fixtures and skills: `cache-privacy` / `web.cache.response-privacy` and `risk-triage` / `appsec.risk.prioritize`. Both are deterministic decision exercises. Cache protocol conformance, real deployment verification, upstream security feeds and production scanning are outside these fixtures.
- Lesson updates: `05-web-basics/web-caching-basics` and `22-devsecops-appsec/vulnerability-management-and-prioritization`. Existing lesson counts and slugs are preserved.
- Two original fictional cases: `kashsec-cache-privacy-review` and `kashsec-triage-three-signals`. Both link the lesson, practice, evidence limits, closure checks and a private writeup prompt.
- Five external incident reports: `github-october-2018-recovery`, `cloudflare-june-2022-outage`, `cloudflare-2017-cache-cleanup`, `cloudflare-2023-credential-rotation`, and `github-2022-oauth-integrator-advisory`. Local catalog totals 20 external and six original cards. Keep working toward the first-wave 25 external and eight original targets without duplicating reports.
- No tool, expert case, or full new credential track was added in this batch.

### First-wave Vault extension

- Added external reports `cloudflare-kv-june-2025`, `aws-s3-february-2017`, `github-february-2024-queues`, `github-april-2024-changes`, and `google-cloud-june-2025-control-plane`. These are primary reports with link-only summaries. The AWS and Google date-of-publication fields remain blank where the page did not expose a verified publication date.
- Added original `kashsec-vex-per-build` and `kashsec-mobile-restore-gap`. Catalog now meets the first-wave card count (25 external and eight original). Extended long-form treatment and peer review are open.
- Added `vex-evidence-review` and its skill `appsec.supply.vex-evidence`. Linked the existing SBOM lesson to the new fictional evidence exercise. Actual SBOM ingestion or signature verification is out of scope for this exercise.
- The initial dated case-of-the-week queue covers two weeks. The site omits the feature after the last reviewed window until another case is scheduled.

### Certification depth and companion writeups

- Security+ adds three shared objectives and four original questions on cache privacy, evidence-based triage and recovery. SC-200 adds three objectives, four original questions and nine source-mapped groups with explicit coverage gaps. OSCP+ adds an evidence handoff and a two-sided retest objective using synthetic records.
- The sign-in hunt and evidence handoff labs each have a source-linked original writeup. Learners can read the case, run the checks, and save a private note using the existing templates.

### Network+ foundations

- Added an N10-009 starter to the existing Network+ registry entry. It covers five introductory objectives with 15 original questions and reuses edition-aware plans and learner progress.
- Added the `route-change-review` fixture, `kashsec-route-change-review` writeup, and two new skill cards. Updated the existing routing lesson while retaining its slug.
- The Network+ objective-by-objective map, larger question bank and advanced networking activities remain open.

### Free practice from every lesson

- Added 16 original four-minute scenarios to the existing Studio lab catalog. Cases cover sharing, file access, Python records, routing and cloud basics, assessment scope, static triage, evidence, AI verification and OT handoffs.
- All 547 lessons link to a suggested lab from one of the 27 learning paths. Exact lesson matches take precedence when mapped. Suggested labs are reusable across lessons and browser scoring uses the existing Studio save.

### Expanded free external practice

- Added 15 external resources, bringing the directory to 35. The 24 activities labeled free in browser can be started without installing software or signing in. Every path maps to a topic with at least one such activity.
- Lesson readers link to their prefiltered external resources next to the local lab. The topic and browser selection are shareable as URL parameters.
