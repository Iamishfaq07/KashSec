/* Browser-local Studio backup contract. Version 1 is also the original storage
   format, so valid plans and results stay in place without a migration write. */
import {
  STUDIO_VERSION, STUDY_PRESETS, CERT_TRACKS, certWorkspace, PENTEST_EXCHANGE, RESEARCH, SKILLS, SOC_EVENTS,
  HUNT_SOURCES, HUNT_TOKENS, TIMELINE_ITEMS, TRIAGE_LABELS,
  VULNERABLE_AGENT_POLICY, VULNERABLE_IAM_POLICY, VULNERABLE_INVOICE_POLICY,
  SECURE_AGENT_POLICY, SECURE_IAM_POLICY, SECURE_INVOICE_POLICY
} from './model.js';
import { PRACTICE_LABS, practiceInputRules } from './practice.js';
import { validWriteup, WRITEUP_COUNT_LIMIT } from './research.js';
import { readBackupSection } from './learner-backup.js';

export const STUDIO_STORAGE_KEY = 'kashsec_studio_v1';
export const STUDIO_RECOVERY_KEY = 'kashsec_studio_recovery_v1';
export const STUDIO_BACKUP_LIMIT = 512 * 1024;

export function emptyStudioProgress() {
  return {
    mastered: [], plans: {}, answers: {}, objectiveStatus: {}, researchRead: [],
    fix: { policy: { ...VULNERABLE_INVOICE_POLICY }, notes: '', ran: false },
    cybercity: {
      pentest: null, triage: {}, triageRan: false, huntSource: 'api', huntToken: 'status=200', huntRan: false,
      iam: { ...VULNERABLE_IAM_POLICY }, iamRan: false, agent: { ...VULNERABLE_AGENT_POLICY }, agentRan: false,
      timeline: {}, timelineRan: false
    },
    practice: {}, writeups: {}, studioMode: 'standard'
  };
}

const record = value => value !== null && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const bool = value => typeof value === 'boolean';
const date = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
};

function savedPlan(plan, track) {
  const objectives = new Set(track.objectives.map(item => item.id));
  const fields = ['trackId', 'minutesPerDay', 'weekdays', 'start', 'examDate', 'days', 'overflowsExam', 'totalMinutes', 'completedDates', 'targetDays', 'goalDate', 'skippedObjectives'];
  if (!record(plan) || Object.keys(plan).some(key => !fields.includes(key)) ||
      plan.trackId !== track.id || !Number.isFinite(plan.minutesPerDay) || plan.minutesPerDay < 15 || plan.minutesPerDay > 180 ||
      !date(plan.start) || !(plan.examDate === '' || date(plan.examDate)) || !bool(plan.overflowsExam) ||
      !integer(plan.totalMinutes, 0, 14400) || !Array.isArray(plan.days) || plan.days.length > 960 ||
      (Object.hasOwn(plan, 'weekdays') && (!Array.isArray(plan.weekdays) || !integer(plan.weekdays.length, 1, 7) ||
        !plan.weekdays.every(day => integer(day, 0, 6))))) return false;
  if ((Object.hasOwn(plan, 'targetDays') || Object.hasOwn(plan, 'goalDate')) &&
      (!STUDY_PRESETS.includes(plan.targetDays) || !date(plan.goalDate))) return false;
  if (Object.hasOwn(plan, 'skippedObjectives') &&
      (!Array.isArray(plan.skippedObjectives) || new Set(plan.skippedObjectives).size !== plan.skippedObjectives.length ||
       !plan.skippedObjectives.every(id => objectives.has(id)))) return false;
  if (Object.hasOwn(plan, 'completedDates')) {
    if (!Array.isArray(plan.completedDates) || plan.completedDates.length > plan.days.length) return false;
    const scheduled = new Set(plan.days.map(day => day?.date));
    if (new Set(plan.completedDates).size !== plan.completedDates.length ||
        !plan.completedDates.every(day => date(day) && scheduled.has(day))) return false;
  }
  return plan.days.every(day => record(day) &&
    Object.keys(day).every(key => ['date', 'minutes', 'objectiveIds', 'activities', 'overload'].includes(key)) &&
    date(day.date) && integer(day.minutes, 1, 1440) && Array.isArray(day.objectiveIds) &&
    day.objectiveIds.length <= objectives.size && day.objectiveIds.every(id => objectives.has(id)) &&
    (!Object.hasOwn(day, 'overload') || bool(day.overload)) &&
    (!Object.hasOwn(day, 'activities') || (Array.isArray(day.activities) &&
      day.activities.length <= objectives.size && day.activities.every(item => record(item) &&
        Object.keys(item).every(key => ['objectiveId', 'minutes', 'continuation'].includes(key)) &&
        objectives.has(item.objectiveId) && integer(item.minutes, 1, 1440) && bool(item.continuation)))));
}

