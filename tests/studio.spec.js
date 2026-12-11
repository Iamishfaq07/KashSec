#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validatePractice, gradeLab, gradePracticeAttempt, labById, practiceEvidence, foundationFor } from '../studio/practice.js';
import { portfolioSources } from '../studio/portfolio.js';
import {
  CERT_TRACKS, PATH_SKILL_LINKS, PENTEST_EXCHANGE, RESEARCH, SECURE_AGENT_POLICY, SECURE_IAM_POLICY, SECURE_INVOICE_POLICY, SKILLS, SOC_EVENTS, VULNERABLE_AGENT_POLICY, VULNERABLE_IAM_POLICY, VULNERABLE_INVOICE_POLICY,
  buildStudyPlan, buildStartRoute, careerGaps, coachAnswer, coverage, esc, explainNext, gradeAgentPolicy, gradeHunt, gradeIamPolicy, gradeInvoicePolicy, gradePentest, gradeTimeline, gradeTriage, localISODate, northbridgeReport, passportEntries, passportJson, passportMarkdown, reviewQueue, scoreTrack, shiftQueue, securityPlusObjectiveHtml, studioPages, summarizeCareerSkills, validateStudio
} from '../studio/model.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pathIds = fs.readdirSync(path.join(root, 'course')).filter(name => /^\d{2}-/.test(name)).sort();
assert.deepEqual(Object.keys(PATH_SKILL_LINKS).sort(), pathIds, 'every course path has Studio skill links');
const errors = validateStudio().concat(validatePractice());
assert.deepEqual(errors, [], errors.join('\n'));
assert.equal(esc('<script>"&"</script>'), '&lt;script&gt;&quot;&amp;&quot;&lt;/script&gt;');

