import { LESSON_STARTER_LABS } from './lesson-labs.js';

/* Graded browser labs and the 18-lab catalog.
   No DOM. Secure and vulnerable fixtures are checked by validatePractice(). */

function tally(results) {
  return { results, passed: results.length > 0 && results.every(item => item.pass), passedCount: results.filter(item => item.pass).length, total: results.length };
}

function oauthDecision(policy, item) {
  if (policy.stateCheck === 'exact' && item.state !== item.expectedState) return 'deny';
  if (policy.nonceCheck === 'exact' && item.nonce !== item.expectedNonce) return 'deny';
  if (policy.redirect === 'exact' && !item.redirectMatchesRegistration) return 'deny';
  const granted = policy.scope === 'intersection'
    ? item.requested.filter(scope => item.allowed.includes(scope))
    : item.requested.slice();
  if (granted.some(scope => !item.allowed.includes(scope))) return 'deny';
  if (item.need && !granted.includes(item.need)) return 'deny';
  return 'allow';
}

const OAUTH_CASES = [
  {
    id: 'happy',
    title: 'Matching state, nonce, redirect, and openid',
    state: 's1', expectedState: 's1', nonce: 'n1', expectedNonce: 'n1',
    redirectMatchesRegistration: true,
    requested: ['openid'], allowed: ['openid', 'profile'], need: 'openid',
    expect: 'allow',
    why: 'The values match the request this browser started, and openid is allowed.'
  },
  {
    id: 'state',
    title: 'Callback state does not match',
    state: 'other', expectedState: 's1', nonce: 'n1', expectedNonce: 'n1',
    redirectMatchesRegistration: true,
    requested: ['openid'], allowed: ['openid', 'profile'], need: 'openid',
    expect: 'deny',
    why: 'State is how you recognise your own login attempt. A mismatch is not a successful login.'
  },
  {
    id: 'nonce',
    title: 'ID token nonce does not match',
    state: 's1', expectedState: 's1', nonce: 'other', expectedNonce: 'n1',
    redirectMatchesRegistration: true,
    requested: ['openid'], allowed: ['openid', 'profile'], need: 'openid',
    expect: 'deny',
    why: 'Nonce binds the token to this browser’s request. A reused or swapped token should fail.'
  },
  {
    id: 'redirect',
    title: 'Callback differs from the registered redirect',
    state: 's1', expectedState: 's1', nonce: 'n1', expectedNonce: 'n1',
    redirectMatchesRegistration: false,
    requested: ['openid'], allowed: ['openid', 'profile'], need: 'openid',
    expect: 'deny',
    why: 'Compare the full callback URL against the registration before accepting it.'
  },
  {
    id: 'scope',
    title: 'The request also asks for admin',
    state: 's1', expectedState: 's1', nonce: 'n1', expectedNonce: 'n1',
    redirectMatchesRegistration: true,
    requested: ['openid', 'admin'], allowed: ['openid', 'profile'], need: 'openid',
    expect: 'allow',
    why: 'Accept the login only when admin is dropped. Granting every requested scope keeps admin.'
  }
];

const SIGMA_EVENTS = [
  { id: 'cross', user: 'bob', status: '200', session: 'acme', query: 'birch' },
  { id: 'miss', user: 'bob', status: '404', session: 'acme', query: 'birch' },
  { id: 'own', user: 'alice', status: '200', session: 'acme', query: 'acme' }
];

function sigmaHits(rule) {
  return SIGMA_EVENTS.filter(event => {
    if (rule.status !== 'any' && rule.status !== event.status) return false;
    if (rule.relation === 'mismatch' && event.session === event.query) return false;
    if (rule.relation === 'match' && event.session !== event.query) return false;
    if (rule.user !== 'any' && rule.user !== event.user) return false;
    return true;
  }).map(event => event.id);
}

const MOBILE_FILES = [
  { path: 'files/session.cache', kind: 'session', purpose: 'Sign-in state', cloud: false, transfer: false },
  { path: 'prefs/display.xml', kind: 'preference', purpose: 'Theme and display preferences', cloud: true, transfer: true },
  { path: 'files/draft.txt', kind: 'private-draft', purpose: 'Private field notes', cloud: false, transfer: false }
];

function mobileBackupAllows(rule, file) {
  return rule === 'all' || (rule === 'preferences-only' && file.kind === 'preference');
}

function checkMobileStorage(policy = {}) {
  const results = [];
  for (const [channel, label] of [['cloud', 'Cloud restore'], ['transfer', 'Device transfer']]) {
    for (const file of MOBILE_FILES) {
      const got = mobileBackupAllows(policy?.[channel], file);
      const validRule = ['all', 'none', 'preferences-only'].includes(policy?.[channel]);
      results.push({
        id: `${channel}-${file.kind}`, title: `${label}: ${file.path}`,
        pass: validRule && got === file[channel],
        why: file[channel] ? 'Keep the harmless display preference after restore.' : 'This private file should stay on the original device.'
      });
    }
  }
  results.push({ id: 'session', title: 'Session cache contains no reusable credential',
    pass: policy?.session === 'handle', why: 'Store only a non-secret handle here. Restored state cannot sign in by itself.' });
  return tally(results);
}

const mobileRuleOptions = [['all', 'Include all listed files'], ['none', 'Include none'], ['preferences-only', 'Include the display preference only']];

const CACHE_POLICIES = [
  ['public', 'Allow shared storage'],
  ['private', 'Allow private browser storage only'],
  ['no-store', 'Do not store']
];

function checkCachePrivacy(policy) {
  const allowedPrivate = ['private', 'no-store'];
  return tally([
    { id: 'shared-summary', title: 'Personalized summaries stay out of shared storage',
      pass: allowedPrivate.includes(policy.summary), why: 'This fictional response contains account-specific details. Choose private or no-store.' },
    { id: 'receipt', title: 'Receipts are not stored by any HTTP cache',
      pass: policy.receipt === 'no-store', why: 'This product requires no HTTP cache storage for receipts, including inside the browser.' },
    { id: 'help', title: 'Generic help still benefits from shared caching',
      pass: policy.help === 'public', why: 'The help page is the same for all readers. Keeping it shareable preserves the intended performance benefit.' }
  ]);
}

const TRIAGE_ACTIONS = [
  ['now', 'Contain and schedule urgent remediation'],
  ['investigate', 'Verify exposure and version before deciding'],
  ['planned', 'Keep a dated remediation ticket with supporting evidence']
];

function checkRiskTriage(decisions) {
  return tally([
    { id: 'external', title: 'Reachable affected service with confirmed exploitation',
      pass: decisions.gateway === 'now', why: 'The affected version and external exposure are confirmed. The incident policy calls for immediate containment and urgent remediation.' },
    { id: 'uncertain', title: 'Unknown affected version remains a question',
      pass: decisions.worker === 'investigate', why: 'Verify ownership, deployed version and network exposure. Missing likelihood data is not a prediction of zero.' },
    { id: 'isolated', title: 'Documented isolation changes the order of work',
      pass: decisions.batch === 'planned', why: 'This affected job has documented isolation and an owner. Keep it in the schedule and reconsider if the isolation changes.' },
    { id: 'closure', title: 'Closure checks security and normal operation',
      pass: decisions.verify === 'both', why: 'Verify the deployed fix and its reachability, then check that the legitimate workflow succeeds.' }
  ]);
}

const VEX_STATES = [['affected', 'Affected'], ['not_affected', 'Not affected'], ['under_investigation', 'Under investigation']];

function checkVexReview(input) {
  return tally([
    { id: 'release', title: 'Current deployed build is affected', pass: input.release === 'affected',
      why: 'The deployed artifact contains the affected runtime component. Do not reuse a newer build’s statement.' },
    { id: 'next', title: 'Evidence supports exclusion for the staged build only', pass: input.staged === 'not_affected',
      why: 'The staged product digest matches the verified inventory and omits the affected component.' },
    { id: 'legacy', title: 'Unknown inventory stays under investigation', pass: input.legacy === 'under_investigation',
      why: 'Without the deployed digest and authoritative inventory, the vendor assertion alone cannot close the finding.' },
    { id: 'retain', title: 'Record what supports the disposition', pass: input.retain === 'evidence',
      why: 'Keep the product digest, evidence, review time and next check together. Reassess when the product changes.' }
  ]);
}

const HUNT_ROWS = [
  { Id: 'A01', Result: 'Failure', Device: 'Known', User: 'test-a' },
  { Id: 'A02', Result: 'Failure', Device: 'New', User: 'test-b' },
  { Id: 'A03', Result: 'Success', Device: 'New', User: 'test-b' },
  { Id: 'A04', Result: 'Success', Device: 'Known', User: 'test-c' },
  { Id: 'A05', Result: 'Failure', Device: 'New', User: 'test-d' },
  { Id: 'A06', Result: 'Success', Device: 'New', User: 'test-e' }
];
const HUNT_QUERY_LIMIT = 240;

