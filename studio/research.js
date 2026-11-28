export const WRITEUP_TEMPLATES = {
  investigation: ['Incident summary', 'Evidence', 'What the evidence cannot show', 'Response', 'Recovery verification', 'Next action'],
  review: ['System and scope', 'Observed behavior', 'Impact and open questions', 'Proposed fix', 'Regression checks', 'Next action'],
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
