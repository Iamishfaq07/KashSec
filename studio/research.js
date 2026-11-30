export const WRITEUP_TEMPLATES = {
  investigation: ['Incident summary', 'Evidence', 'What the evidence cannot show', 'Response', 'Recovery verification', 'Next action'],
  review: ['System and scope', 'Observed behavior', 'Impact and open questions', 'Proposed fix', 'Regression checks', 'Next action'],
  report: ['Authorized scope', 'Evidence references', 'Impact and limitations', 'Remediation', 'Verification plan', 'Handoff'],
  interview: ['Decision', 'Evidence', 'Uncertainty', 'Trade-offs', 'How to verify', 'First follow-up'],
  disclosure: ['Authorized scope', 'Evidence summary', 'Impact and prerequisites', 'Remediation', 'Verification', 'Disclosure and follow-up']
};
export const WRITEUP_FIELDS = ['summary', 'evidence', 'limits', 'response', 'verification', 'next'];
export const WRITEUP_FIELD_LIMIT = 800;
export const WRITEUP_COUNT_LIMIT = 16;

export function emptyWriteup() {
  return { template: 'investigation', sections: Object.fromEntries(WRITEUP_FIELDS.map(field => [field, ''])) };
}

export function validWriteup(value) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === 2 && Object.hasOwn(WRITEUP_TEMPLATES, value.template) &&
    value.sections && typeof value.sections === 'object' && !Array.isArray(value.sections) &&
    Object.keys(value.sections).length === WRITEUP_FIELDS.length &&
    WRITEUP_FIELDS.every(field => typeof value.sections[field] === 'string' && value.sections[field].length <= WRITEUP_FIELD_LIMIT);
}

export function draftMarkdown(item, draft) {
  const labels = WRITEUP_TEMPLATES[draft.template];
  return [
    `# Draft: ${item.title}`,
    `Case reference: https://kashsec.com/research/${item.id}/`,
    'Private learner draft. Verify scope and remove personal or sensitive data before sharing.',
    ...WRITEUP_FIELDS.map((field, index) => `## ${labels[index]}\n\n${draft.sections[field]}`)
  ].join('\n\n') + '\n';
}

export function researchMatches(item, { query, topic, kind, unread }, read) {
  if ((topic !== 'all' && !item.topics.includes(topic)) || (kind && kind !== item.kind) || (unread && read)) return false;
  const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const haystack = normalize([item.title, item.summary, item.publisher, item.author, ...item.topics].join(' '));
  return normalize(query).trim().split(/\s+/).every(word => haystack.includes(word));
}

/* Assigned case prompts. Dates are UTC civil days with an exclusive end. */
export const RESEARCH_CASE_SLOTS = [
  {
    id: 'kashsec-cache-privacy-review', start: '2026-11-28', end: '2026-12-05',
    prompt: 'Spend ten minutes sorting the three response types into allowed audiences. Write one check for privacy and one for normal public cache behavior.'
  },
  {
    id: 'kashsec-vex-per-build', start: '2026-12-05', end: '2026-12-12',
    prompt: 'Spend ten minutes matching the two verified inventories to their builds. Write down which deployment remains unknown and what evidence would change that decision.'
  },
  {
    id: 'kashsec-evidence-custody', start: '2026-12-12', end: '2026-12-19',
    prompt: 'Verify a synthetic file digest. Write one integrity claim and one question about the missing transfer.'
  },
  {
    id: 'kashsec-authorized-report', start: '2026-12-19', end: '2026-12-26',
    prompt: 'Draft a scoped finding before opening the self-review. Include one supported claim and one test that would reduce uncertainty.'
  }
];

export function researchCaseOfWeek(today = new Date().toISOString().slice(0, 10)) {
  return RESEARCH_CASE_SLOTS.find(slot => slot.start <= today && today < slot.end) || null;
}

export const CASE_RUBRICS = {
  'kashsec-authorized-report': {
    template: 'report',
    exercise: 'Prepare a finding for the fictional inventory service using the evidence above. Give an assessor enough detail to review the claim within the written scope.',
    checks: [
      ['Scope', 'Names the authorized service and time window. Separates the unapproved system from the assessment.'],
      ['Evidence', 'Identifies T-04 and T-05, the policy revision, and why the paired results matter.'],
      ['Impact', 'Limits the claim to the synthetic record and sampled identities. Identifies the missing historical evidence.'],
      ['Retest', 'Requires a denied non-owner test and an allowed owner test against the same deployed revision.']
    ],
    example: 'Within the approved inventory service window, T-04 shows one unexpected read and T-05 shows expected owner access on R7. The evidence supports a single boundary finding. The scope excludes the billing host and historical impact remains unknown. Verify the deployed revision, then repeat the same allowed and denied fixture cases using redacted references.'
  },
  'kashsec-silent-collector': {
    template: 'interview',
    exercise: 'An interviewer asks whether the empty hunt is enough to close the incident. Explain your decision, the evidence and your first follow-up.',
    checks: [
      ['Decision', 'Leaves the affected interval unresolved and retains the independently available evidence.'],
      ['Evidence', 'Uses the last observed invoice event and the missing control event.'],
      ['Communication', 'Names an owner and a measurable verification outcome.']
    ],
    example: 'I would leave the invoice interval unresolved. Ingestion ended at 09:58 and the 10:04 control event failed to arrive, while sign-in logs kept arriving. I would ask the collector owner to trace the control event and verify a new arrival. Then I would recover or explicitly document the missing interval.'
  },
  'kashsec-cache-privacy-review': {
    template: 'interview',
    exercise: 'An interviewer asks how you would protect personalized responses while keeping public help fast.',
    checks: [
      ['Boundary', 'Distinguishes shared cache storage, browser storage and application behavior.'],
      ['Decision', 'Assigns a cache policy to each response class using its intended audience.'],
      ['Verification', 'Tests confidentiality and normal caching behavior independently.']
    ],
    example: 'I would classify public help separately from personalized summaries and sensitive receipts. The help page stays eligible for shared storage. Personal summaries stay out of shared storage and receipts use no-store. Then I would test two independent identities and verify that anonymous help still benefits from the cache.'
  },
  'kashsec-northbridge-closure': {
    template: 'interview',
    exercise: 'An interviewer asks why you would keep a change open after a green deployment dashboard.',
    checks: [
      ['Scope', 'Distinguishes public availability, canary authorization and production authorization.'],
      ['Trade-off', 'Describes uncertainty without asserting that the patch failed or that production is safe.'],
      ['Verification', 'Requests two-sided tests, version evidence and a healthy collector.']
    ],
    example: 'The green health probe proves public availability. The canary checks prove the intended allow and deny behavior there. I would record those outcomes, assign the collector gap, and keep production verification open until the actual revision and both authorization outcomes are confirmed under working telemetry.'
  }
};
