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

## Research and study sources checked 28 November 2026

| Source | Scope checked |
|---|---|
| [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html) | Sections 5.2.2.5 and 5.2.2.7 distinguish no-store from unqualified private. Used for the caching lesson and fictional policy fixture. |
| [FIRST CVSS v4.0 specification](https://www.first.org/cvss/v4.0/specification-document), [FIRST EPSS](https://www.first.org/epss/), [CISA KEV data documentation](https://github.com/cisagov/kev-data) | CVSS describes severity, while EPSS estimates exploitation probability within 30 days for a published CVE. CISA's official data repository provides the catalog documentation. The public catalog page returned HTTP 403 in this client, so the lesson links the publisher’s official repository. No live data is mirrored in the triage fixture. |
| [CompTIA V7](https://www.comptia.org/en-us/certifications/security/v7/), [CompTIA V8](https://www.comptia.org/en-us/certifications/security/v8/) | Rechecked separate five-domain lists and weights. The interactive browser distinguishes the two domain views. Mapped links are shared KashSec starter practice with incomplete topic coverage. |
| [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) | DATE events keep an assigned civil day in the exported calendar. Text escaping and UTF-8 content-line folding preserve punctuation and non-ASCII titles. |

The two GitHub and three Cloudflare incident reports were fetched from their publishers and returned 200. Checked publication dates and the specific source claims used in each entry. The Vault links these original sources and provides independently written defensive summaries. It does not mirror the articles or claim general reuse rights. Source attribution, edition/date and correction links remain visible on generated and interactive pages.

The first-wave extension fetched five more firsthand reports from Cloudflare, AWS, GitHub, and Google Cloud. Each returned HTTP 200. The cards cite only claims reviewed in their respective reports. Google's report and Cloudflare's June 2025 report retain distinct provenance. The February 2024 GitHub report has inconsistent timing statements, so its card cites neither disputed duration. The [OpenVEX specification](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md) was checked for product-specific statuses and the justification or impact-statement requirement for not-affected assertions. The new fictional VEX exercise uses no package identifiers from live advisories.

## Certification and case sources checked 28 November 2026

- Microsoft Learn lists nine objective groups in the October 2026 English SC-200 guide. CertLab maps those groups to available KashSec material and names gaps in Defender product practice and tenant configuration. The two-stage sign-in lab uses only the documented equality, conjunction and projection concepts on a synthetic table. It runs a bounded interpreter in the browser. [SC-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200) · [Kusto where operator](https://learn.microsoft.com/en-us/kusto/query/where-operator?view=microsoft-fabric)
- The refreshed Security+ pages identify V7 and V8 separately. The added cache, risk-triage and recovery questions practise shared concepts without equating them to vendor items or edition-specific mastery. [Security+ V7](https://www.comptia.org/en-us/certifications/security/v7/) · [Security+ V8](https://www.comptia.org/en-us/certifications/security/v8/)
- The OffSec guide describes report delivery and evidence requirements. The new handoff and retest activities use independent, fictional records and focus on evidence scope and verification. [OSCP+ exam guide](https://help.offsec.com/hc/en-us/articles/360040165632-OSCP-Exam-Guide)

## Northbridge closure sources checked 30 November 2026

- The Northbridge handoff uses the current NIST incident response publication to distinguish response, recovery validation, and evidence that supports closure. The rollout and collector records are independently written fictional examples. [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- Microsoft Learn lists 54 task bullets under the nine October 2026 SC-200 groups. The CertLab task map paraphrases the bullets and makes the difference between a related conceptual exercise and a provider-specific task explicit. [SC-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200)

## Provider objectives and practice sources checked 30 November 2026

- The reviewed Security+ outlines contain 28 numbered objectives for SY0-701 in document version 5.0 and 27 for SY0-801. The site paraphrases the numbered objectives and links related exercises. The publications supply the detailed sub-bullets. [SY0-701 objectives](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/0f9b974d3b1837fe85ab8e6553f4d623/CompTIA-Security-Plus-SY0-701-Exam-Objectives.pdf) · [SY0-801 official page and outline](https://www.comptia.org/en-us/certifications/security/v8/)
- The ISC2 CC starter follows the provider's September 2026 outline and reproduces its displayed domain weights. The reporting case links OffSec's current documentation and uses pre-collected fictional observations for an original self-review. [ISC2 CC outline](https://www.isc2.org/certifications/cc/cc-certification-exam-outline) · [OffSec reporting requirements](https://help.offsec.com/hc/en-us/articles/360046787731-OSCP-Reporting-Requirements)
- The threat-to-test and custody writeups use original fictional evidence. Their references support the distinction between a recorded risk and a control test, and between a digest match and complete custody. [OWASP Threat Modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) · [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final)

## Network+ and IPv4 forwarding sources checked 8 December 2026

- CompTIA lists N10-009 and the five domain weights used in the plan. Each domain has one starter objective and three original questions. Use the provider outline for the remaining topics. [CompTIA Network+](https://www.comptia.org/en-us/certifications/network/)
- RFC 1812 describes longest-prefix selection for IPv4 forwarding. The original routing case applies it to a fictional table and separates the forwarding decision from reachability and return-path checks. [RFC 1812, section 5.2.4.3](https://www.rfc-editor.org/rfc/rfc1812.html#section-5.2.4.3)
- The routing lesson includes the read-only command for checking the default route on each system. [Linux ip-route manual](https://man7.org/linux/man-pages/man8/ip-route.8.html) · [Apple route manual](https://github.com/apple-oss-distributions/network_cmds/blob/main/route.tproj/route.8)

## External practice source review on 8 December 2026

Each of the 20 linked destinations responded successfully. Entries identify whether the provider offers a hosted exercise, downloadable material, a verification standard or another type of guided activity. Access tiers vary by provider. In the AI section, FinBot supplies a system diagram for a threat model, Lakera supplies deployment guidance, and the MCP specification supplies a security review checklist. [FinBot architecture](https://github.com/GenAI-Security-Project/finbot-ctf/blob/main/docs/architecture.md#system-architecture-diagram) · [Lakera LLM security guide](https://www.lakera.ai/blog/llm-security) · [MCP security best practices](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices)

### No-sign-in browser resources

- The expansion adds one resource per existing topic. Interactive entries include script analysis, Python stepping, assembly viewing, policy decisions, data transformations and Git history. Each activity uses training data or examples supplied by the provider. [ShellCheck](https://www.shellcheck.net/) · [Python Tutor](https://pythontutor.com/visualize.html) · [Compiler Explorer](https://godbolt.org/) · [Rego Playground](https://play.openpolicyagent.org/) · [CyberChef](https://gchq.github.io/CyberChef/) · [Visualizing Git](https://git-school.github.io/visualizing-git/)
- Guided exercises use public provider material for incident response, mobile storage, coordinated reporting, cache behavior, industrial controls, input validation and model evaluation. The free-browser flag applies to the activity described on the card. [NIST incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final) · [Android storage](https://developer.android.com/training/data-storage) · [CERT/CC disclosure guide](https://certcc.github.io/CERT-Guide-to-CVD/) · [MDN cache directives](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control) · [NIST OT guide](https://csrc.nist.gov/pubs/sp/800/82/r3/final) · [JSON Schema guide](https://json-schema.org/learn/getting-started-step-by-step) · [Google classification metrics](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall)
