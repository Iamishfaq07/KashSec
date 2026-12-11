import assert from 'node:assert/strict';
import { buildStudyPlan, CERT_TRACKS } from '../studio/model.js';
import { decodeStudioProgress, emptyStudioProgress, encodeStudioBackup, parseStudioBackup } from '../studio/progress.js';
import { PRACTICE_LABS } from '../studio/practice.js';

const good = emptyStudioProgress();
const track = CERT_TRACKS[0];
const plan = buildStudyPlan(track, { today: '2026-11-28', minutesPerDay: 30, weekdays: [1, 3] });
good.plans[track.id] = plan;
good.answers[track.id] = { [track.questions[0].id]: 1 };
good.fix.notes = 'Preserve Unicode: café 🔐\n<note>';
for (const lab of PRACTICE_LABS) good.practice[lab.id] = { input: lab.secureInput, ran: true };
const encoded = encodeStudioBackup(good);
assert.deepEqual(parseStudioBackup(encoded), good);
assert.deepEqual(parseStudioBackup('\uFEFF' + encoded), good);

const legacy = structuredClone(good);
delete legacy.plans[track.id].weekdays;
for (const day of legacy.plans[track.id].days) { delete day.activities; delete day.overload; }
assert.deepEqual(parseStudioBackup(encodeStudioBackup(legacy)), legacy);

const stale = structuredClone(good);
const firstLab = PRACTICE_LABS[0].id;
stale.practice[firstLab].rubricVersion = 2;
assert.deepEqual(parseStudioBackup(encodeStudioBackup(stale)), stale, 'a historical attempt stays in the backup');
stale.practice[firstLab].rubricVersion = null;
const invalidRubric = decodeStudioProgress(JSON.stringify({ ...stale, version: 1 }));
assert.equal(invalidRubric.repaired, true);
assert.equal(invalidRubric.state.practice[firstLab].ran, false);
assert.deepEqual(invalidRubric.state.practice[firstLab].input, good.practice[firstLab].input);

const forged = structuredClone(good);
forged.practice[firstLab].input = { ...forged.practice[firstLab].input, unexpected: true };
const repairedAttempt = decodeStudioProgress(JSON.stringify({ ...forged, version: 1 }));
assert.equal(repairedAttempt.state.practice[firstLab].ran, false);
assert.deepEqual(repairedAttempt.state.practice[firstLab].input, good.practice[firstLab].input);

const malformed = JSON.stringify({
  ...good, version: 1, mastered: ['foundations.cia', '__proto__', {}],
  plans: { [track.id]: { ...plan, days: [{ ...plan.days[0], minutes: [1] }] } },
  researchRead: 'bad', cybercity: { ...good.cybercity, agent: { toolSource: [] }, agentRan: true }
});
const recovered = decodeStudioProgress(malformed);
assert.equal(recovered.repaired, true);
assert.deepEqual(recovered.state.mastered, ['foundations.cia']);
assert.deepEqual(recovered.state.plans, {});
assert.deepEqual(recovered.state.answers, good.answers);
assert.equal(recovered.state.fix.notes, good.fix.notes);
assert.equal(recovered.state.cybercity.agentRan, false);
assert.equal(decodeStudioProgress('{bad').repaired, true);
assert.equal(decodeStudioProgress(JSON.stringify({ ...good, version: 2 })).unsupported, true);

for (const text of [
  '{broken', 'A'.repeat(524289), '{"format":"kashsec-studio-progress","version":1,"progress":{"version":1}}',
  encoded.replace('"version": 1', '"version": 2'),
  encoded.replace('"mastered": []', '"mastered": ["constructor"]'),
  encoded.replace('"format":', '"__proto__": {}, "format":'),
  encoded.replace('"plans": {', '"plans": {"__proto__": {},')
]) assert.throws(() => parseStudioBackup(text));
console.log('PASS: Studio backup schema, exact current and legacy round-trip, malformed nested data recovery, unsafe keys, size and future version bounds.');