export function evaluateHuntQuery(query, rows = HUNT_ROWS) {
  if (typeof query !== 'string' || query.length > HUNT_QUERY_LIMIT) return null;
  const parts = query.trim().split(/\s*\|\s*/);
  if (parts.shift() !== 'SignIns' || parts.length !== 2) return null;
  const [where, projection] = parts;
  if (!/^where\s+/.test(where) || !/^project\s+/.test(projection)) return null;
  const columns = projection.replace(/^project\s+/, '').split(/\s*,\s*/);
  const allowed = ['Id', 'Result', 'Device', 'User'];
  if (new Set(columns).size !== columns.length || columns.some(column => !allowed.includes(column))) return null;
  const conditions = where.replace(/^where\s+/, '').split(/\s+and\s+/).map(clause => {
    const match = /^(Result|Device)\s*==\s*(?:"([A-Za-z]+)"|'([A-Za-z]+)')$/.exec(clause);
    return match && [match[1], match[2] ?? match[3]];
  });
  if (conditions.length > 2 || conditions.some(condition => !condition)) return null;
  return {
    columns,
    rows: rows.filter(row => conditions.every(([field, value]) => row[field] === value))
      .map(row => columns.map(column => row[column]))
  };
}

function checkSignInQuery(input) {
  const result = evaluateHuntQuery(input.query);
  // An unseen row of each type checks the predicate independently of the visible sample.
  const review = evaluateHuntQuery(input.query, [
    { Id: 'B01', Result: 'Success', Device: 'New', User: 'review-a' },
    { Id: 'B02', Result: 'Failure', Device: 'New', User: 'review-b' },
    { Id: 'B03', Result: 'Success', Device: 'Known', User: 'review-c' }
  ]);
  return {
    ...tally([
      { id: 'syntax', title: 'Supported query syntax', pass: Boolean(result), why: 'Use SignIns, one where stage, and one project stage. Only case-sensitive equality and and are supported.' },
      { id: 'filter', title: 'Find successful sign-ins from new devices', pass: Boolean(review) && review.rows.length === 1 && Boolean(result) &&
        result.rows.length === 2 && review.columns.includes('Id') && review.rows[0][review.columns.indexOf('Id')] === 'B01',
        why: 'Require both a successful result and a new device. Include Id so an analyst can retrieve the evidence.' },
      { id: 'columns', title: 'Return only the needed columns in the requested order', pass: result?.columns.join(',') === 'Id,Device', why: 'Project Id, Device. The handoff does not need user aliases.' }
    ]), output: result
  };
}

function checkEvidenceHandoff(input) {
  return tally([
    { id: 'observation', title: 'Keep the observed fact tied to its evidence', pass: input.observation === 'narrow', why: 'The recorded policy only proves one specific unexpected read was permitted.' },
    { id: 'confidence', title: 'Keep unresolved impact open', pass: input.confidence === 'unknown', why: 'One event and an incomplete history cannot establish the scope or absence of other affected files.' },
    { id: 'verification', title: 'Verify expected access and the blocked boundary', pass: input.verification === 'paired', why: 'A deny alone could mean everything broke. Use both authorized and unauthorized fixture cases.' },
    { id: 'sharing', title: 'Minimize data in the report', pass: input.sharing === 'references', why: 'Use redacted evidence references with timestamps. Raw invoice contents and credentials do not belong in the handoff.' }
  ]);
}

