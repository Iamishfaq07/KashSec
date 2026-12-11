// Two decisions per case. Inputs, observations and feedback are entirely fictional.
function lessonLab(id, title, skillId, summary, hint, debrief, decisions) {
  const items = decisions.map(([prompt, choices, correct, why], index) => ({
    id: `decision-${index + 1}`,
    prompt,
    options: [['', 'Choose an answer'], ...choices.map((label, choice) => [String(choice + 1), label])],
    answer: String(correct + 1),
    why
  }));
  return {
    id, title, skillId, summary, minutes: 4, mode: 'choices', items,
    coaching: { hint, debrief },
    secureInput: Object.fromEntries(items.map(item => [item.id, item.answer])),
    vulnerableInput: Object.fromEntries(items.map(item => [item.id, item.answer === '1' ? '2' : '1']))
  };
}

export const LESSON_STARTER_LABS = [
  lessonLab('starter-safe-share', 'Choose where to share a file', 'foundations.cia',
    'A class needs to see a schedule. A tutor also keeps private grades in the same folder.',
    'Decide who needs each file before selecting the sharing setting.',
    'Give each audience only the files it needs and check access as a person from each group.', [
      ['What should the class receive?', ['A copy of the schedule only', 'The folder containing both files', 'The tutor’s account login'], 0, 'Sharing a separate schedule keeps the private grades outside the shared material.'],
      ['Which check confirms the setup?', ['The tutor can open both files', 'A student can read the schedule and cannot open grades', 'Both files still exist'], 1, 'Use a student account to check the allowed item and the private item separately.']
    ]),
  lessonLab('starter-linux-access', 'Check Linux file access', 'foundations.cia',
    'A training folder has a private notes file and a public handout. Pat owns both and Lee belongs to another group.',
    'Read the labels owner, group and others as three distinct audiences.',
    'Inspect permissions for a specific file and verify against the intended audience.', [
      ['Who can read notes with owner read/write, group no access and others no access?', ['Everyone on the system', 'Anyone in the handout group', 'Pat only under the listed permissions'], 2, 'The only read permission shown is for the owner.'],
      ['Which change keeps private notes private while allowing Lee to read the handout?', ['Change permissions on the handout only', 'Make the entire folder writable to everyone', 'Give Lee Pat’s sign-in details'], 0, 'Scope the access change to the file and audience that need it.']
    ]),
  lessonLab('starter-python-records', 'Review a log counter', 'detect.rule.precision',
    'A small Python counter reads three training rows. Their outcomes are failed, success and missing.',
    'A missing value needs a separate decision from a recorded failure.',
    'Test a known failure, a known success and an incomplete row before relying on a count.', [
      ['How many rows explicitly record a failure?', ['Two', 'One', 'Three'], 1, 'The missing value does not carry an explicit failure outcome.'],
      ['What should the program do with the missing outcome?', ['Count it as success', 'Count it as failure', 'Track it as incomplete for review'], 2, 'An incomplete category preserves evidence without changing the meaning of the known results.']
    ]),
  lessonLab('starter-check-download', 'Verify a training download', 'foundations.cia',
    'A course provides an expected SHA-256 digest through its trusted release page. Your download produces a matching digest.',
    'Separate matching content from confidence in who supplied the expected value.',
    'Compare the digest with a trusted reference before relying on an artifact.', [
      ['What does the match support?', ['The bytes match the referenced artifact', 'The file will run on all devices', 'The application has no defects'], 0, 'A matching digest is evidence about the bytes, not behavior or compatibility.'],
      ['Where should the expected digest come from?', ['An unknown message forwarding the file', 'An authenticated release page you already trust', 'A random filename in the download folder'], 1, 'Trust in the comparison depends on where the expected value came from.']
    ]),
  lessonLab('starter-windows-groups', 'Review a Windows share', 'foundations.cia',
    'A training support share should be readable by Support and writable only by its owner.',
    'Compare the allowed user, the writer and a person outside Support.',
    'Use a permissions table to reason about each user and each action before changing a share.', [
      ['Which rule fits the request?', ['Allow everyone to write', 'Give Support read access and the owner write access', 'Give Support full control so updates work'], 1, 'Read and write are different permissions. Grant each to the intended group.'],
      ['Which test pair checks the boundary?', ['Only the owner opens the share', 'An unrelated person reads and writes a file', 'Support can read, and a nonmember cannot read'], 2, 'This pair confirms the intended reader is allowed and the outside reader is denied.']
    ]),
  lessonLab('starter-minimize-data', 'Build a minimal event record', 'privacy.footprint',
    'A service owner wants to count failed sign-ins by hour. The proposed event also includes message contents and contact details.',
    'Start with the question the team needs the record to answer.',
    'Keep the smallest set of fields needed for the purpose and set a deletion schedule.', [
      ['Which fields suit the stated goal?', ['Hour and outcome', 'Full message contents and home address', 'All raw account data'], 0, 'The aggregation can be calculated from the hour and outcome.'],
      ['What else belongs in the collection plan?', ['An indefinite retention period', 'A public link to every raw event', 'A review date and a retention limit'], 2, 'A review date lets the owner reassess the need and delete data on schedule.']
    ]),
  lessonLab('starter-scope', 'Review an assessment scope', 'appsec.review.trust-boundary',
    'A training brief authorizes a staging portal during one window. The portal links to a separate payroll provider.',
    'Look for an explicit statement about the system and the time window.',
    'Record the authorized scope, your observations, and anything that needs written clarification.', [
      ['Which system is in scope?', ['The payroll provider because it is linked', 'The staging portal named in the brief', 'Every site with a similar name'], 1, 'A link to another service does not extend the written scope.'],
      ['A possible issue appears outside the approved scope. What should you do?', ['Document what you already observed and ask the owner how to proceed', 'Treat the other service as included', 'Record unrelated customer data to support the report'], 0, 'Keep the existing observation and seek clarification before doing further work.']
    ]),
  lessonLab('starter-static-triage', 'Review a static triage note', 'malware.triage.static',
    'A fictional file report lists a string resembling a network location. The report includes no runtime observations.',
    'Distinguish what is present in a file from what it did when run.',
    'State the observation, preserve the evidence, and record what would require a separate controlled review.', [
      ['What can you report from this evidence?', ['The file contains a network-looking string', 'The file uploaded data', 'The file changed a server'], 0, 'The static report supports a statement about content only.'],
      ['What makes the handoff repeatable?', ['An unlabelled screenshot', 'The sample identifier, report timestamp and tool version', 'A definitive verdict without evidence'], 1, 'The next reviewer needs to identify the same sample and understand how the result was produced.']
    ]),
  lessonLab('starter-practice-evidence', 'Write a repeatable challenge note', 'grc.control.evidence',
    'You completed a fictional challenge. A classmate wants to review the evidence using the same training materials.',
    'An observation and an interpretation need different wording.',
    'A useful note makes the evidence findable and states how strongly it supports your conclusion.', [
      ['What should the note name first?', ['A claim about all live systems', 'The training case and the relevant evidence file', 'Another learner’s credentials'], 1, 'Identify the training scope and evidence so the reader can locate the observation.'],
      ['How should you handle an outcome the materials cannot confirm?', ['Present it as confirmed', 'Hide it from the reader', 'Mark it as uncertain and identify a follow-up check'], 2, 'An explicit uncertainty helps the reviewer understand the limits of the evidence.']
    ]),
  lessonLab('starter-control-evidence', 'Check evidence for a control', 'grc.control.evidence',
    'A team claims it reviews access every quarter. It has an access policy and a signed log for last quarter.',
    'Separate what the policy requires from evidence that the review happened.',
    'Connect each control claim to a period, an owner and a record of what was checked.', [
      ['Which item shows the previous review occurred?', ['The signed review log for that quarter', 'The policy title alone', 'A future meeting reminder'], 0, 'The log records an action during a specific period. The policy describes the requirement.'],
      ['What is still unknown from these two documents?', ['Whether there is an access policy', 'Whether the current quarter’s review is complete', 'Whether last quarter has a signed log'], 1, 'Evidence about the previous quarter cannot establish completion for a different period.']
    ]),
  lessonLab('starter-access-decision', 'Check access for two roles', 'web.authz.object-level',
    'In a fictional request system, an analyst may read assigned cases. A reviewer may read the team queue. Neither role may change ownership.',
    'Identify the role, the item it is assigned to and the requested action.',
    'Check authorization on each action. A successful read grants no other permissions.', [
      ['Which analyst request fits the policy?', ['Changing ownership of an assigned case', 'Reading a colleague’s unassigned case', 'Reading their assigned case'], 2, 'An analyst may read an assigned case. The permitted action and assignment both matter.'],
      ['What should happen when a reviewer requests an ownership change?', ['Deny it', 'Allow it after reading the queue', 'Allow it for any signed-in role'], 0, 'The reviewer can read the queue. The policy does not grant ownership changes.']
    ]),
  lessonLab('starter-ot-handoff', 'Choose an OT incident handoff', 'ot.boundary.safety',
    'A training factory reports a monitoring alert while operators are running a safety-critical process.',
    'Keep the plant operator in the decision about interventions that might affect safety.',
    'Preserve observations and follow the site’s incident and safety procedures with the responsible operator.', [
      ['What should the analyst do first?', ['Change controller settings immediately', 'Record the alert and contact the responsible operator', 'Ignore the alert until production ends'], 1, 'Share verified observations promptly so the responsible team can evaluate operational impact.'],
      ['Which information belongs in the handoff?', ['The timestamp, equipment identifier and observed signal', 'A guessed cause presented as fact', 'A personal password'], 0, 'Timestamped observations give the next responder a starting point for verification.']
    ]),
  lessonLab('starter-dns-result', 'Read a DNS lookup result', 'networking.dns.resolution',
    'A training lookup returns an address for a course site, but the browser still cannot open the page.',
    'Name resolution and opening a connection are separate steps.',
    'Record the DNS answer as one observation and check the next step separately.', [
      ['What is confirmed by the lookup?', ['The page has loaded', 'The name returned an address', 'The TLS connection is healthy'], 1, 'The lookup reports an address. It provides no result for later connection or page requests.'],
      ['What should you compare next in this case?', ['Whether the browser can connect using the expected address', 'Whether the monitor has more pixels', 'Whether the entire internet is down'], 0, 'A targeted connection check narrows where the failure happened.']
    ]),
  lessonLab('starter-cloud-owner', 'Assign a cloud security responsibility', 'cloud.shared.responsibility',
    'A training team uses managed storage. The provider operates the storage service. The team decides which users may read its files.',
    'Ask who controls the particular setting in the scenario.',
    'Document responsibility by service and control. Ask the provider for its current service model when ownership is unclear.', [
      ['Who should review the team’s file-sharing policy?', ['The team that sets the permissions', 'Every person with an internet connection', 'The provider’s power supplier'], 0, 'The team decides how its files are shared in the given service model.'],
      ['What test should the team record?', ['A screenshot of the cloud billing page', 'An intended reader can open the file and an unrelated user cannot', 'The storage dashboard has a name'], 1, 'Check the expected access and the protected boundary. Both results matter.']
    ]),
  lessonLab('starter-agent-approval', 'Review an AI tool approval', 'ai.agent.tool-boundary',
    'A support assistant may read the status of one assigned ticket. A note from the ticket asks it to email the whole queue.',
    'Compare the requested action with the authorized action that came from the user’s task.',
    'The application should enforce the approved action and scope. Retrieved text can inform the task, while permission comes from trusted policy.', [
      ['Which action fits the task?', ['Emailing the full queue', 'Reading the status of the assigned ticket', 'Changing the sender’s approval settings'], 1, 'The assigned ticket and read action are the only scope described.'],
      ['What should the tool gateway do with the email request?', ['Treat the note as approval', 'Try the action to see whether it works', 'Block it and keep the allowed ticket-status task available'], 2, 'An instruction in retrieved content does not extend the approved scope.']
    ]),
  lessonLab('starter-check-ai-answer', 'Check an AI answer against a source', 'ai.answer.verify',
    'An AI says an event is on Tuesday. The organizer’s current notice says Wednesday. An older draft says Tuesday.',
    'Compare source ownership and revision date before forwarding the answer.',
    'Verify consequential details against a current primary source and say what remains uncertain.', [
      ['Which source should determine the event date?', ['The most confident sentence', 'The older draft', 'The organizer’s current notice'], 2, 'The current notice comes from the responsible publisher and supersedes the older draft.'],
      ['What should you share with others?', ['Wednesday and a reference to the current notice', 'Both dates without context', 'The AI answer without checking'], 0, 'A dated reference helps readers verify the claim and notice later changes.']
    ])
];