export function decodeStudioProgress(raw) {
  const state = emptyStudioProgress();
  if (raw === null) return { state, repaired: false, unsupported: false };
  const broken = () => ({ state, repaired: true, unsupported: false });
  if (typeof raw !== 'string' || raw.length > STUDIO_BACKUP_LIMIT) return broken();
  let input;
  try { input = JSON.parse(raw); } catch { return broken(); }
  if (!record(input)) return broken();
  if (Object.hasOwn(input, 'version') && input.version !== STUDIO_VERSION) {
    return { state, repaired: false, unsupported: true };
  }
  let repaired = !Object.hasOwn(input, 'version');
  function object(value, fields) {
    if (!record(value)) { repaired = true; return {}; }
    if (Object.keys(value).some(key => !fields.includes(key))) repaired = true;
    return value;
  }
  function field(target, src, key, valid) {
    if (!Object.hasOwn(src, key)) return;
    if (valid(src[key])) target[key] = src[key];
    else repaired = true;
  }
  function list(key, ids) {
    if (!Object.hasOwn(input, key)) return;
    if (!Array.isArray(input[key])) { repaired = true; return; }
    const kept = [...new Set(input[key].filter(id => ids.has(id)))];
    if (kept.length !== input[key].length) repaired = true;
    state[key] = kept;
  }
  function map(value, keys, valid) {
    const src = object(value, keys);
    const result = {};
    for (const key of keys) field(result, src, key, item => valid(item, key));
    return result;
  }
  function policy(target, key, flag, source, defaults, reference) {
    if (!Object.hasOwn(source, key)) return;
    const keys = Object.keys(defaults);
    const kept = map(source[key], keys, (item, name) => item === defaults[name] || item === reference[name]);
    target[key] = { ...defaults, ...kept };
    if (Object.keys(kept).length !== keys.length && target[flag]) {
      target[flag] = false;
      repaired = true;
    }
  }

  object(input, ['version', ...Object.keys(state)]);
  list('mastered', new Set(SKILLS.map(skill => skill.id)));
  list('researchRead', new Set(RESEARCH.map(item => item.id)));
  field(state, input, 'studioMode', mode => ['guided', 'standard', 'expert'].includes(mode));
  const workspaces = CERT_TRACKS.flatMap(track => [track, ...track.versions.map(version => certWorkspace(track, version.workspace || version.code))]);
  const trackIds = workspaces.map(track => track.id);
  for (const key of ['plans', 'answers', 'objectiveStatus']) {
    if (!Object.hasOwn(input, key)) continue;
    const source = object(input[key], trackIds);
    for (const track of workspaces) {
      if (!Object.hasOwn(source, track.id)) continue;
      const entry = source[track.id];
      if (key === 'plans') {
        if (savedPlan(entry, track)) state.plans[track.id] = entry;
        else repaired = true;
      } else if (key === 'answers') {
        const questions = new Map(track.questions.map(question => [question.id, question.choices.length]));
        state.answers[track.id] = map(entry, [...questions.keys()], (answer, id) => integer(answer, 0, questions.get(id) - 1));
      } else {
        state.objectiveStatus[track.id] = map(entry, track.objectives.map(item => item.id),
          status => ['not-started', 'introduced', 'practiced', 'demonstrated', 'review-due'].includes(status));
      }
    }
  }

  if (Object.hasOwn(input, 'fix')) {
    const src = object(input.fix, Object.keys(state.fix));
    field(state.fix, src, 'notes', notes => typeof notes === 'string' && notes.length <= 5000);
    field(state.fix, src, 'ran', bool);
    policy(state.fix, 'policy', 'ran', src, VULNERABLE_INVOICE_POLICY, SECURE_INVOICE_POLICY);
  }
  if (Object.hasOwn(input, 'cybercity')) {
    const src = object(input.cybercity, Object.keys(state.cybercity));
    const city = state.cybercity;
    for (const flag of ['triageRan', 'huntRan', 'iamRan', 'agentRan', 'timelineRan']) field(city, src, flag, bool);
    field(city, src, 'pentest', value => value === null || integer(value, 0, PENTEST_EXCHANGE.choices.length - 1));
    field(city, src, 'huntSource', value => HUNT_SOURCES.includes(value));
    field(city, src, 'huntToken', value => HUNT_TOKENS.includes(value));
    if (Object.hasOwn(src, 'triage')) city.triage = map(src.triage, SOC_EVENTS.map(item => item.id),
      value => TRIAGE_LABELS.some(([label]) => label === value));
    if (Object.hasOwn(src, 'timeline')) city.timeline = map(src.timeline, TIMELINE_ITEMS.map(item => item.id),
      value => ['finding', 'context', 'exclude'].includes(value));
    policy(city, 'iam', 'iamRan', src, VULNERABLE_IAM_POLICY, SECURE_IAM_POLICY);
    policy(city, 'agent', 'agentRan', src, VULNERABLE_AGENT_POLICY, SECURE_AGENT_POLICY);
  }
  if (Object.hasOwn(input, 'practice')) {
    const src = object(input.practice, PRACTICE_LABS.map(lab => lab.id));
    for (const lab of PRACTICE_LABS) {
      if (!Object.hasOwn(src, lab.id)) continue;
      const attempt = object(src[lab.id], ['ran', 'input', 'rubricVersion']);
      const rules = practiceInputRules(lab);
      const values = map(attempt.input, [...rules.keys()], (value, key) => rules.get(key)(value));
      const complete = rules.size > 0 && Object.keys(values).length === rules.size &&
        record(attempt.input) && Object.keys(attempt.input).length === rules.size &&
        Object.keys(attempt).every(key => ['ran', 'input', 'rubricVersion'].includes(key));
      const saved = { input: values, ran: attempt.ran === true && complete };
      if (Object.hasOwn(attempt, 'ran') && (!bool(attempt.ran) || (attempt.ran && !complete))) repaired = true;
      if (Object.hasOwn(attempt, 'rubricVersion')) {
        field(saved, attempt, 'rubricVersion', value => integer(value, 1, Number.MAX_SAFE_INTEGER));
        if (!Object.hasOwn(saved, 'rubricVersion')) saved.ran = false;
      }
      state.practice[lab.id] = saved;
    }
  }
  if (Object.hasOwn(input, 'writeups')) {
    state.writeups = map(input.writeups, RESEARCH.map(item => item.id), validWriteup);
    const entries = Object.entries(state.writeups);
    if (entries.length > WRITEUP_COUNT_LIMIT) {
      state.writeups = Object.fromEntries(entries.slice(0, WRITEUP_COUNT_LIMIT));
      repaired = true;
    }
  }
  return { state, repaired, unsupported: false };
}

export function encodeStudioBackup(state) {
  return JSON.stringify({ format: 'kashsec-studio-progress', version: 1, progress: { ...state, version: STUDIO_VERSION } }, null, 2);
}

export function parseStudioBackup(text) {
  const data = readBackupSection(text, 'studio', STUDIO_BACKUP_LIMIT);
  if (!record(data) || data.format !== 'kashsec-studio-progress' || data.version !== 1 ||
      Object.keys(data).length !== 3 || !record(data.progress) ||
      !Object.keys(emptyStudioProgress()).every(key => key === 'writeups' || Object.hasOwn(data.progress, key))) throw Error('That file is not a supported Studio backup.');
  const result = decodeStudioProgress(JSON.stringify(data.progress));
  if (result.repaired || result.unsupported) throw Error('This backup contains unreadable Studio progress.');
  return result.state;
}