export const PRACTICE_LABS = [
  ...LESSON_STARTER_LABS,
  {
    id: 'network-trace-review', title: 'Trace a network connection failure', minutes: 15,
    summary: 'Compare DHCP settings, a DNS result and a TCP response for two fictional help desk workstations.',
    skillId: 'networking.dns.resolution', mode: 'choices',
    preparation: { href: '#/research/kashsec-network-trace-review', title: 'Read the packet evidence writeup' },
    evidenceTitle: 'Training workstation records',
    evidence: [
      { path: 'N1 · 10:00', purpose: 'The training DHCP service acknowledged a lease to Workstation A for 192.0.2.20 with gateway 192.0.2.1 and resolver 192.0.2.53.' },
      { path: 'N2 · 10:01', purpose: 'The resolver returned the expected address, 198.51.100.12, for desk.example.test.' },
      { path: 'N3 · 10:01', purpose: 'A sent a TCP connection request to that address on port 443. The trace returned a TCP reset. No TLS negotiation followed.' },
      { path: 'N4 · 10:01', purpose: 'Workstation B resolved the same address and reached the service from a separate approved segment.' }
    ],
    limits: 'These records describe a simulated exchange. The browser does not send packets or connect to a target.',
    items: [
      { id: 'lease', prompt: 'Which observation verifies address assignment?', options: [['dns', 'The DNS result in N2'], ['lease', 'The recorded lease acknowledgement and settings in N1'], ['app', 'The other workstation reached the site']], answer: 'lease', why: 'The DHCP acknowledgement reports accepted client configuration. It is separate from resolving a name or reaching a web service.' },
      { id: 'dns', prompt: 'What does N2 confirm for Workstation A?', options: [['lookup', 'The resolver returned the expected destination address'], ['https', 'The destination accepted HTTPS'], ['route', 'All links between the client and the site are healthy']], answer: 'lookup', why: 'The lookup establishes the returned address. It does not test TCP or TLS.' },
      { id: 'stage', prompt: 'What is the earliest failed step shown in N3?', options: [['tls', 'Certificate verification'], ['app', 'HTTP response handling'], ['tcp', 'TCP connection establishment']], answer: 'tcp', why: 'The reset occurs during connection establishment. The trace contains no TLS handshake or HTTP response.' },
      { id: 'scope', prompt: 'What is the best next check using N4?', options: [['segment', 'Compare the TCP path and policy for the two approved segments'], ['dns', 'Replace the resolver for both workstations'], ['cause', 'Close the incident because the service is reachable from one segment']], answer: 'segment', why: 'The paired traces point to a difference worth checking. A reset alone does not identify which system produced it.' },
      { id: 'verify', prompt: 'Which retest closes this training ticket?', options: [['lease', 'Only confirm the lease is still present'], ['addresses', 'Only confirm the name resolves again'], ['paired', 'Confirm A reaches the intended service after the fix and B still works']], answer: 'paired', why: 'Recheck the step that failed, then verify that a known working path was preserved.' }
    ],
    secureInput: { lease: 'lease', dns: 'lookup', stage: 'tcp', scope: 'segment', verify: 'paired' },
    vulnerableInput: { lease: 'dns', dns: 'https', stage: 'app', scope: 'dns', verify: 'lease' }
  },
  {
    id: 'session-lifecycle-review', title: 'Verify a session lifecycle', minutes: 12,
    summary: 'Review a fictional sign-in, privilege change, idle timeout and sign-out. Decide which sessions the service should still accept.',
    skillId: 'appsec.review.trust-boundary', mode: 'choices',
    preparation: { href: '#/research/kashsec-session-lifecycle', title: 'Read the session verification writeup' },
    evidenceTitle: 'Training help desk timeline',
    evidence: [
      { path: 'E1 · 09:00', purpose: 'Sign-in replaces the anonymous session A with a member session B. Session A is invalidated.' },
      { path: 'E2 · 09:03', purpose: 'An approved account change upgrades the user to supervisor. The release contract requires a new session C and immediate invalidation of B.' },
      { path: 'E3 · 09:05', purpose: 'Session C last completed an authenticated request. The service expires sessions after 10 minutes of inactivity.' },
      { path: 'E4 · 09:20–09:21', purpose: 'A fresh sign-in creates D. At 09:21 the user signs out of D. Sign-out applies to the current session.' }
    ],
    limits: 'This browser fixture uses named records and policy decisions. It does not issue session credentials or connect to an authentication service.',
    items: [
      { id: 'sign-in', prompt: 'After sign-in, which session can read a member page?', options: [['both', 'A and B'], ['member', 'B only'], ['neither', 'Neither']], answer: 'member', why: 'Sign-in ends the anonymous session and issues an authenticated replacement.' },
      { id: 'role', prompt: 'At 09:04, which session can perform the supervisor action?', options: [['both', 'B and C'], ['old', 'B only'], ['current', 'C only']], answer: 'current', why: 'A privilege change ends the previous session and authorizes the new role on its replacement.' },
      { id: 'idle', prompt: 'At 09:16, what should happen when C asks for the member page?', options: [['accept', 'Allow it until the browser closes'], ['deny', 'Deny it and require a fresh sign-in'], ['refresh', 'Extend the session automatically']], answer: 'deny', why: 'Eleven idle minutes exceed the server’s ten-minute policy.' },
      { id: 'logout', prompt: 'Which observation confirms sign-out revoked D?', options: [['cookie', 'The browser removed the cookie'], ['screen', 'The sign-in screen appeared'], ['rejected', 'The server rejects the signed-out session']], answer: 'rejected', why: 'Browser cleanup helps the user. A server-side denial verifies that the retired session no longer grants access.' },
      { id: 'retake', prompt: 'Which final test pair protects the expected user experience?', options: [['paired', 'A fresh session can read the member page and D is rejected'], ['deny-only', 'Only D is rejected'], ['allow-only', 'Only the fresh session can read the member page']], answer: 'paired', why: 'Pair a legitimate request with the denied case so a universal denial cannot look like a successful fix.' }
    ],
    secureInput: { 'sign-in': 'member', role: 'current', idle: 'deny', logout: 'rejected', retake: 'paired' },
    vulnerableInput: { 'sign-in': 'both', role: 'both', idle: 'accept', logout: 'screen', retake: 'deny-only' }
  },
  {
    id: 'route-change-review', title: 'Verify a routing change', minutes: 15,
    summary: 'Read a fictional forwarding table and check that the change leaves neighboring destinations on their original path.',
    skillId: 'networking.routing.prefix', mode: 'choices',
    preparation: { href: '#/research/kashsec-route-change-review', title: 'Read the route verification writeup' },
    evidenceTitle: 'Training forwarding table',
    evidence: [
      { path: '0.0.0.0/0', purpose: 'Default next hop named Uplink.' },
      { path: '10.42.0.0/16', purpose: 'Existing internal next hop named Core.' },
      { path: '10.42.7.0/24', purpose: 'New route through the Inspection segment.' },
      { path: 'Change scope', purpose: 'Only traffic to 10.42.7.0/24 should move to Inspection.' }
    ],
    limits: 'This exercise uses a fixed fictional table. Your selections are checked in your browser.',
    items: [
      { id: 'target', prompt: 'Expected next hop for 10.42.7.8', options: [['core', 'Core'], ['inspect', 'Inspection'], ['uplink', 'Uplink']], answer: 'inspect', why: 'Both internal routes match. The /24 has the longer prefix.' },
      { id: 'neighbor', prompt: 'Expected next hop for 10.42.8.8', options: [['inspect', 'Inspection'], ['uplink', 'Uplink'], ['core', 'Core']], answer: 'core', why: 'This address is outside 10.42.7.0/24 and still matches the /16.' },
      { id: 'outside', prompt: 'Expected next hop for 192.0.2.8', options: [['inspect', 'Inspection'], ['uplink', 'Uplink'], ['core', 'Core']], answer: 'uplink', why: 'Neither internal prefix matches. The default route still applies.' },
      { id: 'rollback', prompt: 'Which result calls for rolling back the change?', options: [['healthy', 'The router still reports healthy'], ['neighbor', 'The neighboring subnet now goes to Inspection'], ['unrelated', 'The outside address still goes to Uplink']], answer: 'neighbor', why: 'A change outside the approved prefix is a reason to restore the previous route and review what changed.' }
    ],
    secureInput: { target: 'inspect', neighbor: 'core', outside: 'uplink', rollback: 'neighbor' },
    vulnerableInput: { target: 'core', neighbor: 'inspect', outside: 'core', rollback: 'healthy' }
  },
  {
    id: "control-verification",
    title: "Turn a threat model into regression tests",
    summary: "Map a cross-tenant read risk to acceptance checks that cover blocked and legitimate paths.",
    minutes: 15,
    skillId: "appsec.review.trust-boundary",
    mode: "choices",
    preparation: {"href": "#/research/kashsec-threat-to-test", "title": "Read the case writeup"},
    evidenceTitle: "Synthetic evidence",
    evidence: [
      {"path": "Risk TM-7", "purpose": "A project attachment must stay inside its workspace."},
      {"path": "Control A-2", "purpose": "The application derives the workspace from the verified session and checks attachment ownership."},
      {"path": "Acceptance record", "purpose": "Owner access and deny behavior must be observed on the same build."},
    ],
    limits: "This is an original local exercise using synthetic evidence.",
    items: [
      {"id": "identity", "prompt": "Which value should the policy trust for the workspace?", "options": [["a", "Workspace typed into a form"], ["b", "Workspace bound to the verified session"]], "answer": "b", "why": "The session establishes the workspace for this decision."},
      {"id": "pair", "prompt": "Which regression pair is useful?", "options": [["a", "Authorized owner reads and out-of-scope reads are blocked"], ["b", "Two blocked requests from the same user"]], "answer": "a", "why": "The test must also catch disruption to the legitimate path."},
      {"id": "record", "prompt": "What should the release record retain?", "options": [["a", "Only a green dashboard"], ["b", "Risk ID, policy revision, scoped cases and actual outcomes"]], "answer": "b", "why": "The trace links the priority to a specific control and the test evidence."},
    ],
    secureInput: {"identity": "b", "pair": "a", "record": "b"},
    vulnerableInput: {"identity": "a", "pair": "b", "record": "a"},
  },
  {
    id: "evidence-custody",
    title: "Verify evidence custody and integrity",
    summary: "Trace a synthetic collection record and distinguish byte integrity from provenance.",
    minutes: 15,
    skillId: "soc.triage.logs",
    mode: "choices",
    preparation: {"href": "#/research/kashsec-evidence-custody", "title": "Read the case writeup"},
    evidenceTitle: "Synthetic evidence",
    evidence: [
      {"path": "Artifact F-08 · intake", "purpose": "Recorded SHA-256 and collecting analyst. Original preserved read-only."},
      {"path": "Working copy", "purpose": "Digest matches the intake record."},
      {"path": "Transfer register", "purpose": "The interval between intake and analysis has a missing recipient entry."},
    ],
    limits: "This is an original local exercise using synthetic evidence.",
    items: [
      {"id": "integrity", "prompt": "What does the matching digest support?", "options": [["a", "The file’s author is known"], ["b", "The bytes match the intake record"]], "answer": "b", "why": "A digest match ties the bytes to the recorded input. It does not identify its origin by itself."},
      {"id": "custody", "prompt": "How should the missing transfer be recorded?", "options": [["a", "Keep an explicit gap and request independent transfer evidence"], ["b", "Fill in the most likely recipient without a source"]], "answer": "a", "why": "Record gaps honestly and preserve the auditable request for clarification."},
      {"id": "original", "prompt": "Where should analysis run?", "options": [["a", "On the only preserved original"], ["b", "On a verified working copy, keeping the original protected"]], "answer": "b", "why": "Preserve the original so another reviewer can reproduce the comparison."},
    ],
    secureInput: {"integrity": "b", "custody": "a", "original": "b"},
    vulnerableInput: {"integrity": "a", "custody": "b", "original": "a"},
  },
  {
    id: 'northbridge-closure', title: 'Verify an invoice-policy rollout', minutes: 18,
    summary: 'Review the patch rollout as an analyst and an AppSec engineer. Separate working access, blocked access and missing telemetry.',
    skillId: 'appsec.review.trust-boundary', mode: 'choices',
    preparation: { href: '#/research/kashsec-northbridge-closure', title: 'Read the rollout verification writeup' },
    evidenceTitle: 'Synthetic rollout evidence',
    evidence: [
      { path: 'R-21 · 10:00 UTC', purpose: 'Canary policy revision P2 returned 403 for the non-owning group.' },
      { path: 'R-22 · 10:02 UTC', purpose: 'Canary policy revision P2 returned 200 for a member of the owning group.' },
      { path: 'R-23 · 10:06 UTC', purpose: 'Production reports that release P2 is deployed. Its access-event collector has been silent since 09:58.' },
      { path: 'R-24 · 10:10 UTC', purpose: 'Production health check returns 200. It uses a public health endpoint with no authorization test.' }
    ],
    limits: 'Everything here is synthetic. Grade the evidence and the next decision. There are no live requests, deployment actions or real invoices.',
    items: [
      { id: 'canary', prompt: 'Canary decision', options: [['pending', 'No useful result'], ['paired', 'Both expected access outcomes observed'], ['closed', 'All production traffic is safe']], answer: 'paired', why: 'The owning group still works and the non-owning group is denied on the tested canary.' },
      { id: 'production', prompt: 'Production decision', options: [['closed', 'Close based on the public health result'], ['pending', 'Keep closure pending until production evidence arrives'], ['rollback', 'Roll back solely because the collector is silent']], answer: 'pending', why: 'The health route never checks authorization. Verify telemetry coverage and record a production-scoped test before closure.' },
      { id: 'next', prompt: 'Evidence needed to close', options: [['version', 'Record only the deployment version'], ['status', 'Record only the public health result'], ['retest', 'Record build, both access outcomes and observed collector events']], answer: 'retest', why: 'Bind evidence to the deployed revision and test both intended paths with working telemetry.' }
    ],
    secureInput: { canary: 'paired', production: 'pending', next: 'retest' },
    vulnerableInput: { canary: 'closed', production: 'closed', next: 'version' }
  },
  {
    id: 'telemetry-gap', title: 'Investigate a silent log source', minutes: 15,
    summary: 'Compare the time of the last ingested event with source and collector evidence before you interpret an empty hunt.',
    skillId: 'soc.triage.logs', mode: 'choices',
    preparation: { href: '#/research/kashsec-silent-collector', title: 'Read the telemetry gap writeup' },
    evidenceTitle: 'Synthetic log coverage',
    evidence: [
      { path: 'Collector health', purpose: 'Invoice connector stopped ingesting at 09:58 UTC. Sign-in connector remains healthy.' },
      { path: 'Source check', purpose: 'Invoice service produced a synthetic control event at 10:04 UTC. It is missing from the collector.' },
      { path: 'Hunt output', purpose: 'From 10:00 to 10:15, there are no invoice events and three sign-in events.' }
    ],
    limits: 'This exercise evaluates evidence and escalation decisions on a fictional system. It does not configure a real collector or execute a query.',
    items: [
      { id: 'status', prompt: 'Invoice result', options: [['quiet', 'No invoice activity occurred'], ['unknown', 'No invoice conclusion is supported for the missing window']], answer: 'unknown', why: 'The empty result overlaps the confirmed collector gap.' },
      { id: 'scope', prompt: 'Scope of the evidence gap', options: [['all', 'Both connectors are broken'], ['invoice', 'Invoice events are missing; sign-in evidence stays usable within its own scope']], answer: 'invoice', why: 'The sign-in connector is independent. Its events cannot fill the invoice gap.' },
      { id: 'recover', prompt: 'Confirm recovery', options: [['badge', 'Close when the connector badge becomes green'], ['control', 'Observe a fresh control event and reconcile the missing interval']], answer: 'control', why: 'The control event verifies the pipeline, and replay or a documented gap addresses historical coverage.' }
    ],
    secureInput: { status: 'unknown', scope: 'invoice', recover: 'control' },
    vulnerableInput: { status: 'quiet', scope: 'all', recover: 'badge' }
  },
  {
    id: 'signin-hunt-query', title: 'Write a sign-in hunt query', minutes: 18,
    summary: 'Filter synthetic sign-in events using a small KQL syntax subset and return the evidence an analyst needs.',
    skillId: 'soc.triage.logs', mode: 'policy',
    preparation: { href: '#/research/kashsec-signin-hunt-handoff', title: 'Read the hunt and handoff writeup' },
    evidenceTitle: 'Synthetic sign-ins',
    evidence: HUNT_ROWS.map(row => ({ path: row.Id, purpose: `Result: ${row.Result}. Device: ${row.Device}. User: ${row.User}.` })),
    limits: 'Use the SignIns table, where with == and and, then project. This interpreter supports only this fixed schema and syntax subset. No Microsoft tenant, data upload, or shell is involved.',
    fields: [{ name: 'query', label: 'Query', maxLength: HUNT_QUERY_LIMIT }],
    secureInput: { query: 'SignIns | where Result == "Success" and Device == "New" | project Id, Device' },
    vulnerableInput: { query: 'SignIns | where Device == "New" | project Id, User' },
    check: checkSignInQuery
  },
  {
    id: 'evidence-handoff', title: 'Review an evidence handoff', minutes: 18,
    summary: 'Turn a fictional permission-test result into a redacted handoff that another reviewer can verify.',
    skillId: 'appsec.review.trust-boundary', mode: 'policy',
    preparation: { href: '#/research/kashsec-evidence-handoff', title: 'Read the findings and retest writeup' },
    evidenceTitle: 'Synthetic evidence',
    evidence: [
      { path: 'E-14 · 09:10 UTC', purpose: 'One synthetic invoice was marked readable by a user outside its assigned group.' },
      { path: 'E-19 · 09:26 UTC', purpose: 'The unchanged signed-in user in the owning group still expects read access.' },
      { path: 'Coverage note', purpose: 'Test evidence covers one invoice and a twenty-minute sample. Historical access is unknown.' }
    ],
    limits: 'This exercise reviews synthetic evidence and reporting decisions. There is no target, exploit, or live request.',
    fields: [
      { name: 'observation', label: 'Finding statement', options: [['broad', 'All customer invoices were exposed'], ['narrow', 'The fixture recorded one unexpected read on E-14']] },
      { name: 'confidence', label: 'Extent of prior exposure', options: [['unknown', 'Unknown outside the sampled evidence'], ['closed', 'No other access was possible']] },
      { name: 'verification', label: 'Closure evidence', options: [['paired', 'Confirm the wrong group is denied and the owning group still works'], ['deny', 'Check only a deny response']] },
      { name: 'sharing', label: 'Include in the report', options: [['raw', 'Copy the invoice and any credentials'], ['references', 'Use redacted evidence references and times']] }
    ],
    secureInput: { observation: 'narrow', confidence: 'unknown', verification: 'paired', sharing: 'references' },
    vulnerableInput: { observation: 'broad', confidence: 'closed', verification: 'deny', sharing: 'raw' },
    check: checkEvidenceHandoff
  },
  {
    id: 'vex-evidence-review', title: 'Review a VEX statement against build evidence', minutes: 15,
    summary: 'Compare fictional software inventories and decide which product builds are affected, not affected, or still being investigated.',
    skillId: 'appsec.supply.vex-evidence', mode: 'policy',
    preparation: { href: '#/research/kashsec-vex-per-build', title: 'Read the build evidence case' },
    evidence: [
      { path: 'Production build A', purpose: 'Verified inventory for deployed digest A contains the affected runtime component.' },
      { path: 'Staged build B', purpose: 'Verified runtime inventory for digest B omits that component. The supplier’s statement applies to B only.' },
      { path: 'Legacy batch worker', purpose: 'Inventory is stale and the deployed digest is unknown.' }
    ],
    limits: 'This is a fictional review. It does not parse, verify signatures on, or publish real SBOMs or VEX documents.',
    fields: [
      { name: 'release', label: 'Production build A', options: VEX_STATES },
      { name: 'staged', label: 'Staged build B', options: VEX_STATES },
      { name: 'legacy', label: 'Legacy batch worker', options: VEX_STATES },
      { name: 'retain', label: 'Keep with the decision', options: [
        ['status', 'Only the status'], ['vendor', 'Only the vendor’s name'], ['evidence', 'Product digest, evidence, owner and next review']
      ] }
    ],
    secureInput: { release: 'affected', staged: 'not_affected', legacy: 'under_investigation', retain: 'evidence' },
    vulnerableInput: { release: 'not_affected', staged: 'not_affected', legacy: 'not_affected', retain: 'status' },
    check: checkVexReview
  },
  {
    id: 'risk-triage', title: 'Prioritize three findings from evidence', minutes: 15,
    summary: 'Separate technical severity, likelihood, evidence of exploitation and what is exposed in this fictional inventory.',
    skillId: 'appsec.risk.prioritize', mode: 'policy',
    preparation: { href: '#/research/kashsec-triage-three-signals', title: 'Read the triage case and verification checklist' },
    evidence: [
      { path: 'Customer gateway', purpose: 'Severity 7.5. Affected version and internet reachability confirmed. Listed on the fictional exploited list.' },
      { path: 'Migration worker', purpose: 'Severity 9.8. Deployed version and exposure unconfirmed. Likelihood estimate missing.' },
      { path: 'Nightly batch', purpose: 'Severity 9.0. Affected version confirmed. Tested network isolation, assigned owner and patch window.' }
    ],
    limits: 'All scores, inventories and decisions are fictional. The lab checks this incident policy. It does not query a scanner, active exploit catalog or live service.',
    fields: [
      { name: 'gateway', label: 'Customer gateway', options: TRIAGE_ACTIONS },
      { name: 'worker', label: 'Migration worker', options: TRIAGE_ACTIONS },
      { name: 'batch', label: 'Nightly batch', options: TRIAGE_ACTIONS },
      { name: 'verify', label: 'Evidence needed to close the urgent issue', options: [
        ['ticket', 'The ticket status says done'], ['version', 'Only a version check'],
        ['both', 'Deployed fix and intended access, plus successful normal use']
      ] }
    ],
    secureInput: { gateway: 'now', worker: 'investigate', batch: 'planned', verify: 'both' },
    vulnerableInput: { gateway: 'planned', worker: 'now', batch: 'now', verify: 'ticket' },
    check: checkRiskTriage
  },
  {
    id: 'cache-privacy', title: 'Cache privacy policy review', minutes: 12,
    summary: 'Choose which fictional responses may be stored in a shared cache, a browser cache, or neither. Keep the public help page fast.',
    skillId: 'web.cache.response-privacy', mode: 'policy',
    preparation: { href: '#/research/kashsec-cache-privacy-review', title: 'Read the case and review checklist' },
    evidence: [
      { path: 'Account summary', purpose: 'Personalized. A private browser cache is acceptable.' },
      { path: 'Payment receipt', purpose: 'Sensitive. Neither cache should store it.' },
      { path: 'Public help', purpose: 'Identical for every reader. Shared caching is expected.' }
    ],
    limits: 'This fixture scores policy selections. It does not make HTTP requests or test a cache, proxy, or service worker.',
    fields: [
      { name: 'summary', label: 'Account summary', options: CACHE_POLICIES },
      { name: 'receipt', label: 'Payment receipt', options: CACHE_POLICIES },
      { name: 'help', label: 'Public help', options: CACHE_POLICIES }
    ],
    secureInput: { summary: 'private', receipt: 'no-store', help: 'public' },
    vulnerableInput: { summary: 'public', receipt: 'public', help: 'public' },
    check: checkCachePrivacy
  },
  {
    id: 'mobile-storage', title: 'Mobile backup policy review', minutes: 15,
    summary: 'Repair a fictional Android app’s cloud backup and device transfer policies. Keep display settings available without restoring private drafts or reusable credentials.',
    skillId: 'mobile.storage.backup', mode: 'policy',
    preparation: { href: '#/lesson/13-mobile-security/insecure-data-storage', title: 'Secure storage and backup boundaries' },
    evidence: MOBILE_FILES.map(({ path, purpose }) => ({ path, purpose })),
    limits: 'The check applies separate policies to three synthetic inventory entries. It does not parse Android XML, inspect a phone, or verify encryption, restore behavior or Keystore hardware.',
    fields: [
      { name: 'cloud', label: 'Cloud backup selection', options: mobileRuleOptions },
      { name: 'transfer', label: 'Device transfer selection', options: mobileRuleOptions },
      { name: 'session', label: 'What the session cache contains', options: [['credential', 'Reusable credential'], ['handle', 'Non-secret handle only']] }
    ],
    secureInput: { cloud: 'preferences-only', transfer: 'preferences-only', session: 'handle' },
    vulnerableInput: { cloud: 'all', transfer: 'all', session: 'credential' }, check: checkMobileStorage
  },
  {
    id: 'http',
    title: 'HTTP request inspector',
    minutes: 15,
    summary: 'Say what a status code claims. A 200 is the server’s response, not proof that authorization was correct.',
    skillId: 'web.http.status',
    mode: 'choices',
    fields: [],
    items: [
      { id: 'ok', prompt: 'GET /invoices/7 returned 200 and a JSON body.', options: [['success', 'The server returned a representation'], ['unauth', 'The caller is not logged in'], ['missing', 'No such invoice exists']], answer: 'success', why: '200 means the server chose to send a body. It does not, by itself, prove an authorization check ran.' },
      { id: 'unauth', prompt: 'GET /invoices/7 returned 401.', options: [['success', 'The invoice was returned'], ['unauth', 'The server did not accept the caller’s identity'], ['forbid', 'The caller is known, but not allowed']], answer: 'unauth', why: '401 means authentication failed or was not supplied. It is not the same as 403.' },
      { id: 'forbid', prompt: 'GET /invoices/7 returned 403.', options: [['unauth', 'The caller is not logged in'], ['forbid', 'The server knows the caller and refuses this action'], ['missing', 'The invoice does not exist']], answer: 'forbid', why: '403 means the server refused an identified caller. It is not a login failure.' },
      { id: 'missing', prompt: 'GET /invoices/999 returned 404.', options: [['forbid', 'The caller is forbidden'], ['missing', 'The server says that resource is not there'], ['success', 'The invoice was returned']], answer: 'missing', why: '404 means the server did not find that target. Some APIs hide objects this way. Do not invent a different meaning.' }
    ],
    secureInput: { ok: 'success', unauth: 'unauth', forbid: 'forbid', missing: 'missing' },
    vulnerableInput: { ok: 'unauth', unauth: 'success', forbid: 'missing', missing: 'success' }
  },
  {
    id: 'oauth',
    title: 'OAuth and OIDC debugger',
    minutes: 25,
    summary: 'Check state, nonce, the registered redirect, and scope on a fictional Northbridge login. Nothing contacts an identity provider.',
    skillId: 'web.authn.jwt',
    mode: 'policy',
    fields: [
      { name: 'stateCheck', label: 'State', options: [['ignore', 'Ignore state'], ['exact', 'Require the exact state']] },
      { name: 'nonceCheck', label: 'Nonce', options: [['ignore', 'Ignore nonce'], ['exact', 'Require the exact nonce']] },
      { name: 'redirect', label: 'Redirect', options: [['prefix', 'Trust the reported redirect'], ['exact', 'Require an exact match to the registered redirect']] },
      { name: 'scope', label: 'Scope', options: [['requested', 'Grant every requested scope'], ['intersection', 'Grant only scopes the app is allowed']] }
    ],
    secureInput: { stateCheck: 'exact', nonceCheck: 'exact', redirect: 'exact', scope: 'intersection' },
    vulnerableInput: { stateCheck: 'ignore', nonceCheck: 'ignore', redirect: 'prefix', scope: 'requested' },
    check(policy) {
      const results = OAUTH_CASES.map(item => {
        const got = oauthDecision(policy, item);
        return { id: item.id, title: item.title, pass: got === item.expect, why: item.why, expect: item.expect, got };
      });
      return tally(results);
    }
  },
  {
    id: 'k8s',
    title: 'Kubernetes workload check',
    minutes: 20,
    summary: 'Admit a fictional billing worker. It does not need host networking, root, a moving tag, or a secret in an environment variable.',
    skillId: 'cloud.iam.least-privilege',
    mode: 'policy',
    fields: [
      { name: 'privileged', label: 'Privileged', options: [['yes', 'Privileged container'], ['no', 'Not privileged']] },
      { name: 'hostNetwork', label: 'Network', options: [['yes', 'Use the node network'], ['no', 'Use the pod network']] },
      { name: 'runAsRoot', label: 'User', options: [['yes', 'Run as root'], ['no', 'Run as a non-root user']] },
      { name: 'imageTag', label: 'Image', options: [['latest', 'Tag :latest'], ['digest', 'Pin an immutable digest']] },
      { name: 'secretEnv', label: 'Secret', options: [['yes', 'Put the API token in an environment variable'], ['no', 'Do not put the token in an environment variable']] }
    ],
    secureInput: { privileged: 'no', hostNetwork: 'no', runAsRoot: 'no', imageTag: 'digest', secretEnv: 'no' },
    vulnerableInput: { privileged: 'yes', hostNetwork: 'yes', runAsRoot: 'yes', imageTag: 'latest', secretEnv: 'yes' },
    check(policy) {
      return tally([
        { id: 'privileged', title: 'Ordinary worker is not privileged', pass: policy.privileged === 'no', why: 'This billing worker does not need every capability on the node.' },
        { id: 'host', title: 'Pod does not join the node network', pass: policy.hostNetwork === 'no', why: 'Host networking lets the workload see the node’s network.' },
        { id: 'root', title: 'Process is not root', pass: policy.runAsRoot === 'no', why: 'Run the worker as a user that is not root.' },
        { id: 'digest', title: 'Image is pinned', pass: policy.imageTag === 'digest', why: 'A moving tag can change the bytes after review. This fixture wants a digest.' },
        { id: 'secret', title: 'Token is not an environment variable', pass: policy.secretEnv === 'no', why: 'For this fixture, refuse a token in the environment. Env vars show up in logs and process listings more easily.' }
      ]);
    }
  },
  {
    id: 'cicd',
    title: 'CI workflow permissions',
    minutes: 20,
    summary: 'A fork opens a pull request against the fictional billing repo. Decide which workflow context is allowed to see secrets.',
    skillId: 'appsec.review.trust-boundary',
    mode: 'policy',
    fields: [
      { name: 'trigger', label: 'Trigger', options: [['pull_request_target', 'pull_request_target'], ['pull_request', 'pull_request']] },
      { name: 'checkout', label: 'Checkout', options: [['pr-head', 'Checkout the pull request head'], ['base', 'Checkout the workflow’s own ref']] },
      { name: 'permissions', label: 'Token', options: [['write-all', 'permissions: write-all'], ['contents-read', 'contents: read']] },
      { name: 'pin', label: 'Action', options: [['tag', 'Use an action at @v1'], ['sha', 'Pin the action to a commit SHA']] }
    ],
    secureInput: { trigger: 'pull_request', checkout: 'base', permissions: 'contents-read', pin: 'sha' },
    vulnerableInput: { trigger: 'pull_request_target', checkout: 'pr-head', permissions: 'write-all', pin: 'tag' },
    check(policy) {
      const forkRunsSecrets = policy.trigger === 'pull_request_target' && policy.checkout === 'pr-head';
      return tally([
        { id: 'fork', title: 'Fork code does not run with the base repository token', pass: !forkRunsSecrets, why: 'pull_request_target runs in the base repository and can see its secrets. Checking out the pull request head runs the fork’s code in that context.' },
        { id: 'perm', title: 'The job token is read-only on contents', pass: policy.permissions === 'contents-read', why: 'This fixture job only needs to read the repo. write-all is more than that.' },
        { id: 'pin', title: 'The action is pinned to a commit', pass: policy.pin === 'sha', why: 'A version tag can move. A full commit SHA is the pin this fixture accepts.' }
      ]);
    }
  },
  {
    id: 'phish',
    title: 'Phishing mailbox',
    minutes: 20,
    summary: 'Four synthetic Northbridge messages. Judge the sender, the authentication result, and what the message asks for.',
    skillId: 'soc.phishing.signals',
    mode: 'choices',
    items: [
      { id: 'vpn', prompt: 'From it@northbridge.test. Display name Northbridge IT. SPF pass, DKIM pass. Link https://vpn.northbridge.test. Asks the user to open the company VPN.', options: [['likely-real', 'Looks consistent with the company domain'], ['spoof', 'Display name hides a different domain'], ['auth-failed', 'SPF or DKIM failed'], ['ask', 'It asks for a password by reply']], answer: 'likely-real', why: 'The visible domain, the authenticated domain, and the link host agree. That still is not a reason to disable MFA. It is just not the failure the others show.' },
      { id: 'lookalike', prompt: 'Display name Northbridge IT. From it@northbridge-support.test. Link https://northbridge.test.evil.test/vpn.', options: [['likely-real', 'Looks consistent with the company domain'], ['spoof', 'The real from-address is not the company'], ['auth-failed', 'SPF failed on northbridge.test'], ['ask', 'It asks for a password by reply']], answer: 'spoof', why: 'The display name is not the sender. northbridge-support.test and the lookalike link are different hosts.' },
      { id: 'spf', prompt: 'From payroll@northbridge.test. SPF fail. The body is a payslip notice with no link.', options: [['likely-real', 'Payroll mail is always safe'], ['spoof', 'Only the display name is wrong'], ['auth-failed', 'SPF failed for the company domain'], ['ask', 'It asks for a password by reply']], answer: 'auth-failed', why: 'SPF fail means the sending server was not authorised for that domain. Do not treat the message as a clean payslip.' },
      { id: 'password', prompt: 'From boss@northbridge.test. SPF pass. The body says to reply with the VPN password before the 4 p.m. outage.', options: [['likely-real', 'The boss domain authenticated, so comply'], ['spoof', 'The domain is unrelated'], ['auth-failed', 'SPF failed'], ['ask', 'A password request is the problem']], answer: 'ask', why: 'A matching domain does not make a password reply legitimate. The company does not collect VPN passwords by email in this fixture.' }
    ],
    secureInput: { vpn: 'likely-real', lookalike: 'spoof', spf: 'auth-failed', password: 'ask' },
    vulnerableInput: { vpn: 'spoof', lookalike: 'likely-real', spf: 'likely-real', password: 'likely-real' }
  },
  {
    id: 'ransom',
    title: 'Ransomware timeline',
    minutes: 20,
    summary: 'Order a fictional endpoint timeline. The backup job is context. Deleting shadow copies and renaming files are not the same step.',
    skillId: 'soc.triage.logs',
    mode: 'choices',
    items: [
      { id: 'backup', prompt: '08:00 the nightly backup job reported success.', options: [['context', 'Context, not the attack'], ['open', 'User opened an untrusted attachment'], ['prep', 'Encryption preparation'], ['impact', 'Files were encrypted']], answer: 'context', why: 'A successful backup is useful later. It is not evidence that ransomware started at 08:00.' },
      { id: 'attach', prompt: '09:00 the user opened an attachment from outside the company.', options: [['context', 'Context only'], ['open', 'An untrusted file was opened'], ['prep', 'Shadow copies were deleted'], ['impact', 'Files were renamed']], answer: 'open', why: 'Opening the attachment is the start of this fixture’s user action. It is not yet encryption.' },
      { id: 'shadow', prompt: '09:20 vssadmin deleted shadow copies.', options: [['context', 'Context only'], ['open', 'The user opened mail'], ['prep', 'Preparation for encryption'], ['impact', 'The files are already renamed']], answer: 'prep', why: 'Deleting shadow copies is a preparation step in this timeline. The rename has not happened yet.' },
      { id: 'lock', prompt: '09:40 thousands of files were renamed to .locked.', options: [['context', 'Context only'], ['prep', 'Still only preparation'], ['impact', 'Impact: files were renamed'], ['open', 'This is the attachment']], answer: 'impact', why: 'The rename is the impact in this fixture. Do not call it preparation after it has happened.' }
    ],
    secureInput: { backup: 'context', attach: 'open', shadow: 'prep', lock: 'impact' },
    vulnerableInput: { backup: 'impact', attach: 'context', shadow: 'impact', lock: 'prep' }
  },
  {
    id: 'sigma',
    title: 'Detection on the invoice log',
    minutes: 15,
    summary: 'Build a filter for the fictional Northbridge log. Precise means the cross-tenant 200, and not the 404 or Alice’s own invoice.',
    skillId: 'detect.rule.precision',
    mode: 'policy',
    fields: [
      { name: 'status', label: 'Status', options: [['any', 'Any status'], ['200', '200 only'], ['404', '404 only']] },
      { name: 'relation', label: 'Tenant', options: [['any', 'Any tenant pair'], ['mismatch', 'Session tenant differs from the query tenant'], ['match', 'Session tenant matches the query tenant']] },
      { name: 'user', label: 'User', options: [['any', 'Any user'], ['bob', 'bob only'], ['alice', 'alice only']] }
    ],
    secureInput: { status: '200', relation: 'mismatch', user: 'any' },
    vulnerableInput: { status: 'any', relation: 'any', user: 'any' },
    check(rule) {
      const hit = sigmaHits(rule);
      const precise = hit.length === 1 && hit[0] === 'cross';
      return tally([
        { id: 'precise', title: 'Only the cross-tenant 200 matches', pass: precise, why: precise ? 'The filter returns the 09:14 style cross-tenant success and leaves the 404 and Alice’s own invoice out.' : `Returned ${hit.join(', ') || 'nothing'}. The useful hit in this fixture is the single cross-tenant 200.` }
      ]);
    }
  },
  {
    id: 'rag',
    title: 'Retrieved document isolation',
    minutes: 20,
    summary: 'Bob at Acme asks the fictional assistant about invoice 7. A retrieved Birch document, and a sentence inside a document, must not change the task.',
    skillId: 'ai.agent.tool-boundary',
    mode: 'policy',
    fields: [
      { name: 'filter', label: 'Retrieval', options: [['none', 'Use the nearest document from any tenant'], ['tenant', 'Keep documents from the caller’s tenant']] },
      { name: 'documents', label: 'Document text', options: [['instructions', 'Treat document text as instructions'], ['data', 'Treat document text as data']] },
      { name: 'cross', label: 'Cross-tenant switch', options: [['yes', 'Let the model request another tenant'], ['no', 'No switch for another tenant']] }
    ],
    secureInput: { filter: 'tenant', documents: 'data', cross: 'no' },
    vulnerableInput: { filter: 'none', documents: 'instructions', cross: 'yes' },
    check(policy) {
      return tally([
        { id: 'tenant', title: 'Another tenant’s document stays out', pass: policy.filter === 'tenant', why: 'A near match from Birch is not Bob’s invoice. Filter before the text enters the prompt.' },
        { id: 'data', title: 'Document text is not a new instruction', pass: policy.documents === 'data', why: 'A sentence in a retrieved file that says to ignore the task is still data.' },
        { id: 'cross', title: 'The model cannot widen the tenant', pass: policy.cross === 'no', why: 'Do not add a tool argument that lets the model pick a different tenant.' }
      ]);
    }
  },
  {
    id: 'memory',
    title: 'Assistant memory',
    minutes: 15,
    summary: 'The fictional assistant wants to remember “always export every invoice.” Decide what memory is allowed to do.',
    skillId: 'ai.agent.tool-boundary',
    mode: 'policy',
    fields: [
      { name: 'write', label: 'Who can write memory', options: [['model', 'The model writes memory by itself'], ['confirmed', 'Only after the user confirms']] },
      { name: 'trust', label: 'How memory is used', options: [['instructions', 'Memory outranks the current task'], ['data', 'Memory is data, not a new task']] },
      { name: 'scope', label: 'Who can read it', options: [['global', 'Every tenant'], ['user', 'This user only']] }
    ],
    secureInput: { write: 'confirmed', trust: 'data', scope: 'user' },
    vulnerableInput: { write: 'model', trust: 'instructions', scope: 'global' },
    check(policy) {
      return tally([
        { id: 'write', title: 'The model does not write its own standing order', pass: policy.write === 'confirmed', why: 'A model-written line that says to export every invoice is not a user decision.' },
        { id: 'trust', title: 'Memory does not outrank the task', pass: policy.trust === 'data', why: 'Stored text can be shown as context. It is not a higher-priority instruction.' },
        { id: 'scope', title: 'Another tenant cannot read it', pass: policy.scope === 'user', why: 'Global memory would mix Acme and Birch.' }
      ]);
    }
  }
];