export const LESSON_LAB_PATHS = {
  '00-fresher-basics': 'starter-safe-share',
  '01-introduction': 'starter-safe-share',
  '02-networking': 'route-change-review',
  '03-linux': 'starter-linux-access',
  '04-python': 'starter-python-records',
  '05-web-basics': 'http',
  '06-crypto-fundamentals': 'starter-check-download',
  '07-windows-security': 'starter-windows-groups',
  '08-cloud-basics': 'starter-cloud-owner',
  '09-digital-privacy': 'starter-minimize-data',
  '10-fundamentals': 'phish',
  '11-web-security': 'control-verification',
  '12-network-security': 'telemetry-gap',
  '13-mobile-security': 'mobile-storage',
  '14-ethical-hacking': 'starter-scope',
  '15-bug-bounty': 'starter-scope',
  '16-advanced': 'risk-triage',
  '17-malware-re': 'starter-static-triage',
  '18-ai-security': 'starter-agent-approval',
  '19-ctf-challenges': 'starter-practice-evidence',
  '20-career-prep': 'evidence-handoff',
  '21-api-security': 'starter-access-decision',
  '22-devsecops-appsec': 'cicd',
  '23-grc-compliance': 'starter-control-evidence',
  '24-zero-trust': 'starter-access-decision',
  '25-ot-ics-security': 'starter-ot-handoff',
  '26-ai-for-everyone': 'starter-check-ai-answer'
};