for (const [edition, count] of [['SY0-701', 28], ['SY0-801', 27]]) {
  const outline = securityPlusObjectiveHtml(edition);
  const objectives = [...outline.matchAll(/<strong>([1-5]\.[1-9]) · /g)].map(match => match[1]);
  assert.equal(new Set(objectives).size, count);
  for (const [, lesson] of outline.matchAll(/href="#\/lesson\/([a-z0-9/-]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, 'course', lesson + '.md')), lesson);
  }
}
for (const skill of SKILLS) {
  for (const lesson of skill.lessons) {
    assert.ok(fs.existsSync(path.join(root, 'course', lesson.path, `${lesson.id}.md`)), `${skill.id} lesson ${lesson.path}/${lesson.id}`);
  }
}
for (const track of CERT_TRACKS) {
  for (const objective of track.objectives) {
    const lesson = objective.lesson;
    assert.ok(fs.existsSync(path.join(root, 'course', lesson.path, `${lesson.id}.md`)), `${objective.id} lesson`);
  }
}
const experts = fs.readFileSync(path.join(root, 'expert-labs.js'), 'utf8');
assert.ok(experts.includes('tenant-boundary') && experts.includes('agent-tool-boundary'));
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
for (const skill of SKILLS) {
  for (const lab of skill.labs) assert.match(app, new RegExp(`id:'${lab.id}'`));
  for (const tool of skill.tools) assert.match(app, new RegExp(`id:'${tool.id}'`));
}

const secure = gradeInvoicePolicy(SECURE_INVOICE_POLICY);
assert.equal(secure.passed, true);
assert.equal(secure.passedCount, 7);
const open = gradeInvoicePolicy(VULNERABLE_INVOICE_POLICY);
assert.equal(open.passed, false);
assert.ok(open.results.some(result => result.id === 'other-tenant' && result.pass === false));
assert.ok(open.results.some(result => result.id === 'spoof-role' && result.pass === false));

const track = CERT_TRACKS.find(item => item.id === 'security-plus');
const perfect = Object.fromEntries(track.questions.map(question => [question.id, question.answer]));
assert.equal(scoreTrack(track, perfect).correct, track.questions.length);
const [firstQuestion] = track.questions;
const partial = scoreTrack(track, { [firstQuestion.id]: firstQuestion.answer });
assert.equal(partial.missed.length, 0);
assert.equal(partial.unanswered, track.questions.length - 1);
assert.equal(scoreTrack(track, { [firstQuestion.id]: firstQuestion.choices.length }).unanswered, track.questions.length);
assert.equal(scoreTrack(track, null).unanswered, track.questions.length);
const [firstObjective, secondObjective, thirdObjective] = track.objectives;
const coverageResult = coverage(track, { [firstObjective.id]: 'constructor', [secondObjective.id]: ['practiced'], [thirdObjective.id]: 'demonstrated' });
assert.equal(coverageResult.touched, 1);
assert.equal(coverageResult.demonstrated, 1);
assert.equal(coverage(track, null).touched, 0);

const plan = buildStudyPlan(track, { minutesPerDay: 30, start: '2026-11-18', examDate: '2026-11-19', today: '2026-11-18' });
assert.ok(plan.days.length > 1);
assert.equal(plan.overflowsExam, true);
assert.equal(plan.days[0].date, '2026-11-18');
assert.equal(localISODate(new Date(2026, 10, 18, 1, 15)), '2026-11-18');
const long = { id: 'fixture', objectives: [{ id: 'session', minutes: 90 }] };
const dates = { today: '2028-02-28', start: '2028-02-28', minutesPerDay: 15 };
const chunks = buildStudyPlan(long, { ...dates, weekdays: [1, 2], examDate: '2028-03-14' });
assert.deepEqual(chunks.days.map(day => day.date), ['2028-02-28','2028-02-29','2028-03-06','2028-03-07','2028-03-13','2028-03-14']);
assert.ok(chunks.days.every(day => day.minutes === 15 && !day.overload));
assert.equal(chunks.totalMinutes, 90);
assert.equal(chunks.overflowsExam, false);
assert.equal(buildStudyPlan(long, { ...dates, weekdays: [1, 2], examDate: '2028-03-13' }).overflowsExam, true);
const dst = buildStudyPlan(long, { ...dates, start: '2026-10-31', today: '2026-10-31' });
assert.deepEqual(dst.days.slice(0, 3).map(day => day.date), ['2026-10-31', '2026-11-01', '2026-11-02']);
const indivisible = buildStudyPlan({ ...long, objectives: [{ ...long.objectives[0], indivisible: true }] }, dates);
assert.equal(indivisible.days.length, 1);
assert.equal(indivisible.days[0].overload, true);
for (const patch of [{ weekdays: [] }, { weekdays: [8] }, { minutesPerDay: 15.25 }, { examDate: '2027-02-28' }, { examDate: '2028-02-30' }, { start: 'bad' }]) {
  assert.throws(() => buildStudyPlan(long, { ...dates, ...patch }), RangeError);
}
assert.throws(() => buildStudyPlan({ ...long, objectives: [{ id: 'bad', minutes: 1.5 }] }, dates), RangeError);

const first = explainNext([]);
assert.equal(first.skill.id, 'foundations.cia');
const second = explainNext(['foundations.cia']);
assert.equal(second.skill.id, 'networking.dns.resolution');
assert.match(second.reason, /Confidentiality, integrity, and availability/);

const triage = gradeTriage(Object.fromEntries(SOC_EVENTS.map(event => [event.id, event.verdict])));
assert.equal(triage.passed, true);
assert.equal(triage.total, 5);
assert.equal(gradeTriage({ cross: 'expected' }).passed, false);
const precise = gradeHunt('api', 'tenant=birch');
assert.deepEqual(precise.ids, ['cross']);
assert.equal(precise.precise, true);
assert.equal(gradeHunt('api', 'status=200').precise, false);
assert.equal(gradePentest(PENTEST_EXCHANGE.answer).pass, true);
assert.equal(gradePentest(0).pass, false);
const review = reviewQueue(track, { 'secplus.q1': 0 });
assert.equal(review[0].objectiveId, 'secplus.architecture');
assert.equal(reviewQueue(track, perfect).length, 0);
assert.equal(gradeIamPolicy(SECURE_IAM_POLICY).passed, true);
assert.equal(gradeIamPolicy(VULNERABLE_IAM_POLICY).passed, false);
assert.equal(gradeAgentPolicy(SECURE_AGENT_POLICY).passed, true);
assert.equal(gradeAgentPolicy(VULNERABLE_AGENT_POLICY).passed, false);
assert.equal(gradeTimeline({ login: 'context', cross: 'finding', gap: 'exclude', reset: 'exclude' }).passed, true);
assert.equal(gradeTimeline({ cross: 'context' }).passed, false);
assert.match(northbridgeReport({}), /Assistant boundary not checked/);
const emptyReport = northbridgeReport({});
assert.match(emptyReport, /billing\.northbridge\.test/);
assert.match(emptyReport, /Not checked/);
assert.equal(emptyReport.includes('All invoice fixture cases passed'), false);
const passedReport = northbridgeReport({ fix: { ran: true, policy: SECURE_INVOICE_POLICY, notes: '' }, cybercity: { iamRan: true, iam: SECURE_IAM_POLICY } });
assert.match(passedReport, /All invoice fixture cases passed/);
assert.match(passedReport, /billing function only/);
const record = passportEntries({ fix: { ran: true, policy: VULNERABLE_INVOICE_POLICY }, cybercity: { iamRan: true, iam: SECURE_IAM_POLICY }, researchRead: ['owasp-api'], mastered: ['foundations.cia'] });
assert.equal(record.find(item => item.id === 'northbridge.policy').level, 'practiced');
assert.equal(passportEntries({ fix: { ran: true, policy: SECURE_INVOICE_POLICY } }).find(item => item.id === 'northbridge.policy').level, 'auto-verified');
assert.equal(record.find(item => item.id === 'northbridge.iam').level, 'auto-verified');
assert.equal(record.find(item => item.id === 'read.owasp-api').level, 'read');
assert.equal(record.find(item => item.id === 'skill.foundations.cia').level, 'self-reported');
assert.match(coachAnswer('next', { mastered: [] }).body, /starting skill/);
assert.match(coachAnswer('invoice', {}).body, /have not run/);
assert.equal(SKILLS.length > 7, true);
const oauth = labById('oauth');
assert.equal(gradeLab(oauth, oauth.secureInput).passed, true);
for (const unavailable of [undefined, labById('retired-lab'), { ...oauth, check: () => ({ results: [] }) }]) {
  assert.deepEqual(gradeLab(unavailable, oauth.secureInput), {
    results: [], total: 0, passedCount: 0, passed: false, status: 'unavailable'
  });
}
for (const input of [null, [], {}, { ...oauth.secureInput, unexpected: true }, Object.create(oauth.secureInput)]) {
  assert.equal(gradeLab(oauth, input).status, 'invalid-input');
}
const brokenRubric = labById('mobile-storage');
const originalCheck = brokenRubric.check;
try {
  for (const check of [
    () => ({ results: [], passed: true }),
    () => ({ results: [{ id: 'broken', title: 'Broken', why: '', pass: 'true' }] }),
    () => ({ ...originalCheck(brokenRubric.secureInput), output: { columns: ['A'], rows: [[{}]] } }),
    () => { throw new Error('Bad checker'); }
  ]) {
    brokenRubric.check = check;
    const grade = gradeLab(brokenRubric, brokenRubric.secureInput);
    assert.equal(grade.status, 'invalid-rubric');
    assert.equal(grade.passed, false);
  }
} finally {
  brokenRubric.check = originalCheck;
}

const stale = { ran: true, input: oauth.secureInput, rubricVersion: 2 };
assert.equal(gradePracticeAttempt(oauth, stale).status, 'stale-rubric');
for (const practice of [
  null, Object.create({ oauth: { ran: true, input: oauth.secureInput } }),
  { oauth: stale }, { oauth: { ran: 'true', input: oauth.secureInput } },
  { oauth: { ran: true, input: oauth.secureInput, unexpected: true } },
  { oauth: { ran: true, input: [] } }, { 'retired-lab': { ran: true, input: oauth.secureInput } }
]) {
  const state = { practice };
  assert.deepEqual(practiceEvidence(practice), []);
  assert.deepEqual(portfolioSources(state, passportEntries(state)), []);
}

assert.deepEqual(gradeLab(oauth, { ...oauth.secureInput, redirect: 'prefix' }).results.filter(result => !result.pass).map(result => result.id), ['redirect']);
assert.equal(practiceEvidence({ oauth: { ran: true, input: oauth.vulnerableInput } })[0].level, 'practiced');
assert.equal(practiceEvidence({ oauth: { ran: true, input: oauth.secureInput } })[0].level, 'auto-verified');
const downloaded = JSON.parse(passportJson({ mastered: ['foundations.cia'] }));
assert.match(downloaded.limitation, /Not a certificate/);
assert.equal(downloaded.careerGaps.length, 24);
assert.equal(downloaded.careerGaps.find(item => item.id === 'soc').have, 1);
assert.equal(downloaded.careerGaps.find(item => item.id === 'mobile').total, 2);
assert.match(passportMarkdown({ mastered: ['foundations.cia'] }), /Mobile Security Tester: 0 of 2 mapped/);
for (const skill of SKILLS) {
  for (const lesson of skill.lessons) {
    assert.ok(fs.existsSync(path.join(root, 'course', lesson.path, `${lesson.id}.md`)), `${skill.id} lesson ${lesson.id}`);
  }
  for (const lab of skill.labs) assert.ok(fs.existsSync(path.join(root, 'labs', `${lab.id}.html`)), `${skill.id} lab ${lab.id}`);
  for (const tool of skill.tools) assert.ok(fs.existsSync(path.join(root, 'tools', `${tool.id}.html`)), `${skill.id} tool ${tool.id}`);
  for (const lab of skill.expertLabs) assert.ok(fs.existsSync(path.join(root, 'expert-labs', `${lab.id}.html`)), `${skill.id} expert ${lab.id}`);
  for (const lab of skill.practice || []) assert.ok(fs.existsSync(path.join(root, 'practice', lab.id, 'index.html')), `${skill.id} practice ${lab.id}`);
}
assert.equal(foundationFor('10-fundamentals', 'cia-triad').title, 'The CIA triad');
assert.equal(foundationFor('10-fundamentals', 'missing'), null);
const shift = shiftQueue({});
assert.equal(shift.length, 8);
assert.equal(shift.every(item => item.level === 'not-started'), true);
const verifiedShift = shiftQueue({ practice: { phish: { ran: true, input: labById('phish').secureInput } }, cybercity: { triageRan: true, triage: Object.fromEntries(SOC_EVENTS.map(event => [event.id, event.verdict])) } });
assert.equal(verifiedShift.find(item => item.id === 'phish').level, 'verified');
assert.equal(verifiedShift.find(item => item.id === 'invoice-api').level, 'verified');
assert.equal(verifiedShift.find(item => item.id === 'ransom').level, 'not-started');

assert.ok(RESEARCH.some(item => item.kind === 'original-kashsec'));
assert.ok(RESEARCH.filter(item => item.kind === 'curated-external').every(item => item.url.startsWith('https://')));
assert.equal(new Set(RESEARCH.map(item => item.id)).size, RESEARCH.length);

const oscp = CERT_TRACKS.find(item => item.id === 'oscp-plus');
assert.match(oscp.versions[0].note, /23 hours and 45 minutes/);
assert.match(oscp.versions[0].note, /scaled scoring/);
const sc200 = CERT_TRACKS.find(item => item.id === 'sc-200');
assert.match(sc200.versions[0].note, /21 October 2026/);
assert.deepEqual(sc200.domains.map(domain => domain.weight), ['40–45%', '35–40%', '20–25%']);

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
for (const page of studioPages()) {
  const html = fs.readFileSync(path.join(root, page.file), 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  assert.equal(canonical, `https://kashsec.com${page.path}`, page.file);
  assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), page.file);
  assert.equal((html.match(/<main\b[\s\S]*?<\/main>/)[0].match(/<h1\b/g) || []).length, 1, page.file);
  assert.ok(html.includes('ca-pub-7042949574293510'), page.file);
}
const gaps = careerGaps(['foundations.cia']);
const roadmap = app.match(/const CAREER_ROADMAPS = \[([\s\S]*?)\n\];/)[1];
const roadmapIds = [...roadmap.matchAll(/^    id:'([^']+)', role:/gm)].map(match => match[1]);
assert.equal(roadmapIds.length, 24);
assert.deepEqual(gaps.map(role => role.id).sort(), roadmapIds.sort());
const mobile = labById('mobile-storage');
assert.equal(gradeLab(mobile, mobile.secureInput).passedCount, 7);
assert.equal(gradeLab(mobile, { ...mobile.secureInput, transfer: 'all' }).passedCount, 5);
assert.equal(gradeLab(mobile, { ...mobile.secureInput, cloud: 'none' }).passedCount, 6);
assert.equal(gradeLab(mobile, { ...mobile.secureInput, cloud: 'unknown' }).status, 'invalid-input');
assert.equal(gradeLab(mobile, { ...mobile.secureInput, session: 'credential' }).passedCount, 6);
assert.equal(summarizeCareerSkills([], new Set()).mapping, 'unmapped');
assert.equal(summarizeCareerSkills(['unknown.skill'], new Set(['unknown.skill'])).have, 0);
assert.equal(summarizeCareerSkills(['unknown.skill', 'foundations.cia'], new Set(['foundations.cia'])).mapping, 'partial');
assert.equal(gaps.length, 24);
assert.equal(gaps.find(item => item.id === 'soc').have, 1);
assert.equal(gaps.find(item => item.id === 'aisec').have, 0);
assert.equal(gaps.find(item => item.id === 'mobile').total, 2);
assert.equal(new Set(gaps.map(item => item.id)).size, 24);
for (const experience of ['beginner', 'some', 'experienced']) {
  for (const goal of ['unsure', 'pentest', 'soc', 'appsec', 'cloud', 'ai', 'cert', 'grc']) {
    const route = buildStartRoute({ experience, goal, minutes: 15 });
    const blob = JSON.stringify(route);
    assert.equal(blob.includes('expert-labs') || blob.includes('ad-attack'), false, `${experience} ${goal}`);
    assert.ok(route.first.href.startsWith('#/'));
    assert.equal(route.today.length >= 1, true);
  }
}
assert.equal(buildStartRoute({ experience: 'beginner', goal: 'pentest', minutes: 15 }).first.href, '#/lesson/10-fundamentals/cia-triad');
assert.equal(buildStartRoute({ experience: 'experienced', goal: 'appsec', minutes: 30 }).first.href, '#/fix-verify');
assert.equal(buildStartRoute({}).goal, 'unsure');
assert.ok(fs.existsSync(path.join(root, 'course/23-grc-compliance/what-is-grc.md')));
assert.ok(fs.existsSync(path.join(root, 'course/08-cloud-basics/shared-responsibility-model.md')));

console.log(`PASS: studio graph, ${CERT_TRACKS.length} cert plans, ${RESEARCH.length} research cards, and invoice policy checks.`);
