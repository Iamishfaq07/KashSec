# Source and edition register

28 November 2026. Entries below record sources used in this phase. The master specification's remaining platform candidates and competitive evidence still need individual review before curriculum publication.

| Source | Edition and terms | Supported decision |
|---|---|---|
| [Cloudflare Workers static asset binding](https://developers.cloudflare.com/workers/static-assets/binding/) | Current public developer docs, retrieved 28 November. Linked and paraphrased. | Use the assets directory's `.assetsignore` for publication controls. Verify the effect with local Wrangler rather than an unrestricted development server. REL-01. |
| [Android Developers Auto Backup](https://developer.android.com/identity/data/autobackup) | Public platform developer guide, retrieved 28 November. Reviewed the version-specific XML and manufacturer caveat. Linked and paraphrased. | Cloud backup and device transfer need separate checks. One manifest flag is insufficient evidence. `13-mobile-security/insecure-data-storage`, `mobile-storage`. |
| [Android Developers Keystore](https://developer.android.com/privacy-and-security/keystore) | Public platform developer guide, retrieved 28 November. Linked and paraphrased. | Non-exportable key material and authorized key use are separate boundaries. `13-mobile-security/insecure-data-storage`. |
| [OWASP MASVS-STORAGE-2](https://mas.owasp.org/MASVS/controls/MASVS-STORAGE-2/) | Availability differed by HTTP client. The page returned 200 via curl and 403 via urllib. | Queue a substantive edition and control check before claiming an exact MASVS mapping. |

## Competitive evidence

The public pages below returned HTTP 200 on 28 November 2026. Observations concern the named pages. Product pricing, paid content, and wider reuse rights need separate review. Use original KashSec materials and link to these publishers.

| Publisher and page | Observed on the source page | KashSec implication |
|---|---|---|
| [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-topics) | Topic catalog separates authentication, access control, file upload and business logic. | Preserve the existing path; use topic coverage to identify gaps in safe verification exercises. |
| [HTB Academy](https://academy.hackthebox.com/catalogue/paths) | Separate skills and job-role paths, including SOC Analyst and SOC Analyst Prerequisites. | Link skills to prerequisite lessons before recommending a role's next activity. |
| [TryHackMe](https://tryhackme.com/certifications) | Practical certification catalog includes Security Analyst levels and Windows Incident Responder. | Build multi-step evidence exercises and label the evidence KashSec can actually verify. |
| [pwn.college](https://pwn.college/dojos) | Dojos group getting started, core material, community material and courses. | Keep beginner preparation separate from independent practice while linking them directly. |
| [CyberDefenders](https://cyberdefenders.org/tracks/) | Network, memory and disk forensics skill tracks sit alongside tiered SOC role tracks. | Distinguish evidence sources and task roles in the incident workflow. |
| [The DFIR Report](https://thedfirreport.com/reports/) | Public threat intelligence report index. Article claims and reuse terms need individual review. | Link vetted articles by incident and evidence type before adding offline copies or detailed summaries. |
| [Microsoft Learn](https://learn.microsoft.com/en-us/credentials/certifications/security-operations-analyst/) | The SC-200 credential landing page separates preparation, practice, exam and renewal. | Give learners separate prep and provider links. Check the dated study guide before mapping versioned objectives. |
| [CompTIA Security+ V8](https://www.comptia.org/en-us/certifications/security/v8/) | V8 page shows five domain groups and their V8-only weights. | Keep V8's weight data separate from V7. Individual objective publication remains open. |
| [OffSec OSCP+ guide](https://help.offsec.com/hc/en-us/articles/360040165632-OSCP-Exam-Guide) | Public guide separates exam requirements, information and report submission. | Give original portfolio/report practice a rubric. Recheck the dated scoring transition before editing exam guidance. |

The [SC-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200) was checked on 28 November 2026. The English objectives effective 21 October 2026 publish ranges of 40–45% for environment management, 35–40% for incident response, and 20–25% for hunting. CertLab presents these ranges as provider information. Its local score uses the original starter questions without provider weighting.

CompTIA's V7 and V8 pages were fetched separately. They identify SY0-701 and SY0-801 respectively, with V8 launched on 17 November 2026. OffSec's current exam guide confirms the December 1, 2026 at 08:00 GMT scaled-scoring transition. These checks update the source register. Full objective licensing and version-specific maps still need review.
