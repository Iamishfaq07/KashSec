import { esc, researchById } from './model.js';
import { WRITEUP_FIELDS, WRITEUP_TEMPLATES, validWriteup } from './research.js';

export const PORTFOLIO_TITLE = 'KashSec portfolio';
export const PORTFOLIO_LIMITATION = 'Evidence comes from this browser or the learner. It has no independent review or credential status.';
export const PORTFOLIO_BODY_LIMIT = 6000;
export const PORTFOLIO_ARTIFACT_KINDS = ['Finding', 'Patch diff', 'Test output', 'Threat model', 'Incident timeline', 'Case report', 'Risk explanation', 'Reflection'];

const provenance = {
  read: 'Self-reported reading',
  practiced: 'Local practice attempted',
  'auto-verified': 'Local fixture passed',
  'self-reported': 'Self-reported skill'
};

export function portfolioSources(state, entries) {
  return [
    ...Object.entries(state.writeups || {}).flatMap(([id, draft]) => {
      const item = researchById(id);
      if (!item || !validWriteup(draft)) return [];
      const text = WRITEUP_FIELDS.flatMap((field, index) => {
        const body = draft.sections[field].trim();
        return body ? [`${WRITEUP_TEMPLATES[draft.template][index]}\n${body}`] : [];
      }).join('\n\n');
      if (!text) return [];
      return [{ id: `writeup.${id}`, title: item.title, evidence: 'Learner-authored case note', source: `https://kashsec.com/research/${id}/`, text }];
    }),
    ...entries.map(item => ({
      id: item.id, title: item.title, evidence: provenance[item.level], text: item.note
    }))
  ];
}

export function portfolioPacket(sources, selection, artifact) {
  const entries = sources.flatMap(source => {
    if (!selection.has(source.id)) return [];
    const text = String(selection.get(source.id) ?? source.text).slice(0, PORTFOLIO_BODY_LIMIT).trim();
    return text ? [{ ...source, text }] : [];
  });
  if (artifact && PORTFOLIO_ARTIFACT_KINDS.includes(artifact.kind)) {
    const text = artifact.text.slice(0, PORTFOLIO_BODY_LIMIT).trim();
    if (text) entries.push({ id: 'artifact', title: artifact.kind, evidence: 'Learner-supplied artifact', text });
  }
  return { version: 1, title: PORTFOLIO_TITLE, limitation: PORTFOLIO_LIMITATION, entries };
}

function asMarkdownText(text) {
  // A longer fence keeps learner content literal, including embedded Markdown or HTML.
  const fence = '~'.repeat(Math.max(2, ...(text.match(/~+/g) || []).map(run => run.length)) + 1);
  return `${fence}\n${text}\n${fence}`;
}

export function portfolioMarkdown(packet) {
  return [
    `# ${packet.title}`, packet.limitation,
    ...packet.entries.map(entry => [
      `## ${entry.title}`, entry.evidence, entry.source, asMarkdownText(entry.text)
    ].filter(Boolean).join('\n\n'))
  ].join('\n\n') + '\n';
}

export function portfolioText(packet) {
  return [
    packet.title, packet.limitation,
    ...packet.entries.map(entry => [entry.title, entry.evidence, entry.source, entry.text].filter(Boolean).join('\n'))
  ].join('\n\n');
}

export function portfolioHtml(packet) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${esc(packet.title)}</title>
<style>body{margin:2rem auto;padding:0 1rem;max-width:50rem;color:#20252a;background:#fff;font:1rem/1.55 system-ui}section{border-top:1px solid #cbd1d6;margin:1.5rem 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}p{overflow-wrap:anywhere}</style>
</head>
<body><main>
<h1>${esc(packet.title)}</h1><p>${esc(packet.limitation)}</p>
${packet.entries.map(entry => `<section><h2>${esc(entry.title)}</h2><p>${esc(entry.evidence)}</p>
${entry.source ? `<p>Case reference: ${esc(entry.source)}</p>` : ''}
<pre>
${esc(entry.text)}</pre></section>`).join('\n')}
</main></body>
</html>
`;
}