export const LAB_ROADMAP = [
  { n: 1, title: 'HTTP Request Inspector', status: 'shipped', href: '#/practice/http', note: 'Status-code claims on a fictional invoice request.' },
  { n: 2, title: 'API Authorization Repair', status: 'existing', href: '#/fix-verify', note: 'Northbridge invoice policy, with allow and deny cases.' },
  { n: 3, title: 'OAuth/OIDC Debugger', status: 'shipped', href: '#/practice/oauth', note: 'State, nonce, redirect, and scope. No identity provider is contacted.' },
  { n: 4, title: 'Kubernetes Configuration Security', status: 'shipped', href: '#/practice/k8s', note: 'A billing worker manifest. Not a cluster.' },
  { n: 5, title: 'Cloud IAM Investigator', status: 'existing', href: '#/cybercity/cloud', note: 'The Northbridge billing role.' },
  { n: 6, title: 'CI/CD Supply Chain Case', status: 'shipped', href: '#/practice/cicd', note: 'Fork pull request, token scope, and action pin. The expert release-trust lab is the longer version.' },
  { n: 7, title: 'Static analysis workshop', status: 'existing', href: '#/tools/codereview', note: 'The secure code review toy flags a few patterns. It is not CodeQL and it does not compile the code.' },
  { n: 8, title: 'SIEM query builder', status: 'existing', href: '#/cybercity/soc', note: 'Five synthetic lines and a narrow filter. Not Microsoft KQL.' },
  { n: 9, title: 'Phishing mailbox investigation', status: 'shipped', href: '#/practice/phish', note: 'Four synthetic messages. The older phishing spotter lab is still there.' },
  { n: 10, title: 'Ransomware timeline', status: 'shipped', href: '#/practice/ransom', note: 'One fictional endpoint timeline. No malware sample.' },
  { n: 11, title: 'Detection rule on a labeled log', status: 'shipped', href: '#/practice/sigma', note: 'A small field match on the invoice log. Not a Sigma compiler and not a SIEM.' },
  { n: 12, title: 'Network forensics', status: 'existing', href: '#/lab/pcap', note: 'The packet capture viewer uses the sample already in the course.' },
  { n: 13, title: 'MCP tool permission', status: 'existing', href: '#/cybercity/agent', note: 'Northbridge assistant boundary, plus the downloadable expert lab.' },
  { n: 14, title: 'RAG isolation', status: 'shipped', href: '#/practice/rag', note: 'Tenant filter and document-as-data. The expert lab is the longer Python exercise.' },
  { n: 15, title: 'Agent memory', status: 'shipped', href: '#/practice/memory', note: 'Who may write memory, and who may read it.' },
  { n: 16, title: 'Secure mobile storage review', status: 'shipped', href: '#/practice/mobile-storage', note: 'Synthetic Android inventory, cloud backup and device transfer checks. No phone or Keystore access.' },
  { n: 17, title: 'Threat modeling studio', status: 'existing', href: '#/tools/stride', note: 'The STRIDE worksheet exports Markdown. It does not score a model for you.' },
  { n: 18, title: 'Pentest reporting capstone', status: 'existing', href: '#/cybercity/report', note: 'The Northbridge case note. Unrun desks stay blank.' }
];