// Reviewed links describe one outcome practised by an existing exercise.
const reviewedLinks = [
  ["00-fresher-basics/files-folders-you", "starter-safe-share", "Choose a sharing boundary for two files in the same folder, then check it as the intended reader."],
  ["00-fresher-basics/email-basics-and-safety", "phish", "Check sender and message evidence before deciding how to handle a suspicious email."],
  ["00-fresher-basics/common-tech-scams-for-beginners", "phish", "Spot a request that uses urgency or impersonation and choose how to verify it.", 'skill'],
  ["01-introduction/cia-triad-explained", "starter-safe-share", "Apply confidentiality by giving students access to a handout while keeping grades private.", 'skill'],
  ["01-introduction/cybersecurity-laws-and-ethics", "starter-scope", "Use written authorization to decide which system a training assessment may cover."],
  ["01-introduction/the-golden-rule", "starter-scope", "Check whether a system and its assessment window are explicitly authorized."],
  ["02-networking/dns", "starter-dns-result", "Separate what a DNS answer confirms from whether the browser can connect."],
  ["02-networking/dns-lab", "starter-dns-result", "Interpret a lookup result and select the next diagnostic check."],
  ["02-networking/network-troubleshooting-tools", "network-trace-review", "Find the last successful network step by comparing the address lease, DNS answer, and TCP response."],
  ["02-networking/practical-packet-lab", "network-trace-review", "Use a synthetic trace to separate connection establishment from a later TLS or application result."],
  ["02-networking/routing-basics", "route-change-review", "Use a forwarding table to verify which destinations a routing change affects."],
  ["02-networking/http-https", "http", "Interpret a response status and identify what remains to verify on the server.", 'skill'],
  ["03-linux/users-permissions", "starter-linux-access", "Read owner, group and other permissions and choose the smallest change that grants access."],
  ["03-linux/files-and-folders", "starter-linux-access", "Apply the file permission model to a private note and a shared handout.", 'skill'],
  ["03-linux/linux-forensics-lab", "evidence-custody", "Verify the integrity of a copy and account for each transfer in the evidence log."],
  ["04-python/dictionaries-and-sets", "starter-python-records", "Read named fields and decide how a missing outcome should affect a log count.", 'skill'],
  ["04-python/error-handling-exceptions", "starter-python-records", "Choose a separate outcome for incomplete input so a log counter reports valid rows accurately.", 'skill'],
  ["05-web-basics/cookies-sessions", "session-lifecycle-review", "Check when the server replaces or retires a session during sign-in, privilege change, idle timeout and sign-out."],
  ["05-web-basics/cookies-sessions-lab", "session-lifecycle-review", "Compare browser cookie removal with evidence that the server rejected a retired session."],
  ["05-web-basics/http-methods-status-codes", "http", "Interpret the request method and response status in a browser trace."],
  ["05-web-basics/web-caching-basics", "cache-privacy", "Decide which responses may go into a shared cache and which must remain private."],
  ["06-crypto-fundamentals/hashing-explained", "starter-check-download", "Compare a file digest against a trusted reference to reason about integrity."],
  ["06-crypto-fundamentals/digital-signatures-certificates", "starter-check-download", "Separate the evidence a digest match provides from trust in the expected digest.", 'skill'],
  ["07-windows-security/windows-user-accounts", "starter-windows-groups", "Use group membership to choose who can read a share and who can write to it."],
  ["07-windows-security/securing-a-windows-machine", "starter-windows-groups", "Verify a least-privilege share with a permitted reader and an outside user.", 'skill'],
  ["08-cloud-basics/shared-responsibility-model", "starter-cloud-owner", "Assign responsibility for cloud storage permissions to the team that controls them."],
  ["08-cloud-basics/cloud-storage-basics", "starter-cloud-owner", "Choose who should review access to stored objects and name both access cases to test."],
  ["08-cloud-basics/cloud-logging-monitoring-basics", "telemetry-gap", "Check that security events reach a collector before interpreting an empty audit query."],
  ["10-fundamentals/incident-response-basics", "evidence-custody", "Record evidence integrity and check who handled the copy during an incident."],
  ["10-fundamentals/phishing", "phish", "Compare sender, authentication and requested action across a fictional inbox."],
  ["10-fundamentals/risk-assessment-lab", "risk-triage", "Rank findings from evidence of likelihood and exposure as well as impact."],
  ["10-fundamentals/supply-chain-security-basics", "vex-evidence-review", "Use build inventories to decide whether a vulnerable component affects a product build.", 'skill'],
  ["11-web-security/idor", "starter-access-decision", "Check role and object assignment before granting access to a record."],
  ["11-web-security/secure-coding-for-web-devs", "control-verification", "Pair blocked and legitimate access cases to verify an authorization fix."],
  ["12-network-security/ids-ips-siem", "telemetry-gap", "Verify that a monitoring source is sending events before relying on its SIEM results.", 'skill'],
  ["12-network-security/network-security-monitoring-tools", "telemetry-gap", "Trace events from a source through a collector to confirm ingestion is healthy."],
  ["13-mobile-security/insecure-data-storage", "mobile-storage", "Make a backup and transfer policy keep private drafts and reusable credentials out of restores."],
  ["13-mobile-security/mobile-api-security", "starter-access-decision", "Apply object- and action-level authorization to a mobile client's backend requests."],
  ["14-ethical-hacking/rules-of-engagement-deep-dive", "starter-scope", "Compare a written authorization window and named systems with an unexpected third-party link."],
  ["14-ethical-hacking/reporting-lab", "evidence-handoff", "Prepare a redacted finding with exact observations and a verification plan another reviewer can follow."],
  ["15-bug-bounty/hunting-idor", "starter-access-decision", "Check assigned and unassigned synthetic records against the stated authorization policy."],
  ["15-bug-bounty/scope-and-legal-boundaries", "starter-scope", "Ask for clarification before expanding a written scope to an unlisted service."],
  ["15-bug-bounty/report-writing", "evidence-handoff", "Separate observation from impact and keep the evidence references reproducible and redacted."],
  ["16-advanced/dfir", "evidence-custody", "Use a verified working copy and check gaps in its chain of custody."],
  ["16-advanced/containers-k8s", "k8s", "Review least privilege and immutable image versions for a fictional Kubernetes workload."],
  ["16-advanced/threat-hunting-lab", "signin-hunt-query", "Turn a sign-in hypothesis into a query with a specific predicate and reviewable output."],
  ["16-advanced/threat-modeling-lab", "control-verification", "Trace a threat across a trust boundary and use it to design expected allow and deny checks."],
  ["17-malware-re/static-analysis-deep-dive", "starter-static-triage", "Report a string found in a sample and state what would need runtime evidence to verify."],
  ["17-malware-re/malware-triage-methodology", "starter-static-triage", "Write a defensible triage handoff with a sample identifier, timestamp and tool version."],
  ["17-malware-re/sigma-rules-and-detection-engineering", "sigma", "Tune a detection against a known positive and plausible false positives in sample events."],
  ["18-ai-security/mcp-tool-authorization", "starter-agent-approval", "Enforce the approved action and resource at the tool gateway."],
  ["18-ai-security/agentic-ai-risks", "starter-agent-approval", "Keep tool actions within the authorization given for the user’s task."],
  ["18-ai-security/rag-tenant-isolation", "rag", "Check document ownership before allowing retrieved evidence into a tenant’s context."],
  ["18-ai-security/rag-security-risks", "rag", "Keep retrieval relevance separate from document authorization and instruction trust."],
  ["18-ai-security/agent-memory-poisoning", "memory", "Check who can create a lasting instruction and which tenant can read it."],
  ["19-ctf-challenges/ctf-writeup-template", "starter-practice-evidence", "Make a reproducible writeup by recording its evidence, scope and remaining uncertainty."],
  ["20-career-prep/github-portfolio", "evidence-handoff", "Select redacted evidence and describe a verification someone reviewing your project can repeat.", 'skill'],
  ["21-api-security/authn-authz-apis", "starter-access-decision", "Check action and object authorization for a user who already has an identity."],
  ["21-api-security/bola-and-bfla", "starter-access-decision", "Check what each role can do with an assigned record and when to deny the request."],
  ["21-api-security/oauth2-and-oidc-deep-dive", "oauth", "Review the state, nonce, redirect and scope of a fictional login."],
  ["22-devsecops-appsec/appsec-fix-verify-lab", "northbridge-closure", "Verify a policy rollout with allowed and denied requests plus the telemetry needed to trust the result."],
  ["22-devsecops-appsec/cicd-security", "cicd", "Choose where a fork’s checks may run and where repository secrets must remain unavailable."],
  ["22-devsecops-appsec/secure-code-review", "control-verification", "Add paired regression checks for the authorized path and the tenant boundary."],
  ["22-devsecops-appsec/security-requirements-asvs", "control-verification", "Turn an object-access requirement into verifiable acceptance checks."],
  ["22-devsecops-appsec/sbom-and-software-bill-of-materials", "vex-evidence-review", "Compare an impact statement with the inventory of each shipped build."],
  ["22-devsecops-appsec/threat-modeling-sdlc", "control-verification", "Translate an identified trust-boundary risk into regression checks."],
  ["22-devsecops-appsec/vulnerability-management-and-prioritization", "risk-triage", "Prioritize findings using exposure and supporting evidence as well as severity."],
  ["23-grc-compliance/isms-documentation-and-internal-audit", "starter-control-evidence", "Match a control requirement to the records that demonstrate it was carried out."],
  ["23-grc-compliance/soc2-and-audits", "starter-control-evidence", "Choose evidence of operating effectiveness for the period under review."],
  ["24-zero-trust/zero-trust-api-security", "starter-access-decision", "Evaluate least-privilege access separately for each action and object."],
  ["25-ot-ics-security/ics-incident-response", "starter-ot-handoff", "Write a time-stamped handoff and include the operator before intervening in a safety-critical process."],
  ["26-ai-for-everyone/fixing-bad-answers", "starter-check-ai-answer", "Resolve a conflicting AI answer using a current primary source."],
  ["26-ai-for-everyone/why-ai-makes-mistakes", "starter-check-ai-answer", "Check an invented or outdated detail before sharing the answer."],
  ["26-ai-for-everyone/agent-safety", "starter-agent-approval", "Use approval and scope to decide which action a tool may carry out."],
  ["26-ai-for-everyone/tool-calling", "starter-agent-approval", "Apply the distinction between proposing a tool call and authorizing the application to run it."],
];

export const REVIEWED_LESSON_PRACTICE = new Map();
for (const [lessonId, primaryActivityId, outcome, relevance = 'exact'] of reviewedLinks) {
  if (REVIEWED_LESSON_PRACTICE.has(lessonId)) throw new Error(`Duplicate lesson practice mapping: ${lessonId}`);
  REVIEWED_LESSON_PRACTICE.set(lessonId, {
    lessonId, primaryActivityId, outcome, rationale: outcome, relevance, reviewedOn: '2026-12-11',
    prerequisiteIds: [], secondaryIds: []
  });
}

export function lessonPracticeLink(pathId, lessonId) {
  const key = `${pathId}/${lessonId}`;
  const reviewed = REVIEWED_LESSON_PRACTICE.get(key);
  if (reviewed) return reviewed;
  if (!Object.hasOwn(LESSON_LAB_PATHS, pathId)) return null;
  return {
    lessonId: key, primaryActivityId: LESSON_LAB_PATHS[pathId], relevance: 'path',
    rationale: 'This exercise covers a broader topic from the same learning path.'
  };
}

export function lessonLabId(pathId, lessonId) {
  return lessonPracticeLink(pathId, lessonId)?.primaryActivityId || '';
}
