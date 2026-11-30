import assert from 'node:assert/strict';
import { studyPlanCalendar } from '../studio/calendar.js';
import { draftMarkdown, emptyWriteup, researchMatches, validWriteup, researchCaseOfWeek, RESEARCH_CASE_SLOTS } from '../studio/research.js';
import { buildStudyPlan, certWorkspace, certWorkspaceRoute, rescheduleStudyPlan, CERT_TRACKS, RESEARCH } from '../studio/model.js';
import { emptyStudioProgress, encodeStudioBackup, parseStudioBackup } from '../studio/progress.js';
import { evaluateHuntQuery, gradeLab, labById } from '../studio/practice.js';

const track = CERT_TRACKS[0];
const plan = buildStudyPlan(track, { today: '2028-02-28', minutesPerDay: 15, weekdays: [1, 2] });
const cal = studyPlanCalendar(track, plan, new Date('2027-01-01T00:00:00Z'));
assert.match(cal, /DTSTAMP:20270101T000000Z/);
assert.match(cal, /DTSTART;VALUE=DATE:20280229/);
assert.equal(cal.match(/BEGIN:VEVENT/g).length, plan.days.length);
assert.ok(cal.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
const title = 'ünicode, separator; slash\\ and newline\n' + '🧪'.repeat(50);
const unicodeTrack = { ...track, name: title };
const unicode = studyPlanCalendar(unicodeTrack, { days: [plan.days[0]] }, new Date('2027-01-01T00:00:00Z'));
assert.ok(unicode.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
assert.ok(unicode.replace(/\r\n /g, '').includes('ünicode\\, separator\\; slash\\\\ and newline\\n'));
assert.deepEqual(cal.match(/UID:[^\r]+/g), studyPlanCalendar(track, plan).match(/UID:[^\r]+/g));

const edition = certWorkspace(track, 'SY0-701');
assert.equal(certWorkspaceRoute(edition), '#/certlab/security-plus/SY0-701');
const arch = edition.questions.find(item => item.id === 'secplus.q1');
const editedPlan = buildStudyPlan(edition, {
  today: '2028-02-28', targetDays: 15, weekdays: [1], passedAnswers: { [arch.id]: arch.answer }
});
assert.equal(editedPlan.goalDate, '2028-03-13');
assert.deepEqual(editedPlan.skippedObjectives, [arch.objective]);
assert.ok(editedPlan.days.every(day => !day.objectiveIds.includes(arch.objective)));
assert.ok(editedPlan.days.at(-1).date > editedPlan.goalDate);
assert.match(studyPlanCalendar(edition, editedPlan), /UID:security-plus-SY0-701-/);
const versioned = emptyStudioProgress();
versioned.plans[track.id] = plan;
versioned.plans[edition.id] = editedPlan;
versioned.answers[track.id] = { [arch.id]: (arch.answer + 1) % arch.choices.length };
versioned.answers[edition.id] = { [arch.id]: arch.answer };
assert.deepEqual(parseStudioBackup(encodeStudioBackup(versioned)), versioned);
versioned.plans[edition.id] = plan;
assert.throws(() => parseStudioBackup(encodeStudioBackup(versioned)), /unreadable Studio progress/i);

const postponed = rescheduleStudyPlan({ ...plan, examDate: '2028-03-01' }, {
  today: '2028-03-01', start: '2028-03-03', completedDates: [plan.days[0].date]
});
assert.deepEqual(postponed.completedDates, ['2028-02-28']);
assert.equal(postponed.days[1].date, '2028-03-06');
assert.equal(postponed.overflowsExam, true);
assert.equal(postponed.totalMinutes, plan.totalMinutes);
assert.deepEqual(postponed.days.map(day => day.activities), plan.days.map(day => day.activities));
assert.throws(() => rescheduleStudyPlan(plan, { today: '2028-03-01', start: '2028-02-29', completedDates: [] }), /today or later/);
assert.throws(() => rescheduleStudyPlan(plan, { today: '2028-02-28', start: '2028-03-03', completedDates: ['2028-02-29'] }), /past study days/);
const catchUpSave = emptyStudioProgress();
catchUpSave.plans[track.id] = postponed;
assert.deepEqual(parseStudioBackup(encodeStudioBackup(catchUpSave)), catchUpSave);
catchUpSave.plans[track.id].completedDates = ['2030-04-01'];
assert.throws(() => parseStudioBackup(encodeStudioBackup(catchUpSave)));

const item = RESEARCH.find(entry => entry.id === 'kashsec-cache-privacy-review');
const draft = emptyWriteup();
draft.sections.evidence = 'Headers were observed. CDN reuse is unverified.';
assert.ok(validWriteup(draft));
assert.match(draftMarkdown(item, draft), /Headers were observed/);
assert.match(draftMarkdown(item, draft), /https:\/\/kashsec.com\/research\//);
assert.ok(researchMatches(item, { query: 'cache appsec', topic: 'web', kind: 'original-kashsec', unread: true }, false));
assert.ok(!researchMatches(item, { query: 'cache', topic: 'web', kind: 'original-kashsec', unread: true }, true));
const state = emptyStudioProgress();
state.writeups[item.id] = draft;
assert.deepEqual(parseStudioBackup(encodeStudioBackup(state)), state);
const previous = JSON.parse(encodeStudioBackup(emptyStudioProgress()));
delete previous.progress.writeups;
assert.deepEqual(parseStudioBackup(JSON.stringify(previous)).writeups, {});
assert.throws(() => parseStudioBackup(encodeStudioBackup({ ...state, writeups: { [item.id]: { ...draft, sections: { ...draft.sections, evidence: 'a'.repeat(801) } } } })));

const lab = labById('cache-privacy');
assert.equal(gradeLab(lab, lab.secureInput).passedCount, 3);
assert.equal(gradeLab(lab, { ...lab.secureInput, summary: 'no-store' }).passed, true);
assert.equal(gradeLab(lab, { summary: 'no-store', receipt: 'no-store', help: 'no-store' }).passed, false);
assert.equal(gradeLab(lab, lab.vulnerableInput).passedCount, 1);
const huntLab = labById('signin-hunt-query');
assert.equal(gradeLab(huntLab, huntLab.secureInput).passed, true);
assert.deepEqual(evaluateHuntQuery(huntLab.secureInput.query).rows.map(row => row[0]), ['A03', 'A06']);
for (const query of [
  'SignIns | where Result == "Success" or Device == "New" | project Id, Device',
  'SignIns | where Result == "Success" | project Id, Id',
  'SignIns | where Result == "Success" | project Id | take 1',
  ' '.repeat(241)
]) assert.equal(evaluateHuntQuery(query), null);
assert.equal(gradeLab(huntLab, { query: 'SignIns | where Result == "Success" | project Id, Device' }).passed, false);
const huntBackup = emptyStudioProgress();
huntBackup.practice[huntLab.id] = { input: huntLab.secureInput, ran: true };
assert.deepEqual(parseStudioBackup(encodeStudioBackup(huntBackup)), huntBackup);
huntBackup.practice[huntLab.id].input = { query: 'x'.repeat(241) };
assert.throws(() => parseStudioBackup(encodeStudioBackup(huntBackup)));

const risk = labById('risk-triage');
assert.equal(gradeLab(risk, risk.secureInput).passedCount, 4);
assert.equal(gradeLab(risk, risk.vulnerableInput).passedCount, 0);
assert.equal(gradeLab(risk, { ...risk.secureInput, verify: 'version' }).passedCount, 3);
const vex = labById('vex-evidence-review');
assert.equal(gradeLab(vex, vex.secureInput).passedCount, 4);
assert.equal(gradeLab(vex, vex.vulnerableInput).passedCount, 1);
assert.equal(gradeLab(vex, { ...vex.secureInput, legacy: 'not_affected' }).passed, false);
assert.equal(researchCaseOfWeek('2026-11-27'), null);
assert.equal(researchCaseOfWeek('2026-11-28').id, 'kashsec-cache-privacy-review');
assert.equal(researchCaseOfWeek('2026-12-05').id, 'kashsec-vex-per-build');
assert.equal(researchCaseOfWeek('2026-12-12').id, 'kashsec-evidence-custody');
assert.equal(researchCaseOfWeek('2026-12-26'), null);
assert.ok(RESEARCH_CASE_SLOTS.every(slot => RESEARCH.some(item => item.id === slot.id && item.kind === 'original-kashsec')));
console.log('PASS: calendar civil dates and UTF-8, Research Vault query filters, bounded portable writeups, and cache privacy policies.');

const { readFile } = await import('node:fs/promises');
const appSource = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const parse = new Function(appSource.match(/function parseAcademyDiscovery\(source\)\{[\s\S]*?\n\}/)[0] + '\nreturn parseAcademyDiscovery;')();
const index = parse(await readFile(new URL('../studio/discovery.json', import.meta.url), 'utf8'));
assert.ok(index.some(row => row.url === '#/research/kashsec-cache-privacy-review'));
assert.ok(index.some(row => row.context === 'Expert Lab'));
assert.throws(() => parse(JSON.stringify([...index, index[0]])));
assert.throws(() => parse(JSON.stringify([{ ...index[0], url: 'https://other.test/' }])));
console.log('PASS: generated discovery index has safe unique routes and rejects unsafe or duplicate entries.');