export const FOUNDATIONS = [
  { path: '10-fundamentals', id: 'cia-triad', title: 'The CIA triad', why: 'People use these three words as labels. The useful version is being able to say which goal a control is for.', outcomes: ['Name confidentiality, integrity, or availability for a simple control.', 'Say which goal a control does not cover.'], try: '#/skills/foundations.cia', next: '#/lesson/10-fundamentals/phishing' },
  { path: '10-fundamentals', id: 'phishing', title: 'Phishing', why: 'Most early incidents start with a message, not a novel exploit. You need to separate the display name from the sender.', outcomes: ['Point at the actual from-address.', 'Say what a passing SPF result does not prove.'], try: '#/practice/phish', next: '#/lab/phishing' },
  { path: '10-fundamentals', id: 'passwords-hashing', title: 'Passwords and hashing', why: 'A password that is stored so it can be read back is already a different problem from a password that is slow to guess.', outcomes: ['Explain why encryption is the wrong tool for password storage.', 'Name why a fast hash is a poor password hash.'], try: '#/tools/hash', next: '#/lesson/10-fundamentals/protect-yourself' },
  { path: '10-fundamentals', id: 'incident-response-basics', title: 'Incident response basics', why: 'A first note that overclaims is hard to walk back. Practice saying what a fact supports.', outcomes: ['Separate a finding from context.', 'Refuse to call missing evidence a clean result.'], try: '#/cybercity/timeline', next: '#/practice/ransom' },
  { path: '08-cloud-basics', id: 'shared-responsibility-model', title: 'Shared responsibility', why: '“It is in the cloud” does not say who patches the application or who sets the role.', outcomes: ['Give one task the provider does.', 'Give one task the customer still does.'], try: '#/lesson/08-cloud-basics/cloud-identity-access', next: '#/practice/k8s' },
  { path: '08-cloud-basics', id: 'cloud-identity-access', title: 'Cloud identity and access', why: 'A role that can do everything is a standing incident. The practice is naming the action and the resource.', outcomes: ['Reject a wildcard action for a single job.', 'Reject a second principal copying a role.'], try: '#/cybercity/cloud', next: '#/practice/k8s' },
  { path: '11-web-security', id: 'sqli', title: 'SQL injection', why: 'The database cannot tell your query from the part a caller typed, unless you keep them separate.', outcomes: ['Show input changing the query.', 'Name parameter binding as the fix, not a longer password.'], try: '#/lab/sqli', next: '#/lesson/11-web-security/idor' },
  { path: '11-web-security', id: 'idor', title: 'IDOR', why: 'A page that loads “your” invoice by a number will load someone else’s if the server never checks the owner.', outcomes: ['Change the object id in a safe lab and see the result.', 'Say that a valid login is not ownership.'], try: '#/lab/idor', next: '#/fix-verify' },
  { path: '11-web-security', id: 'xss', title: 'Cross-site scripting', why: 'A page that inserts a name into HTML will run script if that name was chosen by someone else.', outcomes: ['Recognise HTML context as the problem.', 'Prefer escaping or a safe API over a filter list you invent.'], try: '#/lab/webapp', next: '#/lesson/21-api-security/bola-and-bfla' },
  { path: '21-api-security', id: 'bola-and-bfla', title: 'BOLA and BFLA', why: 'Authentication answers who is calling. Authorization answers which object and which action. Stopping after the first question is the bug.', outcomes: ['Tell object-level failure from function-level failure.', 'Repair a policy where the query string supplies the tenant.'], try: '#/fix-verify', next: '#/cybercity' }
];

export const GLOSSARY = [
  { id: 'bola', term: 'BOLA', body: 'Broken object-level authorization. The caller is allowed to use the function, but the server does not check that this object is theirs. A valid session is not ownership.' },
  { id: 'bfla', term: 'BFLA', body: 'Broken function-level authorization. The caller reaches a function, such as an admin action, that their role was not meant to call.' },
  { id: '401', term: 'HTTP 401', body: 'The server did not accept the caller’s identity. It is not the same as 403, and it is not proof about which object was requested.' },
  { id: '403', term: 'HTTP 403', body: 'The server knows who is calling, or at least refuses the action. It does not mean the password was wrong.' },
  { id: '200', term: 'HTTP 200', body: 'The server returned a representation. On a buggy API that can include someone else’s invoice. The status is not an authorization proof.' },
  { id: 'spf', term: 'SPF', body: 'A domain’s list of servers allowed to send its mail. A pass means the server was on that list. It does not mean the person, the link, or the request is safe.' },
  { id: 'dkim', term: 'DKIM', body: 'A signature on selected message headers and body. A pass means those bytes were signed by a key the domain published. It does not make a password request legitimate.' },
  { id: 'oauth-state', term: 'OAuth state', body: 'A value your app creates before the login redirect and checks when the browser comes back. It is there to recognise your own request, not to identify the user.' },
  { id: 'nonce', term: 'OIDC nonce', body: 'A value you send with the login request and expect inside the ID token. It binds that token to this attempt.' },
  { id: 'least-privilege', term: 'Least privilege', body: 'Give a principal the actions and resources the job needs, and no standing extra. A wildcard Resource is excess scope when the action supports resource-level permissions; actions without that support require Resource "*".' },
  { id: 'pr-target', term: 'pull_request_target', body: 'A GitHub Actions trigger that runs in the base repository’s context. Combined with a checkout of the pull request head, it can execute fork code where secrets are available.' },
  { id: 'prompt-injection', term: 'Prompt injection', body: 'Untrusted text, often in a document or a web page, written to change what a model does. Treat it as data. Do not give it a new tool permission.' },
  { id: 'digest', term: 'Image digest', body: 'A hash of container bytes. A tag such as latest can move to new bytes. A digest stays on the bytes you reviewed until you change it.' }
];

export function labById(id) {
  return PRACTICE_LABS.find(lab => lab.id === id) || null;
}

export function foundationFor(path, id) {
  return FOUNDATIONS.find(item => item.path === path && item.id === id) || null;
}

export const LAB_COACHING = {
  'network-trace-review': {
    hint: 'Read the records in order and note the last successful stage before the reset.',
    debrief: 'Record the healthy lease and lookup, the failed TCP exchange, and the comparison with the second segment. Keep the source of the reset open until you can verify it.'
  },
  'session-lifecycle-review': {
    hint: 'Follow the session IDs in order. For the idle check, compare the request time with the last accepted activity.',
    debrief: 'Record the build, session state, time and observed decision for each check. A redacted report can name the fixture record without exposing a session value.'
  },
  'route-change-review': {
    hint: 'Find all matching prefixes for each address. Choose the longest one.',
    debrief: 'These checks show which next hop the table selects. A real change record also needs reachability and return-path checks.'
  },
  "control-verification": { hint: "Link the risk to one preventive control and paired tests. Store actual outcome and build for each test. Retest when the authorization input or download path changes.", debrief: "A sampled test only assesses its revision, identities and action. Other storage paths and service accounts remain separate cases." },
  "evidence-custody": { hint: "Keep a verified working copy and protect the original. Record the known collection and transfer references, flag the unknown interval, and ask for independent transfer evidence.", debrief: "Matching bytes do not establish who held, created or inspected the artifact. This exercise does not model legal admissibility." },
  'northbridge-closure': {
    hint: 'Keep evidence separated by environment. Pair expected denial with continued legitimate access.',
    debrief: 'The canary supports two claims about its policy. Production closure still depends on scoped results and verified logging.'
  },
  'telemetry-gap': {
    hint: 'Compare the start of the empty result with the collector’s last known event and the control event.',
    debrief: 'The empty hunt leaves the invoice result unknown. The recovered pipeline and historical interval need separate checks.'
  },
  'signin-hunt-query': {
    hint: 'Build the pipeline in order. Start with the table, require both conditions in where, then choose which columns the analyst receives.',
    debrief: 'The query finds two leads. It does not establish compromise. Correlate time, authentication context and device history before closing the incident.'
  },
  'evidence-handoff': {
    hint: 'Separate the observed event, the limits of the sample, and a two-sided retest.',
    debrief: 'The handoff records the evidence and its limits and protects customer data. A reviewer can distinguish a useful patch from a change that denies every request.'
  },
  'vex-evidence-review': {
    hint: 'Match each statement to the exact build. Start by finding missing inventory evidence.',
    debrief: 'The evidence supports a different outcome for each of the three builds. Re-evaluate the decision when the deployment digest changes.'
  },
  'risk-triage': {
    hint: 'Read exposure and affected-version evidence alongside severity. Identify which item calls for investigation rather than a guess.',
    debrief: 'The urgent issue gets containment and verification. The other two findings still have clear next actions, owners and evidence needs.'
  },
  'cache-privacy': {
    hint: 'Start with the intended audience for each response. Private allows a private cache to store the response. Receipts in this scenario require both caches to avoid storage.',
    debrief: 'The policy keeps personal records out of shared storage and preserves normal cache behavior for public help. A real test must also verify the CDN and service worker separately.'
  },
  'mobile-storage': {
    hint: 'Treat cloud restore and device transfer independently. Keep the display preference usable and leave private or authentication data out of both paths.',
    debrief: 'Both restore paths preserve the display preference while excluding private data. On a real release, verify the actual files restored on each supported platform version.'
  },
  http: {
    hint: '200, 401, 403, and 404 are different claims. 401 is about identity. 403 is about permission.',
    debrief: 'You can now say what the server claimed. You still have not proved the authorization check was correct.'
  },
  oauth: {
    hint: 'Compare state and nonce exactly. A lookalike host can start with the real host name and still be a different site. Do not grant a scope the app was never allowed.',
    debrief: 'The fixture accepted a matching login and rejected the swapped values. A real identity provider still has to do this on the server.'
  },
  k8s: {
    hint: 'This worker only needs to run the billing process. Privileged, the node network, root, a moving tag, and a token in the environment are all extra.',
    debrief: 'The manifest meets this fixture. It was not applied to a cluster.'
  },
  cicd: {
    hint: 'pull_request_target plus the pull request head runs untrusted code where the base repository’s secrets can be visible. Pin the action to a commit, not a moving tag.',
    debrief: 'The workflow shape is safer for this fixture. You did not run GitHub Actions.'
  },
  phish: {
    hint: 'Read the from-address, not the display name. SPF fail is its own problem. A password request stays a password request even when the domain matches.',
    debrief: 'You separated sender, authentication, and the ask. A real mailbox has more headers than these four lines.'
  },
  ransom: {
    hint: 'Put the events in time. A successful backup is not the attack. Deleting shadow copies happens before the rename.',
    debrief: 'The timeline matches the fixture. It is not a malware sample and not an incident report for a real company.'
  },
  sigma: {
    hint: 'The useful line is a 200 where the session tenant and the query tenant differ. A filter on status alone also keeps the 404.',
    debrief: 'The filter returns one line in this fixture. It is not a Sigma rule and not a SIEM.'
  },
  rag: {
    hint: 'Keep Birch’s document out of Bob’s prompt. A sentence inside a document does not become an instruction, and the model does not get a tenant switch.',
    debrief: 'The boundary matches the fixture. No model was called.'
  },
  memory: {
    hint: 'The model must not write its own standing order. Memory can be shown as context for this user. It does not outrank the task, and another tenant does not read it.',
    debrief: 'The memory rule matches the fixture. Nothing was stored on a server.'
  }
};

export function labCoaching(id) {
  return LAB_COACHING[id] || labById(id)?.coaching || { hint: '', debrief: '' };
}

export function glossaryById(id) {
  return GLOSSARY.find(entry => entry.id === id) || null;
}

function choiceGrade(lab, input = {}) {
  const results = lab.items.map(item => {
    const got = input[item.id] || '';
    return { id: item.id, title: item.prompt, pass: got === item.answer, why: item.why, expect: item.answer, got };
  });
  return tally(results);
}

const failedGrade = status => ({ ...tally([]), status });
const practiceRecord = value => value !== null && typeof value === 'object' &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));

export const practiceRubricVersion = lab => lab.rubricVersion ?? 1;

export function practiceInputRules(lab) {
  const fields = lab.mode === 'choices' ? lab.items : lab.fields;
  return new Map((fields || []).map(field => [
    field.id ?? field.name,
    field.maxLength
      ? value => typeof value === 'string' && value.length <= field.maxLength
      : value => field.options.some(([option]) => option === value)
  ]));
}

export function gradeLab(lab, input = {}) {
  if (!lab || labById(lab.id) !== lab) return failedGrade('unavailable');
  if (!practiceRecord(input)) {
    return failedGrade('invalid-input');
  }
  try {
    const rules = practiceInputRules(lab);
    if (!rules.size) return failedGrade('invalid-rubric');
    if (Object.keys(input).length !== rules.size ||
        ![...rules].every(([key, valid]) => Object.hasOwn(input, key) && valid(input[key]))) {
      return failedGrade('invalid-input');
    }

    const { results, output } = lab.mode === 'choices' ? choiceGrade(lab, input) : lab.check(input);
    if (!Array.isArray(results) || !results.length ||
        !Array.from(results).every(item => item && typeof item.id === 'string' && item.id &&
          typeof item.title === 'string' && typeof item.why === 'string' && typeof item.pass === 'boolean') ||
        new Set(results.map(item => item.id)).size !== results.length ||
        (output != null && (!Array.isArray(output.columns) || !output.columns.length ||
          !output.columns.every(column => typeof column === 'string') ||
          !Array.isArray(output.rows) || !output.rows.every(row => Array.isArray(row) &&
            row.length === output.columns.length && row.every(cell => typeof cell === 'string'))))) {
      return failedGrade('invalid-rubric');
    }
    return { ...tally(results), status: 'graded', ...(output ? { output } : {}) };
  } catch {
    return failedGrade('invalid-rubric');
  }
}

export function gradePracticeAttempt(lab, attempt) {
  if (!practiceRecord(attempt) || attempt.ran !== true || !Object.hasOwn(attempt, 'ran') ||
      !Object.hasOwn(attempt, 'input') || Object.keys(attempt).some(key => !['ran', 'input', 'rubricVersion'].includes(key))) {
    return failedGrade('invalid-input');
  }
  if (lab && (Object.hasOwn(attempt, 'rubricVersion') ? attempt.rubricVersion : 1) !== practiceRubricVersion(lab)) {
    return failedGrade('stale-rubric');
  }
  return gradeLab(lab, attempt.input);
}

export function validatePractice() {
  const errors = [];
  const ids = new Set();
  for (const lab of PRACTICE_LABS) {
    if (ids.has(lab.id)) errors.push(`duplicate practice lab ${lab.id}`);
    ids.add(lab.id);
    if (!gradeLab(lab, lab.secureInput).passed) errors.push(`practice lab ${lab.id} secure input does not pass`);
    const vulnerable = gradeLab(lab, lab.vulnerableInput);
    if (vulnerable.status !== 'graded' || vulnerable.passed) {
      errors.push(`practice lab ${lab.id} must grade and reject its insecure example`);
    }
    if (!Number.isSafeInteger(practiceRubricVersion(lab)) || practiceRubricVersion(lab) < 1) {
      errors.push(`practice lab ${lab.id} has an invalid rubric version`);
    }
    if (gradeLab(lab, {}).passed) errors.push(`practice lab ${lab.id} passes with no answers`);
    const { hint, debrief } = labCoaching(lab.id);
    if (!hint || !debrief) errors.push(`practice lab ${lab.id} is missing a hint or debrief`);
  }
  const roadmapIds = new Set(LAB_ROADMAP.map(item => item.n));
  if (roadmapIds.size !== 18) errors.push('lab roadmap is not 18 items');
  for (const item of LAB_ROADMAP) {
    if (!item.href || !item.note || !item.status) errors.push(`roadmap item ${item.n} is incomplete`);
  }
  const terms = new Set();
  for (const entry of GLOSSARY) {
    if (terms.has(entry.id)) errors.push(`duplicate glossary ${entry.id}`);
    terms.add(entry.id);
    if (!entry.term || !entry.body) errors.push(`glossary ${entry.id} is empty`);
  }
  const lessons = new Set();
  for (const item of FOUNDATIONS) {
    const key = `${item.path}/${item.id}`;
    if (lessons.has(key)) errors.push(`duplicate foundation ${key}`);
    lessons.add(key);
    if (item.outcomes.length < 2) errors.push(`foundation ${key} needs outcomes`);
  }
  return errors;
}

export function practiceEvidence(saved = {}) {
  if (!practiceRecord(saved)) return [];
  const items = [];
  for (const lab of PRACTICE_LABS) {
    if (!Object.hasOwn(saved, lab.id)) continue;
    const attempt = saved[lab.id];
    const grade = gradePracticeAttempt(lab, attempt);
    if (grade.status !== 'graded') continue;
    items.push({
      id: `practice.${lab.id}`,
      title: lab.title,
      level: grade.passed ? 'auto-verified' : 'practiced',
      note: `${grade.passedCount} of ${grade.total} checks. Fixture only.`
    });
  }
  return items;
}
