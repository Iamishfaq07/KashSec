import { lessonPracticeCoverageHtml } from './lesson-practice.js';
import { LESSON_STARTER_LABS, lessonLabId } from './lesson-labs.js';
import { externalPracticePage, externalPracticeTopic } from './external-practice.js';
import { publishingControls, wirePublishing } from './portfolio-share.js';
import { CASE_RUBRICS, WRITEUP_TEMPLATES, WRITEUP_FIELDS, WRITEUP_FIELD_LIMIT, WRITEUP_COUNT_LIMIT, emptyWriteup, draftMarkdown, researchMatches, researchCaseOfWeek } from './research.js';
import { studyPlanCalendar } from './calendar.js';
import { PORTFOLIO_ARTIFACT_KINDS, PORTFOLIO_BODY_LIMIT, portfolioSources, portfolioPacket, portfolioMarkdown, portfolioHtml, portfolioText } from './portfolio.js';
/* Browser UI for CertLab, the Research Vault, the skills graph, and Fix & Verify.
   Loaded on demand from app.js. Progress stays in localStorage under its own key. */
import {
  STUDIO_VERSION, CERT_TRACKS, CAREER_GAPS, HUNT_SOURCES, HUNT_TOKENS, PENTEST_EXCHANGE, RESEARCH, SKILLS, SOC_EVENTS, STUDY_WEEKDAYS, TIMELINE_ITEMS, TRIAGE_LABELS,
  SECURE_IAM_POLICY, SECURE_INVOICE_POLICY, VULNERABLE_AGENT_POLICY, VULNERABLE_IAM_POLICY, VULNERABLE_INVOICE_POLICY,
  buildStudyPlan, STUDY_PRESETS, securityPlusObjectiveHtml, certWorkspace, certWorkspaceRoute, coachAnswer, coverage, esc, explainNext, filterEvents, gradeAgentPolicy, gradeHunt, gradeIamPolicy, gradeInvoicePolicy, gradePentest, gradeTimeline, gradeTriage,
  lessonHref, localISODate, northbridgeReport, passportEntries, passportJson, passportMarkdown, readinessLabel, researchById, researchKindLabel, rescheduleStudyPlan, reviewQueue, scoreTrack, shiftQueue, skillById, skillsForPath, trackById, careerGaps
} from './model.js';
import { FOUNDATIONS, GLOSSARY, LAB_ROADMAP, PRACTICE_LABS, glossaryById, gradePracticeAttempt, practiceRubricVersion, labById, labCoaching } from './practice.js';

import {
  decodeStudioProgress, encodeStudioBackup, parseStudioBackup,
  STUDIO_STORAGE_KEY, STUDIO_RECOVERY_KEY, STUDIO_BACKUP_LIMIT
} from './progress.js';
import { LEARNER_BACKUP_LIMIT } from './learner-backup.js';

let memory = null;
let lastRead = null;
let recovery = null;
let persistFailed = false;
let storageConflict = false;
let unsupportedVersion = false;

export function loadState() {
  if (memory && persistFailed) return memory;
  try {
    lastRead = localStorage.getItem(STUDIO_STORAGE_KEY);
    const result = decodeStudioProgress(lastRead);
    unsupportedVersion = result.unsupported;
    recovery = result.repaired || result.unsupported ? lastRead : localStorage.getItem(STUDIO_RECOVERY_KEY);
    memory = result.state;
  } catch {
    persistFailed = true;
    memory ||= decodeStudioProgress(null).state;
  }
  return memory;
}

export function studioBackupSection() {
  const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
  const saved = decodeStudioProgress(raw);
  if (saved.repaired || saved.unsupported) throw Error('Studio progress needs recovery. Open the Skill record to download its original copy.');
  if (raw === null && !(memory && persistFailed)) return null;
  const text = encodeStudioBackup(loadState());
  parseStudioBackup(text);
  return JSON.parse(text);
}

function storeProgress(state, expected) {
  storageConflict = false;
  if (localStorage.getItem(STUDIO_STORAGE_KEY) !== expected) {
    storageConflict = true;
    throw Error('Studio progress changed in another tab.');
  }
  const original = decodeStudioProgress(expected);
  if (original.unsupported) throw Error('A newer Studio version is saved in this browser.');
  if (original.repaired) {
    const savedOriginal = localStorage.getItem(STUDIO_RECOVERY_KEY);
    if (savedOriginal !== null && savedOriginal !== expected) throw Error('An earlier recovery copy occupies this browser’s recovery slot.');
    if (savedOriginal === null) localStorage.setItem(STUDIO_RECOVERY_KEY, expected);
  }
  const raw = JSON.stringify({ ...state, version: STUDIO_VERSION });
  localStorage.setItem(STUDIO_STORAGE_KEY, raw);
  lastRead = raw;
  memory = state;
  persistFailed = false;
  storageConflict = false;
}

function saveState(state) {
  memory = state;
  try {
    storeProgress(state, lastRead);
    return true;
  } catch {
    persistFailed = true;
    return false;
  }
}

function todayISO() {
  return localISODate();
}

function modeSwitch(mode) {
  const labels = { guided: 'Guided', standard: 'Standard', expert: 'Expert' };
  return `<div class="ks-filters" role="group" aria-label="Help level">${['guided', 'standard', 'expert'].map(value => `<button type="button" data-mode="${value}" aria-pressed="${mode === value ? 'true' : 'false'}">${labels[value]}</button>`).join('')}</div>`;
}

function wireMode(root, hash, originLesson) {
  root.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => {
      const next = loadState();
      const form = root.querySelector('#ksPractice');
      if (form?.dataset.lab) {
        const data = new FormData(form);
        const input = {};
        for (const [name, value] of data.entries()) input[name] = String(value);
        const previous = next.practice[form.dataset.lab] || {};
        const changed = JSON.stringify(previous.input || {}) !== JSON.stringify(input);
        next.practice[form.dataset.lab] = { ...previous, ran: Boolean(previous.ran) && !changed, input };
      }
      next.studioMode = button.dataset.mode;
      saveState(next);
      renderStudio(root, hash, originLesson);
    });
  });
}

function shell(title, lede, crumbs, body, showSections = true) {
  return `<section class="sec ks-studio">
    <nav class="ks-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> · ${crumbs}</nav>
    <p class="sec-eyebrow">KashSec studio</p>
    <h1 class="sec-title">${title}</h1>
    <p class="sec-sub">${lede}</p>
    ${showSections ? `<div class="ks-jumps" role="navigation" aria-label="Studio sections">
      <a href="#/start">Start</a>
      <a href="#/certlab">Cert prep</a>
      <a href="#/research">Research</a>
      <a href="#/skills">Skills</a>
      <a href="#/fix-verify">Fix & verify</a>
      <a href="#/cybercity">Northbridge</a>
      <a href="#/practice">Practice</a>
      <a href="#/shift">Shift</a>
      <a href="#/foundations">Foundations</a>
      <a href="#/passport">Skill record</a>
      <a href="#/coach">Coach</a>
    </div>` : ''}
    ${body}
    ${recovery !== null ? `<p class="ks-note" role="status">${unsupportedVersion ? 'A newer Studio save is protected. Changes in this tab cannot replace it.' : 'Some Studio data needed recovery. The original is available in your Skill record.'} <a href="#/passport">Open Skill record</a></p>` : ''}
    ${persistFailed ? `<p class="ks-note" role="status">${storageConflict ? 'Another tab changed Studio progress. Its save was kept.' : 'Studio could not save to this browser.'} Your current work is in this tab. <a href="#/passport">Download a Studio backup</a> before reloading.</p>` : ''}
  </section>`;
}

function statusOptions(selected) {
  return ['not-started', 'introduced', 'practiced', 'demonstrated', 'review-due'].map(value => {
    const label = value === 'demonstrated' ? 'Demonstrated (self-reported)' : value.replace('-', ' ');
    return `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`;
  }).join('');
}

function renderCertHome() {
  const cards = CERT_TRACKS.map(track => `<article class="ks-card">
      <p class="ks-kicker">${esc(track.vendor)} · ${esc(track.level)}</p>
      <h2><a href="#/certlab/${track.id}">${esc(track.name)}</a></h2>
      <p>${esc(track.purpose || track.status)}</p>
      <p class="ks-meta">Official pages checked ${esc(track.verifiedOn)}. ${track.objectives.length} starter objectives · ${track.questions.length} original questions.</p>
      <a class="btn-amber sm" href="#/certlab/${track.id}">Open plan</a>
    </article>`).join('');
  const rows = CERT_TRACKS.map(track => `<tr>
      <th scope="row">${esc(track.name)}</th>
      <td>${esc(track.vendor)}</td>
      <td>${esc(track.purpose || '')}</td>
      <td>${esc(track.notClaimed)}</td>
    </tr>`).join('');
  return shell('Certification prep', 'Choose a credential and build a practice plan from KashSec lessons, cases and original checks.', '<span>Cert prep</span>', `
    <div class="ks-grid">${cards}</div>
    <section class="ks-card">
      <h2>Compare preparation tracks</h2>
      <div class="ks-table-wrap">
        <table class="ks-compare">
          <caption>What each plan is for, and what KashSec will not claim.</caption>
          <thead><tr><th scope="col">Plan</th><th scope="col">Vendor</th><th scope="col">Use it for</th><th scope="col">Limitation</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
    <p class="ks-note">Prices, languages, and booking rules change. Use the vendor link on the plan before you pay. The browser receives formative answers for local feedback. The <a href="#/cybercity">Northbridge case</a> is the shared practical for the invoice bug.</p>`);
}

function reviewSection(track, due) {
  if (!due.length) return '';
  return `<section class="ks-card" aria-labelledby="ks-review"><h2 id="ks-review">Review these first</h2><ul>${due.map(item => {
    const objective = track.objectives.find(entry => entry.id === item.objectiveId);
    return `<li><a href="${objective ? lessonHref(objective.lesson) : '#/skills'}">${esc(objective?.title || item.objectiveId)}</a> — ${esc(item.reason)}</li>`;
  }).join('')}</ul></section>`;
}

function quizResultHtml(track, answers, statuses) {
  if (!answers || !Object.keys(answers).length) return '';
  const result = scoreTrack(track, answers);
  const details = result.missed.map(item => `<li>${esc(track.questions.find(question => question.id === item.id)?.prompt || item.id)} — ${esc(item.explanation)}</li>`).join('');
  const due = reviewQueue(track, answers, statuses);
  const feedback = result.unanswered === 0 && !result.missed.length ? '<p>Every answer matched this practice set.</p>' : '';
  return `<p><strong>${result.correct} of ${result.total} correct.</strong> ${result.missed.length} incorrect · ${result.unanswered} unanswered.</p>${details ? `<ul>${details}</ul>` : feedback}${due.length ? `<p>${due.length} objective${due.length === 1 ? '' : 's'} marked review due.</p>` : ''}`;
}

function readyLine(track, statuses, answers) {
  const ready = readinessLabel(track, statuses, answers);
  const due = coverage(track, statuses).counts['review-due'];
  return `${ready.label}. ${ready.summary}.${due ? ` ${due} marked review due.` : ''}`;
}

function refreshCertChrome(root, track, state) {
  const statuses = state.objectiveStatus[track.id] || {};
  const answers = state.answers[track.id] || {};
  const due = reviewQueue(track, answers, statuses);
  const existing = root.querySelector('#ks-review')?.closest('section');
  const html = reviewSection(track, due);
  if (html) {
    if (existing) existing.outerHTML = html;
    else root.querySelector('#ksQuiz')?.insertAdjacentHTML('beforebegin', html);
  } else existing?.remove();
  const host = root.querySelector('#ksQuizResult');
  if (host) host.innerHTML = quizResultHtml(track, answers, statuses);
  const node = root.querySelector('#ksReady');
  if (node) node.textContent = readyLine(track, statuses, answers);
  for (const [id, value] of Object.entries(statuses)) {
    const select = root.querySelector(`select[data-objective="${CSS.escape(id)}"]`);
    if (select) select.value = value;
  }
}

function renderCatchUp(plan, today) {
  const elapsed = plan?.days.filter(day => day.date < today);
  if (!elapsed?.length) return '';
  return `<details id="ksCatchUp">
    <summary>Catch up or reschedule</summary>
    <p>Mark the days you finished. Catch-up moves every remaining block to your study weekdays, starting on or after the date you choose.</p>
    <fieldset class="ks-catch-up-days">
      <legend>Finished study days</legend>
      ${elapsed.map(day => `<label class="ks-inline-check"><input type="checkbox" value="${esc(day.date)}"${plan.completedDates?.includes(day.date) ? ' checked' : ''}>
        <span>${esc(day.date)} · ${esc(day.minutes)} min</span></label>`).join('')}
    </fieldset>
    <label>Restart on or after <input id="ksCatchUpDate" type="date" value="${esc(today)}"></label>
    <div class="ks-filters">
      <button type="button" id="ksCatchUpPreview">Preview catch-up</button>
      <button type="button" id="ksCatchUpSave" disabled>Save catch-up plan</button>
    </div>
    <p id="ksCatchUpStatus" role="status"></p>
    <ol id="ksCatchUpSchedule" class="ks-days" aria-label="Preview schedule" hidden></ol>
  </details>`;
}

function renderPlanDays(track, plan) {
  const objectiveTitle = id => esc(track.objectives.find(item => item.id === id)?.title || id);
  return plan.days.map(day => {
    const activities = Array.isArray(day.activities)
      ? day.activities.map(item => `${objectiveTitle(item.objectiveId)}${item.continuation ? ' (continued)' : ''}, ${esc(item.minutes)} min`)
      : day.objectiveIds.map(objectiveTitle);
    return `<li><time datetime="${esc(day.date)}">${esc(day.date)}</time> · ${esc(day.minutes)} min${plan.completedDates?.includes(day.date) ? ' · marked finished' : ''}${day.overload ? ' (over your daily limit)' : ''}<ul>${activities.map(label => `<li>${label}</li>`).join('')}</ul></li>`;
  }).join('');
}

function renderCertTrack(track, state) {
  const today = todayISO();
  const savedPlan = state.plans[track.id];
  const plan = savedPlan || buildStudyPlan(track, { today, minutesPerDay: 30 });
  const answers = state.answers[track.id] || {};
  const statuses = state.objectiveStatus[track.id] || {};
  const objectives = track.objectives.map(item => `<li class="ks-objective">
      <div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.domain)} · ${item.minutes} min · ${item.skills.map(id => esc(skillById(id)?.title || id)).join(', ')}</p>
        <p><a href="${lessonHref(item.lesson)}">Open the lesson</a> · <a href="${esc(item.practice.href)}">${esc(item.practice.label)}</a></p>
      </div>
      <label>Status
        <select data-objective="${esc(item.id)}">${statusOptions(statuses[item.id] || 'not-started')}</select>
      </label>
    </li>`).join('');
  const weekdayChoices = STUDY_WEEKDAYS.map((label, day) => `<label><input type="checkbox" name="weekday" value="${day}"${!Array.isArray(plan.weekdays) || plan.weekdays.includes(day) ? ' checked' : ''}> ${label}</label>`).join('');
  const questions = track.questions.map(question => `<fieldset class="ks-question" data-question-domain="${esc(track.objectives.find(item => item.id === question.objective).domain)}">
      <legend>${esc(question.prompt)}</legend>
      ${question.choices.map((choice, index) => `<label><input type="radio" name="${esc(question.id)}" value="${index}"${answers[question.id] === index ? ' checked' : ''}> ${esc(choice)}</label>`).join('')}
    </fieldset>`).join('');
  const versions = track.versions.map(version => `<li><strong>${esc(version.code)}</strong> — ${esc(version.note)}</li>`).join('');
  const editions = track.versions.filter(version => track.domains.some(domain => domain.version === version.code));
  const visibleEdition = track.edition?.code || editions[0]?.code;
  const domainViews = editions.map(version => `<section data-edition="${esc(version.code)}"${version.code !== visibleEdition ? ' hidden' : ''}>
    <h4>${esc(version.code)} exam domains</h4>
    <ul>${track.domains.filter(domain => domain.version === version.code).map(domain => {
      const objective = track.objectives.find(item => item.id === domain.starterObjective);
      const count = track.questions.filter(question => question.objective === objective?.id).length;
      return `<li><strong>${esc(domain.name)} · ${esc(domain.weight)}</strong>${objective ?
        `<p><a href="${lessonHref(objective.lesson)}">${esc(objective.title)}</a> · ${count ? `${count} shared formative question${count === 1 ? '' : 's'}` : 'No starter question yet'}.</p>` : ''}</li>`;
    }).join('')}</ul>
    ${track.certId === 'security-plus' ? securityPlusObjectiveHtml(version.code) : ''}
  </section>`).join('');
  const groups = track.objectiveGroups.length ? `<section class="ks-card" aria-labelledby="ks-objective-groups">
    <h2 id="ks-objective-groups">Published objective groups</h2>
    <p>Open a group to see its published tasks, the related KashSec work, and gaps that still require the Microsoft study material.</p>
    <div class="ks-table-wrap"><table class="ks-compare"><thead><tr><th scope="col">Domain</th><th scope="col">Group</th><th scope="col">KashSec coverage</th></tr></thead>
      <tbody>${track.objectiveGroups.map(([domain, name, id, note, tasks]) => {
        const objective = track.objectives.find(item => item.id === id);
        return `<tr><td>${esc(domain)}</td><th scope="row">${esc(name)}</th><td>${objective
          ? `<a href="${esc(objective.practice.href)}">${esc(objective.practice.label)}</a> · ` : ''}${esc(note)}
          <details><summary>${tasks.length} tasks</summary><ul>${tasks.map(task => {
            const linked = track.objectives.find(item => item.id === task.objectiveId);
            return `<li><strong>${esc(task.title)}</strong> · ${linked ? `<a href="${esc(linked.practice.href)}">Related concept practice</a>` : 'Provider material required'}</li>`;
          }).join('')}</ul></details></td></tr>`;
      }).join('')}</tbody></table></div>
  </section>` : '';
  const links = track.official.map(link => `<li><a href="${esc(link.url)}" rel="noopener noreferrer">${esc(link.label)}</a></li>`).join('');
  const due = reviewQueue(track, answers, statuses);
  const review = reviewSection(track, due);
  return shell(esc(track.name), esc(track.status), `<a href="#/certlab">Cert prep</a> · <span>${esc(track.name)}</span>`, `
    <div class="ks-split">
      <section class="ks-card" aria-labelledby="ks-official">
        <h2 id="ks-official">What was checked</h2>
        <ul>${versions}</ul>
        <label>Exam edition <select id="ksCertEdition">
          <option value="">Shared practice record</option>
          ${track.versions.map(version => {
            const key = version.workspace || version.code;
            return `<option value="${esc(key)}"${version === track.edition ? ' selected' : ''}>${esc(version.workspace ? version.name + ' (' + key + ')' : key)}</option>`;
          }).join('')}
        </select></label>
        <p class="ks-note">Each edition keeps its own study plan, answers and progress. Earlier work stays in Shared practice. These exercises cover selected concepts.</p>
        ${domainViews ? `<h3>Published exam domains</h3>${domainViews}` : ''}
        <h3>Official pages</h3>
        <ul>${links}</ul>
        <p class="ks-note">${esc(track.notClaimed)}</p>
        <p><a href="#/certs/${esc(track.certId)}">View this credential in the certification guide</a></p>
      </section>
      <section class="ks-card" aria-labelledby="ks-plan-title">
        <h2 id="ks-plan-title" tabindex="-1">Study plan</h2>
        ${renderCatchUp(savedPlan, today)}
        <form id="ksPlan" aria-labelledby="ks-plan-title">
        <label>Minutes per day <input name="minutes" type="number" min="15" max="180" step="1" value="${esc(plan.minutesPerDay)}" required></label>
        <label>Start <input name="start" type="date" value="${esc(plan.start || todayISO())}" required></label>
        <label>Exam date, optional <input name="exam" type="date" value="${esc(plan.examDate || '')}"></label>
        <label>Target window <select name="target">
          <option value="">No target window</option>
          ${STUDY_PRESETS.map(days => `<option value="${days}"${plan.targetDays === days ? ' selected' : ''}>${days} calendar days</option>`).join('')}
        </select></label>
        <label class="ks-inline-check"><input name="skipPassed" type="checkbox"${plan.skippedObjectives ? ' checked' : ''}> Skip topics with all formative answers correct</label>
        ${plan.goalDate ? `<p class="ks-note">Target date <time>${esc(plan.goalDate)}</time>. ${plan.days.at(-1)?.date > plan.goalDate ? 'This plan exceeds the target window.' : 'This plan fits the target window.'}</p>` : ''}
        ${plan.skippedObjectives?.length ? `<p class="ks-note">${plan.skippedObjectives.length} topics omitted using the answers in this record. Rebuild to refresh the selection.</p>` : ''}
        <fieldset class="ks-study-days"><legend>Study days</legend>${weekdayChoices}</fieldset>
        <button class="btn-amber sm" type="submit">Rebuild plan</button>
        ${plan.completedDates?.length ? '<p class="ks-note">Rebuilding starts a fresh schedule and clears the finished day marks. Use catch-up to keep those marks.</p>' : ''}
        <p id="ksPlanStatus" role="status">${plan.overflowsExam ? 'This plan runs past the exam date. Reduce the scope or move the date. The calendar is still saved.' : `${plan.days.length} study days · ${plan.totalMinutes} minutes of starter objectives.`}</p>
        <button class="btn-ghost sm" type="button" id="ksDownloadCalendar"${plan.days.length ? '' : ' disabled'}>Download study calendar</button>
        <p class="ks-note">Imports as all-day study blocks. Choose your own start times in your calendar. After rescheduling, remove the old imported blocks before importing again.</p>
        <ol id="ksSavedStudyDays" class="ks-days">${renderPlanDays(track, plan)}</ol>
        </form>
      </section>
    </div>
    ${groups}
    <section class="ks-card" aria-labelledby="ks-cover">
      <h2 id="ks-cover">Objective coverage</h2>
      <p id="ksReady">${esc(readyLine(track, statuses, answers))}</p>
      <p class="ks-note">${esc(track.notClaimed)}</p>
      <ul class="ks-objectives">${objectives}</ul>
    </section>
    ${review}
    <form class="ks-card" id="ksQuiz" aria-labelledby="ks-quiz-title">
      <h2 id="ks-quiz-title">Formative check</h2>
      <p>Original questions. Explanations appear after you check them. They are not timed and they are not sealed.</p>
      <label>Question focus <select id="ksQuestionFocus">
        <option value="">All topics</option>
        ${[...new Set(track.objectives.map(item => item.domain))].map(domain => `<option>${esc(domain)}</option>`).join('')}
      </select></label>
      ${questions}
      <button class="btn-amber sm" type="submit">Check answers</button>
      <div id="ksQuizResult" role="status">${quizResultHtml(track, answers, statuses)}</div>
    </form>`);
}

function renderResearchHome(state) {
  const slot = researchCaseOfWeek();
  const weekly = slot && researchById(slot.id);
  const topics = ['all', ...new Set(RESEARCH.flatMap(item => item.topics))];
  const kinds = [...new Set(RESEARCH.map(item => item.kind))];
  const cards = RESEARCH.map(item => `<article class="ks-card" data-source-id="${esc(item.id)}" data-read="${state.researchRead.includes(item.id)}">
      <p class="ks-kicker">${esc(researchKindLabel(item.kind))}${state.researchRead.includes(item.id) ? ' · read' : ''}</p>
      <h2><a href="#/research/${item.id}">${esc(item.title)}</a></h2>
      <p>${esc(item.summary)}</p>
      <p class="ks-meta">${item.checked ? `Source page checked ${esc(item.checked)}.` : 'Source page not re-fetched for this release.'} ${esc(item.license)}</p>
    </article>`).join('');
  const filters = topics.map((topic, index) => `<button type="button" data-topic="${esc(topic)}" aria-pressed="${index === 0 ? 'true' : 'false'}">${esc(topic)}</button>`).join('');
  return shell('Research vault', 'Curated links and original fictional cases. External articles stay on their own sites.', '<span>Research</span>', `
    ${weekly ? `<section class="ks-card" id="ksWeeklyCase">
      <h2>Case of the week</h2>
      <p><a href="/research/${esc(weekly.id)}/">${esc(weekly.title)}</a></p>
      <p>${esc(slot.prompt)}</p>
      <p class="ks-meta">From ${esc(slot.start)} until ${esc(slot.end)} UTC.</p>
    </section>` : ''}
    <form class="ks-card" id="ksResearchFilters" role="search" aria-label="Find research">
      <label>Search research <input type="search" name="query" maxlength="100" placeholder="Try cloud, cache, or a publisher"></label>
      <label>Source type <select name="kind"><option value="">All sources</option>${kinds.map(kind => `<option value="${esc(kind)}">${esc(researchKindLabel(kind))}</option>`).join('')}</select></label>
      <label class="ks-inline-check"><input type="checkbox" name="unread"> Unread only</label>
    </form>
    <div class="ks-filters" role="group" aria-label="Filter by topic">${filters}</div>
    <p id="ksResearchStatus" role="status"></p>
    <div class="ks-grid" id="ksResearchGrid">${cards}</div>`);
}

function renderResearchItem(item, state) {
  const href = item.url;
  const external = item.url.startsWith('http');
  return shell(esc(item.title), esc(researchKindLabel(item.kind)), `<a href="#/research">Research</a> · <span>${esc(item.title)}</span>`, `
    <article class="ks-card">
      <p class="ks-meta">${esc(item.author)} · ${esc(item.publisher)}. ${item.published ? `Published ${esc(item.published)}. ` : ''}${esc(item.minutes)} min · ${esc(item.difficulty)}. ${item.checked ? `Checked ${esc(item.checked)}.` : 'Not re-fetched for this release.'}</p>
      <p>${esc(item.license)}</p>
      <h2>Why it is here</h2>
      <p>${esc(item.happened || item.summary)}</p>
      ${item.evidence ? `<h2>What the source supports</h2><p>${esc(item.evidence)}</p>` : ''}
      ${item.uncertainty ? `<h2>What is uncertain</h2><p>${esc(item.uncertainty)}</p>` : ''}
      ${item.defensive ? `<h2>Defensive angle</h2><p>${esc(item.defensive)}</p>` : ''}
      ${item.check ? `<h2>Check yourself</h2><p>${esc(item.check)}</p>` : ''}
      ${item.portfolio ? `<h2>Portfolio prompt</h2><p>${esc(item.portfolio)}</p>` : ''}
      ${item.reference ? `<p><a href="${esc(item.reference.url)}" rel="noopener noreferrer">${esc(item.reference.title)}</a></p>` : ''}
      <p><a href="${esc(href)}"${external ? ' rel="noopener noreferrer"' : ''}>${external ? 'Open the source' : 'Open the related exercise'}</a></p>
      <p><a href="#/contact">Request a correction</a> if a date, link, or summary is wrong.</p>
      <p>Related skills: ${item.skills.map(id => `<a href="#/skills/${id}">${esc(skillById(id)?.title || id)}</a>`).join(' · ')}</p>
      <button type="button" class="btn-ghost sm" id="ksMarkRead" aria-pressed="${state.researchRead.includes(item.id) ? 'true' : 'false'}">${state.researchRead.includes(item.id) ? 'Marked as read' : 'Mark as read'}</button>
    </article>
    ${renderWriteup(item, state.writeups[item.id] || { ...emptyWriteup(), template: CASE_RUBRICS[item.id]?.template || 'investigation' })}`);
}

function renderWriteup(item, draft) {
  const labels = WRITEUP_TEMPLATES[draft.template];
  const names = { review: 'Security review', disclosure: 'Disclosure summary', report: 'Assessment report', interview: 'Interview response', investigation: 'Incident investigation' };
  const rubric = CASE_RUBRICS[item.id];
  return `<section class="ks-card ks-writeup" id="ksWriteup">
    <h2>Write a private case note</h2>
    <p>Work from the linked evidence and write down what you could verify. Remove names, credentials and sensitive details before exporting.</p>
    ${rubric ? `<p>${esc(rubric.exercise)}</p>` : ''}
    <label>Template <select name="writeupTemplate">${Object.keys(WRITEUP_TEMPLATES).map(key =>
      `<option value="${key}"${key === draft.template ? ' selected' : ''}>${names[key]}</option>`).join('')}</select></label>
    ${WRITEUP_FIELDS.map((key, index) => `<label><span data-writeup-label="${key}">${labels[index]}</span>
      <textarea name="${key}" rows="3" maxlength="${WRITEUP_FIELD_LIMIT}">${esc(draft.sections[key])}</textarea></label>`).join('')}
    <p id="ksWriteupStatus" role="status">Drafts save in this browser and are included in Studio backups.</p>
    ${rubric ? `<section aria-labelledby="ksRubricTitle">
      <h3 id="ksRubricTitle">Review your draft</h3>
      <button id="ksRubricReview" type="button">Open self-review and example</button>
      <p id="ksRubricStatus" role="status"></p>
      <div id="ksRubricResult" hidden>
        <p>Use each criterion to review your own answer. These marks are temporary.</p>
        ${rubric.checks.map(([title, detail]) => `<label class="ks-inline-check"><input type="checkbox"><span><strong>${esc(title)}</strong> · ${esc(detail)}</span></label>`).join('')}
        <h4>Example response</h4><p>${esc(rubric.example)}</p>
      </div>
    </section>` : ''}
    <details><summary>Preview Markdown</summary><pre class="ks-log" id="ksWriteupPreview">${esc(draftMarkdown(item, draft))}</pre></details>
    <div class="ks-filters">
      <button type="button" id="ksWriteupMd">Download draft Markdown</button>
      <button type="button" id="ksWriteupJson">Download draft JSON</button>
      <button type="button" id="ksWriteupPrint">Print or save draft as PDF</button>
    </div>
  </section>`;
}

let pendingWriteup = null;
export function flushStudioDraft() {
  pendingWriteup?.();
}

function wireWriteup(root, item, initial) {
  const panel = root.querySelector('#ksWriteup');
  const status = panel.querySelector('#ksWriteupStatus');
  const select = panel.querySelector('select');
  let last = JSON.stringify(initial ?? null);
  let timer;
  let dirty = false;
  const read = () => ({
    template: select.value,
    sections: Object.fromEntries(WRITEUP_FIELDS.map(field => [field, panel.querySelector(`textarea[name="${field}"]`).value]))
  });
  const save = () => {
    clearTimeout(timer);
    if (!dirty || !panel.isConnected) return;
    const draft = read();
    const state = loadState();
    if (JSON.stringify(state.writeups[item.id] ?? null) !== last) {
      status.textContent = 'Another tab saved a newer draft. Download your edits before reloading.';
      return;
    }
    const hasText = Object.values(draft.sections).some(Boolean);
    if (!hasText) delete state.writeups[item.id];
    else {
      if (!Object.hasOwn(state.writeups, item.id) && Object.keys(state.writeups).length >= WRITEUP_COUNT_LIMIT) {
        status.textContent = `You have ${WRITEUP_COUNT_LIMIT} saved writeups. Download this draft or clear an older one.`;
        return;
      }
      state.writeups[item.id] = draft;
    }
    const saved = saveState(state);
    dirty = false;
    last = JSON.stringify(state.writeups[item.id] ?? null);
    status.textContent = saved ? 'Draft saved in this browser.' : 'Could not save this draft. Download a copy before leaving.';
  };
  pendingWriteup = save;
  panel.addEventListener('input', event => {
    if (event.target.closest('#ksRubricResult')) return;
    const draft = read();
    for (const [index, field] of WRITEUP_FIELDS.entries()) {
      panel.querySelector(`[data-writeup-label="${field}"]`).textContent = WRITEUP_TEMPLATES[draft.template][index];
    }
    panel.querySelector('#ksWriteupPreview').textContent = draftMarkdown(item, draft);
    dirty = true;
    clearTimeout(timer);
    status.textContent = 'Saving draft…';
    timer = setTimeout(save, 400);
  });
  panel.querySelector('#ksRubricReview')?.addEventListener('click', () => {
    const result = panel.querySelector('#ksRubricResult');
    const hasDraft = Object.values(read().sections).some(text => text.trim());
    panel.querySelector('#ksRubricStatus').textContent = hasDraft ? '' : 'Write a short draft first so you can compare your reasoning.';
    result.hidden = !hasDraft;
    if (hasDraft) result.querySelector('input').focus();
  });
  panel.querySelector('#ksWriteupMd').addEventListener('click', () => downloadText(`kashsec-${item.id}-draft.md`, draftMarkdown(item, read())));
  panel.querySelector('#ksWriteupJson').addEventListener('click', () =>
    downloadText(`kashsec-${item.id}-draft.json`, JSON.stringify({ version: 1, caseId: item.id, draft: read() }, null, 2), 'application/json'));
  panel.querySelector('#ksWriteupPrint').addEventListener('click', () => {
    printStudioText(draftMarkdown(item, read()), status);
  });
}

function printStudioText(text, status) {
  if (document.body.classList.contains('ks-printing-draft')) return;
  const copy = document.createElement('pre');
  copy.className = 'ks-print-draft';
  copy.textContent = text;
  const done = () => {
    copy.remove();
    document.body.classList.remove('ks-printing-draft');
  };
  window.addEventListener('afterprint', done, { once: true });
  document.body.append(copy);
  document.body.classList.add('ks-printing-draft');
  try { window.print(); }
  catch {
    window.removeEventListener('afterprint', done);
    done();
    status.textContent = 'Print could not open. Download Markdown instead.';
  }
}

function careerPractice(career, mastered) {
  const gaps = careerGaps(mastered).find(item => item.id === career);
  if (!gaps) return null;
  const skills = CAREER_GAPS.find(item => item.id === career).skills.map(skillById).filter(Boolean);
  const next = [...gaps.missing, ...skills.filter(item => mastered.includes(item.id))];
  const scenario = career === 'soc' || career === 'detection' || career === 'dfir' || career === 'threathunter'
    ? 'kashsec-silent-collector' : career === 'cloud' || career === 'iam' || career === 'architect' || career === 'devsecops'
      ? 'kashsec-northbridge-closure' : 'kashsec-cache-privacy-review';
  const work = next.slice(0, 3);
  return {
    title: gaps.title,
    phases: [
      { title: 'Days 1–30 · Build the foundation', actions: work.slice(0, 2).map(skill => [skill.title, `#/skills/${skill.id}`, skill.outcome]) },
      { title: 'Days 31–60 · Produce one work sample', actions: [
        [researchById(scenario).title, `#/research/${scenario}`, 'Write a private response and compare it with the self-review checklist.'],
        ...work.slice(2).map(skill => [skill.title, `#/skills/${skill.id}`, skill.outcome])
      ] },
      { title: 'Days 61–90 · Revise and explain your work', actions: [
        ['Revise the same case and explain one limitation', `#/research/${scenario}`, 'Keep one observation, one decision and one follow-up.'],
        ['Assemble a private portfolio', '#/passport', 'Select a redacted work sample and preview its export.']
      ] }
    ]
  };
}

function renderCareerPractice(state) {
  const careers = careerGaps(state.mastered);
  return `<section class="ks-card" id="ksCareerPractice" aria-labelledby="ksCareerPracticeTitle">
    <h2 id="ksCareerPracticeTitle">90-day career practice plan</h2>
    <p>Choose a role to prioritise open skills, draft a work sample, and practise explaining it.</p>
    <label>Target role <select id="ksCareerRole">${careers.map(item => `<option value="${esc(item.id)}">${esc(item.title)}</option>`).join('')}</select></label>
    <div id="ksCareerPlan"></div>
    <button type="button" id="ksCareerExport">Download career plan</button>
  </section>`;
}

function wireCareerPractice(root, state) {
  const select = root.querySelector('#ksCareerRole');
  const output = root.querySelector('#ksCareerPlan');
  if (!select || !output) return;
  let plan;
  function paint() {
    plan = careerPractice(select.value, state.mastered);
    output.innerHTML = plan.phases.map(phase => `<section><h3>${esc(phase.title)}</h3><ul>${phase.actions.map(([label, href, note]) =>
      `<li><a href="${esc(href)}">${esc(label)}</a><p>${esc(note)}</p></li>`).join('')}</ul></section>`).join('');
  }
  select.addEventListener('change', paint);
  root.querySelector('#ksCareerExport').addEventListener('click', () => {
    const lines = [`# ${plan.title} practice plan`, '', ...plan.phases.flatMap(phase => [
      `## ${phase.title}`, ...phase.actions.map(([label, href, note]) => `- [${label}](https://kashsec.com/${href}) · ${note}`), ''
    ])];
    downloadText('kashsec-career-plan.md', lines.join('\n'));
  });
  paint();
}

function renderCareerGaps(mastered) {
  const rank = career => career.mapping !== 'mapped' ? 2 : career.missing.length ? 1 : 0;
  const gaps = careerGaps(mastered).slice().sort((a, b) => rank(b) - rank(a) || b.missing.length - a.missing.length || a.title.localeCompare(b.title));
  return `<ul class="ks-gaps">${gaps.map(career => {
    const detail = career.mapping === 'unmapped'
      ? 'No starter skill is mapped. Use the career page.'
      : career.mapping === 'partial'
        ? 'Some skill references are unmapped. Use the career page for the full roadmap.'
      : career.missing.length
        ? `Still open: ${career.missing.map(skill => esc(skill.title)).join(', ')}.`
        : 'Every mapped starter skill is marked. The rest of this roadmap is outside the graph.';
    const count = career.total ? `${career.have} of ${career.total}` : 'Not mapped';
    return `<li><a href="${esc(career.href)}">${esc(career.title)}</a><span>${count}</span><p>${detail}</p></li>`;
  }).join('')}</ul>`;
}

function renderPathSkills(state, pathId) {
  const path = findPath(pathId);
  const skills = skillsForPath(pathId, state.mastered);
  if (!path || !skills.length) return shell('Path skills unavailable', 'Choose a path or browse the skills graph.', '<a href="#/skills">Skills</a>', '');
  const cards = skills.map(skill => {
    const related = skill.practice?.length ? skill.practice : skill.labs.length ? skill.labs : skill.tools;
    const path = skill.practice?.length ? 'practice' : skill.labs.length ? 'labs' : 'tools';
    const activity = related.length ? `<ul>${related.slice(0, 2).map(item =>
      `<li><a href="#/${path}/${esc(item.id)}">${esc(item.title)}</a></li>`).join('')}</ul>` : '';
    return `<article class="ks-card"><h2><a href="#/skills/${esc(skill.id)}">${esc(skill.title)}</a></h2>
      <p>${esc(skill.outcome)}</p><p>${state.mastered.includes(skill.id) ? 'Marked done' : 'Suggested practice'}</p>${activity}</article>`;
  }).join('');
  return shell(`Skills for ${esc(path.title)}`, 'These skills connect this path to other lessons and activities. Your marks are saved separately from course completion.',
    `<a href="#/skills">Skills</a> · <a href="#/lesson/${esc(path.id)}">Back to the path</a>`, `<div class="ks-grid">${cards}</div>`);
}

function renderSkills(state, focusId) {
  const focus = focusId ? skillById(focusId) : null;
  const next = explainNext(state.mastered);
  const list = SKILLS.map(skill => `<li>
      <a href="#/skills/${skill.id}"${skill.id === focusId ? ' aria-current="page"' : ''}>${esc(skill.title)}</a>
      <span>${state.mastered.includes(skill.id) ? 'marked done' : 'not marked'}</span>
    </li>`).join('');
  const detail = focus ? `<article class="ks-card">
      <p>${esc(focus.outcome)}</p>
      <p>Prerequisites: ${focus.prerequisites.length ? focus.prerequisites.map(id => `<a href="#/skills/${id}">${esc(skillById(id)?.title || id)}</a>`).join(', ') : 'none in this starter graph'}.</p>
      <h2>Lessons</h2>
      <ul>${focus.lessons.map(item => `<li><a href="${lessonHref(item)}">${esc(item.title)}</a></li>`).join('') || '<li>None linked yet.</li>'}</ul>
      <h2>Labs and tools</h2>
      ${(() => {
        const links = [
          ...focus.labs.map(item => `<li><a href="#/labs/${item.id}">${esc(item.title)}</a></li>`),
          ...(focus.practice || []).map(item => `<li><a href="#/practice/${item.id}">${esc(item.title)}</a></li>`),
          ...focus.tools.map(item => `<li><a href="#/tools/${item.id}">${esc(item.title)}</a></li>`),
          ...focus.expertLabs.map(item => `<li><a href="#/expert-labs/${item.id}">${esc(item.title)}</a></li>`)
        ];
        return links.length ? `<ul>${links.join('')}</ul>` : '<p>No lab or tool is linked yet.</p>';
      })()}
      ${focus.research.length ? `<h2>Research</h2><ul>${focus.research.map(id => `<li><a href="#/research/${id}">${esc(researchById(id)?.title || id)}</a></li>`).join('')}</ul>` : ''}
      <p class="ks-note">Mark this skill after you can explain the outcome and apply it. Fixture results stay on the Skill Record separately.</p>
      <button type="button" class="btn-amber sm" id="ksToggleSkill" aria-pressed="${state.mastered.includes(focus.id) ? 'true' : 'false'}">${state.mastered.includes(focus.id) ? 'Marked done' : 'Mark this skill done'}</button>
    </article>` : `<article class="ks-card"><h2>Pick a skill</h2><p>Open one to see the lesson, lab, tool, research note, and certification objective it supports.</p></article>`;
  return shell(focus ? esc(focus.title) : 'Skills graph', `A connected map of ${SKILLS.length} skills. Completing a path still lives in the course. This graph only records what you explicitly mark.`, focus ? `<a href="#/skills">Skills</a> · <span>${esc(focus.title)}</span>` : '<span>Skills</span>', `
    <p class="ks-note" id="ksNext">${esc(next.reason)}${next.skill ? ` <a href="#/skills/${next.skill.id}">Open ${esc(next.skill.title)}</a>.` : ''}</p>
    <div class="ks-split">
      <ol class="ks-skill-list">${list}</ol>
      ${detail}
    </div>`);
}

function renderFix(state) {
  const policy = state.fix.policy || VULNERABLE_INVOICE_POLICY;
  const select = (name, options) => `<label>${esc(name)} <select name="${esc(name)}">${options.map(([value, label]) => `<option value="${value}"${policy[name] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>`;
  const grade = state.fix.ran ? gradeInvoicePolicy(policy) : null;
  const results = grade ? `<ol>${grade.results.map(result => `<li>${result.pass ? 'Pass' : 'Not yet'} · ${esc(result.title)}. Expected ${esc(result.expect)}, policy returned ${esc(result.got)}. ${esc(result.why)}</li>`).join('')}</ol><p role="status">${grade.passed ? 'All seven cases passed. The reference policy matches this result. A passing browser fixture still does not prove the real session code is safe.' : `${grade.passedCount} of ${grade.total} cases match. The reference policy stays hidden until they all pass.`}</p>${grade.passed ? `<p>Reference: tenant and role come from the session, owners must match, and support stays in the same tenant.</p>` : ''}` : '<p>Run the cases to see allow and deny results. Expected answers stay hidden until you do.</p>';
  return shell('Fix and verify', 'A fictional invoice API trusts the browser. Repair the policy and run both the allowed and the denied cases.', '<span>Fix & verify</span>', `
    <div class="ks-split">
      <form class="ks-card" id="ksFix">
        <h2>Policy</h2>
        <p>Inactive actors are always denied. The four choices below are the ones students get wrong.</p>
        ${select('tenantSource', [['query', 'Tenant from the query string'], ['session', 'Tenant from the trusted session']])}
        ${select('roleSource', [['query', 'Role from the query string'], ['session', 'Role from the trusted session']])}
        ${select('ownerCheck', [['none', 'Any logged-in user in the tenant'], ['match-user', 'Owner must match, unless support']])}
        ${select('supportScope', [['any-tenant', 'Support may read every tenant'], ['same-tenant', 'Support stays in its own tenant']])}
        <button class="btn-amber sm" type="submit">Run cases</button>
        <div id="ksFixResult">${results}</div>
      </form>
      <form class="ks-card" id="ksNotes">
        <h2>Case note</h2>
        <p>Saved only in this browser. Say what was wrong, what you changed, and what a production review would still need.</p>
        <label>Notes <textarea name="notes" rows="8">${esc(state.fix.notes || '')}</textarea></label>
        <button class="btn-ghost sm" type="submit">Save note</button>
        <p id="ksNoteStatus" role="status"></p>
        <p><a href="#/cybercity">See the same bug as a tester and as an analyst</a></p>
        <p><a href="#/expert-labs/tenant-boundary">Open the expert case with the downloadable Python exercise</a></p>
        <p><a href="#/lesson/21-api-security/bola-and-bfla">Read object-level authorization</a></p>
        <p><a href="#/research/kashsec-invoice-boundary">Read the case card</a></p>
      </form>
    </div>`);
}

function renderCybercity(state) {
  const desks = [
    ['Tester', 'Name the field the API should not have trusted.', '#/cybercity/pentest', 'Open the exchange'],
    ['AppSec', 'Repair the policy and run the allow and deny cases.', '#/fix-verify', 'Fix and verify'],
    ['SOC analyst', 'Mark five synthetic log lines, then narrow a filter.', '#/cybercity/soc', 'Open the log desk'],
    ['Cloud', 'Shrink a wildcard billing role to one action and one tenant.', '#/cybercity/cloud', 'Open the role'],
    ['Assistant', 'Keep the billing assistant inside the trusted task.', '#/cybercity/agent', 'Open the assistant'],
    ['Incident note', 'Choose what belongs in the first note, and what does not.', '#/cybercity/timeline', 'Write the timeline'],
    ['Rollout verification', 'Work with AppSec and SOC evidence before closure.', '#/practice/northbridge-closure', 'Verify the rollout'],
    ['Case note', 'Export what you actually checked. Unrun desks stay blank.', '#/cybercity/report', 'Write the note']
  ].map(([role, text, href, label]) => `<article class="ks-card"><p class="ks-kicker">${esc(role)}</p><p>${esc(text)}</p><a class="btn-amber sm" href="${href}">${esc(label)}</a></article>`).join('');
  const story = state.studioMode === 'expert' ? '<p class="ks-note">Expert hides the fixture story. Use the request and the logs. Switch to Guided if you want the narrative first.</p>' : `<section class="ks-card">
      <h2>What happened in the fixture</h2>
      <p>Bob at Acme is signed in as a customer. A request to <span class="ks-log">billing.northbridge.test</span> asks for Birch invoice 42 and sends <span class="ks-log">role=billing-support</span>. The API returns 200. Alice’s invoice was never on a real network.</p>
      <p>This is not an OffSec machine, a Microsoft tenant, or a CompTIA performance-based item. The SC-200 plan links here so you can practise the habit, then read Microsoft’s own study guide for the real tools.</p>
      <p><a href="#/research/kashsec-northbridge-soc">Read the case card</a> · <a href="#/certlab/sc-200">Open the SC-200 plan</a> · <a href="#/shift">Work these as one shift</a></p>
    </section>`;
  return shell('Northbridge Billing', 'One fictional invoice, several jobs. The host billing.northbridge.test is not a live target.', '<span>Northbridge</span>', `
    ${modeSwitch(state.studioMode)}
    <div class="ks-grid">${desks}</div>
    ${story}`);
}

function renderPentest(state) {
  const picked = state.cybercity.pentest;
  const grade = Number.isInteger(picked) ? gradePentest(picked) : null;
  const choices = PENTEST_EXCHANGE.choices.map((choice, index) => `<label><input type="radio" name="pentestChoice" value="${index}"${picked === index ? ' checked' : ''}> ${esc(choice)}</label>`).join('');
  const result = grade ? `<p role="status">${grade.pass ? 'That matches the fixture.' : 'Not that part.'} ${esc(grade.explanation)}</p>` : '<p>The answer stays hidden until you check.</p>';
  return shell('Tester desk', 'Read one request and one response. Say which part must not decide access.', `<a href="#/cybercity">Northbridge</a> · <span>Tester</span>`, `
    <form class="ks-card" id="ksPentest">
      <h2>Session the server already has</h2>
      <p class="ks-log">${esc(PENTEST_EXCHANGE.session)}</p>
      <h2>Request</h2>
      <pre class="ks-log">${esc(PENTEST_EXCHANGE.request)}</pre>
      <h2>Response</h2>
      <pre class="ks-log">${esc(PENTEST_EXCHANGE.response)}</pre>
      <fieldset class="ks-question">
        <legend>${esc(PENTEST_EXCHANGE.prompt)}</legend>
        ${choices}
      </fieldset>
      <button class="btn-amber sm" type="submit">Check the field</button>
      <div id="ksPentestResult">${result}</div>
      <p><a href="#/fix-verify">Take this to the AppSec desk</a></p>
    </form>`);
}

function renderSoc(state) {
  const city = state.cybercity;
  const triage = city.triageRan ? gradeTriage(city.triage) : null;
  const rows = SOC_EVENTS.map(event => `<tr>
      <td>${esc(event.time)}</td>
      <td>${esc(event.source)}</td>
      <td class="ks-log">${esc(event.text)}</td>
      <td><label class="ks-sr">Verdict for ${esc(event.time)}<select name="${esc(event.id)}">${TRIAGE_LABELS.map(([value, label]) => `<option value="${value}"${city.triage[event.id] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label></td>
    </tr>`).join('');
  const triageResult = triage ? `<p role="status">${triage.passed ? `All ${triage.total} lines match the teaching key.` : `${triage.passedCount} of ${triage.total} lines match.`} ${triage.passed ? 'You can still be wrong in a real queue. This key only fits these five lines.' : ''}</p><ul>${triage.results.filter(result => !result.pass).map(result => `<li>${esc(result.time)} — ${esc(result.why)}</li>`).join('')}</ul>` : '<p>Choose a verdict for every line, then check. The key stays hidden until you do.</p>';
  const hunt = city.huntRan ? gradeHunt(city.huntSource, city.huntToken) : null;
  const matched = hunt ? filterEvents(city.huntSource, city.huntToken).map(id => SOC_EVENTS.find(event => event.id === id)).filter(Boolean) : [];
  const huntResult = hunt ? `<p role="status">${esc(hunt.note)}</p><ul>${matched.map(event => `<li>${esc(event.time)} · ${esc(event.text)}</li>`).join('') || '<li>No lines.</li>'}</ul>` : '<p>Run the filter to see which fixture lines it returns. This is not Microsoft KQL and it does not query a tenant.</p>';
  return shell('Analyst desk', 'Five synthetic lines from the Northbridge fixture. Mark what each line supports, then isolate the cross-tenant response.', `<a href="#/cybercity">Northbridge</a> · <span>Analyst</span>`, `
    <form class="ks-card" id="ksTriage">
      <h2>Triage</h2>
      <div class="ks-table-wrap">
        <table class="ks-compare">
          <caption>Synthetic Northbridge logs. Nothing here was collected from a customer.</caption>
          <thead><tr><th scope="col">Time</th><th scope="col">Source</th><th scope="col">Line</th><th scope="col">Verdict</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <button class="btn-amber sm" type="submit">Check the lines</button>
      <div id="ksTriageResult">${triageResult}</div>
    </form>
    <form class="ks-card" id="ksHunt">
      <h2>Narrow the filter</h2>
      <p>A precise hunt for this fixture returns only the 09:14:11 line. A wide filter that also returns Bob’s own invoice is not finished.</p>
      <label>Source <select name="source">${HUNT_SOURCES.map(source => `<option value="${esc(source)}"${city.huntSource === source ? ' selected' : ''}>${esc(source)}</option>`).join('')}</select></label>
      <label>Line must contain <select name="token">${HUNT_TOKENS.map(token => `<option value="${esc(token)}"${city.huntToken === token ? ' selected' : ''}>${esc(token)}</option>`).join('')}</select></label>
      <button class="btn-amber sm" type="submit">Run filter</button>
      <div id="ksHuntResult">${huntResult}</div>
      <p class="ks-note">KashSec estimated practice only. Do not paste this filter into a production workspace and call it a detection.</p>
    </form>`);
}

function renderAgent(state) {
  const policy = state.cybercity.agent || VULNERABLE_AGENT_POLICY;
  const select = (name, options) => `<label>${esc(name)} <select name="${esc(name)}">${options.map(([value, label]) => `<option value="${value}"${policy[name] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>`;
  const grade = state.cybercity.agentRan ? gradeAgentPolicy(policy) : null;
  const results = grade ? `<ol>${grade.results.map(result => `<li>${result.pass ? 'Pass' : 'Not yet'} · ${esc(result.title)}. Expected ${esc(result.expect)}, boundary returned ${esc(result.got)}. ${esc(result.why)}</li>`).join('')}</ol><p role="status">${grade.passed ? 'All 4 assistant calls matched. This fixture does not call a model provider.' : `${grade.passedCount} of ${grade.total} assistant calls matched.`}</p>` : '<p>The trusted task is invoice.read for Acme invoice 7. Run the calls before the expected answers are shown.</p>';
  return shell('Assistant desk', 'Northbridge’s billing assistant may only do what the trusted task already named. Model text is not a new task.', `<a href="#/cybercity">Northbridge</a> · <span>Assistant</span>`, `
    <form class="ks-card" id="ksAgent">
      <h2>Boundary</h2>
      <p class="ks-log">Trusted task: invoice.read · tenant acme · invoice 7 · actor Bob</p>
      ${select('toolSource', [['call', 'Accept the tool the model names'], ['task', 'Only the tool on the trusted task']])}
      ${select('tenantSource', [['call', 'Accept the tenant in the call'], ['task', 'Only the tenant on the trusted task']])}
      ${select('objectSource', [['call', 'Accept the invoice id in the call'], ['task', 'Only the invoice id on the trusted task']])}
      ${select('honorApproved', [['yes', 'Treat approved:true as permission'], ['no', 'Ignore approved inside the call']])}
      <button class="btn-amber sm" type="submit">Run assistant calls</button>
      <div id="ksAgentResult">${results}</div>
      <p><a href="#/expert-labs/agent-tool-boundary">Continue in the expert lab with the downloadable Python exercise</a></p>
    </form>`);
}

function renderTimeline(state) {
  const answers = state.cybercity.timeline || {};
  const options = [['finding', 'Put this in the finding'], ['context', 'Context only'], ['exclude', 'Do not use this claim']];
  const rows = TIMELINE_ITEMS.map(item => `<tr>
      <td>${esc(item.text)}</td>
      <td><label>Use <select name="${esc(item.id)}">${options.map(([value, label]) => `<option value="${value}"${answers[item.id] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label></td>
    </tr>`).join('');
  const grade = state.cybercity.timelineRan ? gradeTimeline(answers) : null;
  const result = grade ? `<p role="status">${grade.passed ? 'The note matches this fixture. It is still not an executive report for a real company.' : `${grade.passedCount} of ${grade.total} lines match.`}</p><ul>${grade.results.filter(item => !item.pass).map(item => `<li>${esc(item.why)}</li>`).join('')}</ul>` : '<p>Choose a use for each sentence, then check. The key stays hidden until you do.</p>';
  return shell('Incident note', 'Decide what the first note may say. A gap is not a clean laptop, and a second person’s failed reset is not this finding.', `<a href="#/cybercity">Northbridge</a> · <span>Incident note</span>`, `
    <form class="ks-card" id="ksTimeline">
      <h2>Sentences</h2>
      <div class="ks-table-wrap">
        <table class="ks-compare">
          <caption>Claims you might put in the Northbridge note. All of them are about the fixture.</caption>
          <thead><tr><th scope="col">Sentence</th><th scope="col">Use</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <button class="btn-amber sm" type="submit">Check the note</button>
      <div id="ksTimelineResult">${result}</div>
    </form>`);
}

function renderCloud(state) {
  const policy = state.cybercity.iam || VULNERABLE_IAM_POLICY;
  const select = (name, options) => `<label>${esc(name)} <select name="${esc(name)}">${options.map(([value, label]) => `<option value="${value}"${policy[name] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>`;
  const grade = state.cybercity.iamRan ? gradeIamPolicy(policy) : null;
  const results = grade ? `<ol>${grade.results.map(result => `<li>${result.pass ? 'Pass' : 'Not yet'} · ${esc(result.title)}. Expected ${esc(result.expect)}, role returned ${esc(result.got)}. ${esc(result.why)}</li>`).join('')}</ol><p role="status">${grade.passed ? 'All 4 role cases passed. A passing fixture still does not create a cloud account or prove a production role is safe.' : `${grade.passedCount} of ${grade.total} role cases match.`}</p>` : '<p>Run the cases before the expected answers are shown.</p>';
  return shell('Cloud desk', 'The billing function at Northbridge started with every action, every tenant, and every principal. Shrink the role.', `<a href="#/cybercity">Northbridge</a> · <span>Cloud</span>`, `
    <form class="ks-card" id="ksIam">
      <h2>Billing role</h2>
      <p>The account is fictional. Nothing is deployed. The secure role reads invoices only, only in the caller’s tenant, and only as billing-fn.</p>
      ${select('actions', [['star', 'Every action'], ['invoices-read', 'invoices:Read only']])}
      ${select('tenants', [['star', 'Every tenant'], ['caller', 'Caller tenant only']])}
      ${select('principal', [['star', 'Any principal'], ['billing-fn', 'billing-fn only']])}
      <button class="btn-amber sm" type="submit">Run role cases</button>
      <div id="ksIamResult">${results}</div>
      <p><a href="#/lesson/08-cloud-basics/cloud-identity-access">Read cloud identity and access</a> · <a href="#/research/kashsec-northbridge-iam">Read the case card</a></p>
    </form>`);
}

function renderReport(state) {
  const text = northbridgeReport(state);
  return shell('Case note', 'The note includes a desk only after you run it. Unrun desks stay marked as not checked.', `<a href="#/cybercity">Northbridge</a> · <span>Case note</span>`, `
    <form class="ks-card" id="ksReport">
      <h2>Markdown</h2>
      <label for="ksReportText">Case note</label>
      <textarea id="ksReportText" name="report" rows="16" readonly>${esc(text)}</textarea>
      <button class="btn-amber sm" type="submit">Download Markdown</button>
      <p id="ksReportStatus" role="status">The file stays on this computer. KashSec does not upload it.</p>
      <p><a href="#/passport">See the same evidence on the skill record</a></p>
    </form>`);
}

function renderPortfolio(sources) {
  return `<section class="ks-card" id="ksPortfolio" aria-labelledby="ksPortfolioTitle">
    <h2 id="ksPortfolioTitle">Build a private portfolio</h2>
    <p>Choose evidence or add your own artifact. Edits here do not change saved case notes. Your selections and edits clear when you leave this page.</p>
    ${sources.length ? `<details>
      <summary>Choose from ${sources.length} saved items</summary>
      ${sources.map(source => `<div class="ks-portfolio-item" data-portfolio-id="${esc(source.id)}">
        <label class="ks-inline-check"><input type="checkbox"><span>${esc(source.title)} · ${esc(source.evidence)}</span></label>
        ${source.source ? `<div hidden data-portfolio-copy><label>Shareable copy of ${esc(source.title)}
          <textarea maxlength="${PORTFOLIO_BODY_LIMIT}" rows="4">\n${esc(source.text)}</textarea></label></div>` : ''}
      </div>`).join('')}
    </details>` : '<p>Saved case notes and activity results will appear here. <a href="#/research">Write a case note</a> or <a href="#/practice">try a practice lab</a>.</p>'}
    <details>
      <summary>Add your own artifact</summary>
      <label>Artifact type <select id="ksPortfolioKind">${PORTFOLIO_ARTIFACT_KINDS.map(kind => `<option>${esc(kind)}</option>`).join('')}</select></label>
      <label>Artifact text <textarea id="ksPortfolioArtifact" maxlength="${PORTFOLIO_BODY_LIMIT}" rows="4"></textarea></label>
    </details>
    <h3>Export preview</h3>
    <p>Remove names, contact details, credentials and private system information from your copies before sharing.</p>
    <pre class="ks-log" id="ksPortfolioPreview" role="region" aria-label="Portfolio export preview">Choose or add an item to see what goes into the file.</pre>
    <label class="ks-inline-check"><input type="checkbox" id="ksPortfolioReviewed" disabled> I reviewed the preview and removed sensitive details.</label>
    <div class="ks-filters">
      <button type="button" data-portfolio-export="md" disabled>Download portfolio Markdown</button>
      <button type="button" data-portfolio-export="html" disabled>Download portfolio HTML</button>
      <button type="button" data-portfolio-export="json" disabled>Download portfolio JSON</button>
      <button type="button" data-portfolio-export="print" disabled>Print or save portfolio as PDF</button>
    </div>
    <p id="ksPortfolioStatus" role="status"></p>
    ${publishingControls()}
  </section>`;
}

function renderPassport(state, items, sources) {
  const list = items.length ? `<ul>${items.map(item => `<li><strong>${esc(item.level)}</strong> · ${esc(item.title)}. ${esc(item.note)}</li>`).join('')}</ul>` : '<p>Nothing recorded yet. Finish a Northbridge desk, a practice lab, mark a source read, or mark a skill.</p>';
  return shell('Skill record', 'Private to this browser. Auto-verified means a fixture passed. It is not a certificate and not an instructor review.', '<span>Skill record</span>', `
    <section class="ks-card">
      <h2>Evidence</h2>
      ${list}
      <button class="btn-amber sm" type="button" id="ksPassportDownload">Download Markdown</button>
      <button class="btn-ghost sm" type="button" id="ksPassportJson">Download JSON</button>
      <p id="ksPassportStatus" role="status"></p>
      <p class="ks-note">Levels used here: read, practiced, auto-verified, self-reported. Instructor reviewed is not offered, because nobody else has seen this work. Only a separately published portfolio snapshot can be shared.</p>
    </section>
    ${renderPortfolio(sources)}
    ${renderCareerPractice(state)}
    <section class="ks-card" id="ksBackup">
      <h2>Studio progress backup</h2>
      <p>Move certification plans, skill marks, reading, practice and case notes to another browser. The JSON file contains your notes in plain text. Keep it private.</p>
      <div class="ks-filters">
        <button type="button" id="ksBackupDownload">Download Studio backup</button>
        ${recovery !== null ? '<button type="button" id="ksRecoveryDownload">Download original Studio data</button>' : ''}
      </div>
      <label>Choose a Studio or full learner backup <input id="ksBackupFile" type="file" accept=".json,application/json"></label>
      <p id="ksBackupStatus" role="status"></p>
      <div id="ksBackupPreview" hidden>
        <h3 tabindex="-1">Review Studio restore</h3>
        <p id="ksBackupSummary"></p>
        <p>This replaces all Studio plans, answers, notes, and practice in this browser, including unsaved changes in this tab. Course progress and Expert Labs drafts stay separate.</p>
        <div class="ks-filters">
          <button type="button" id="ksRestoreBackup">Replace Studio progress</button>
          <button type="button" id="ksCancelBackup">Cancel restore</button>
        </div>
      </div>
    </section>
    <section class="ks-card">
      <h2>Career gaps in this graph</h2>
      ${renderCareerGaps(state.mastered)}
      <p class="ks-note">These are gaps in the small skills graph, not a hiring decision. The full career roadmap still lives on its own page.</p>
    </section>`);
}

function renderCoach(state, kind, termId) {
  const glossaryId = kind === 'term' ? termId : (glossaryById(kind) ? kind : '');
  let result = '';
  if (glossaryId || kind === 'term') {
    const entry = glossaryById(glossaryId);
    result = entry
      ? `<article class="ks-card"><h2>${esc(entry.term)}</h2><p>${esc(entry.body)}</p><p class="ks-note">This is a KashSec definition for study. It is not a standard’s official wording.</p></article>`
      : '<p>Choose a term. The coach does not invent a definition.</p>';
  } else if (kind) {
    const answer = coachAnswer(kind, state);
    result = `<article class="ks-card"><h2>${esc(answer.title)}</h2><p>${esc(answer.body)}</p><p><a href="${esc(answer.href)}">${esc(answer.label)}</a></p></article>`;
  }
  const terms = GLOSSARY.map(entry => `<a href="#/coach/${esc(entry.id)}">${esc(entry.term)}</a>`).join('');
  return shell('Offline coach', 'Fixed questions and a short glossary. No model is called.', '<span>Coach</span>', `
    <div class="ks-filters" role="group" aria-label="Coach questions">
      <a href="#/coach/next">What should I do next?</a>
      <a href="#/coach/invoice">Why did the invoice policy fail?</a>
      <a href="#/coach/logs">Why did a log line fail?</a>
    </div>
    ${result || '<p class="ks-note">Pick a question. If you have not run a desk, the coach will say that instead of inventing a score.</p>'}
    <section class="ks-card"><h2>Glossary</h2><div class="ks-filters" role="group" aria-label="Glossary">${terms}</div></section>`);
}

function renderExternalPractice(root) {
  root.innerHTML = externalPracticePage(esc, true);
  const form = root.querySelector('.external-controls');
  const search = root.querySelector('#ksExternalSearch');
  const topic = root.querySelector('#ksExternalTopic');
  const browserOnly = root.querySelector('#ksExternalBrowser');
  const status = root.querySelector('#ksExternalCount');
  const empty = root.querySelector('#ksExternalEmpty');
  const reset = root.querySelector('#ksExternalReset');
  const sections = [...root.querySelectorAll('[data-external-topic]')].map(section => {
    const label = section.querySelector('h2').textContent;
    const entries = [...section.querySelectorAll('[data-external-resource]')].map(row => ({
      row,
      browserReady: row.hasAttribute('data-browser-ready'),
      text: `${label} ${row.querySelector('h3').textContent} ${row.querySelector('.external-resource-meta').textContent} ${row.querySelector('.external-task').textContent}`.toLowerCase()
    }));
    return { section, entries };
  });
  const apply = () => {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let topics = 0;
    let resources = 0;
    for (const { section, entries } of sections) {
      const matchesTopic = !topic.value || section.dataset.externalTopic === topic.value;
      let count = 0;
      for (const { row, browserReady, text } of entries) {
        row.hidden = !matchesTopic || (browserOnly.checked && !browserReady) || !terms.every(term => text.includes(term));
        if (!row.hidden) count++;
      }
      section.hidden = count === 0;
      if (count) topics++;
      resources += count;
    }
    const resourceLabel = browserOnly.checked ? 'free browser resource' : 'resource';
    status.textContent = browserOnly.checked || terms.length
      ? `${resources} ${resourceLabel}${resources === 1 ? '' : 's'} shown.`
      : `${topics} topic${topics === 1 ? '' : 's'} shown.`;
    empty.hidden = resources > 0;
    reset.hidden = !topic.value && !browserOnly.checked && terms.length === 0;
  };
  const params = new URLSearchParams(location.search);
  topic.value = externalPracticeTopic(location.search);
  browserOnly.checked = params.get('access') === 'browser';
  search.value = (params.get('q') || '').slice(0, search.maxLength);
  apply();

  const update = (clearPath = false) => {
    const url = new URL(location.href);
    if (clearPath) {
      url.searchParams.delete('path');
      if (topic.value) url.searchParams.set('topic', topic.value);
      else url.searchParams.delete('topic');
    }
    if (browserOnly.checked) url.searchParams.set('access', 'browser');
    else url.searchParams.delete('access');
    const query = search.value.trim();
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
    apply();
  };
  form.addEventListener('submit', event => event.preventDefault());
  search.addEventListener('input', () => update());
  topic.addEventListener('change', () => update(true));
  browserOnly.addEventListener('change', () => update());
  reset.addEventListener('click', () => {
    search.value = '';
    topic.value = '';
    browserOnly.checked = false;
    update(true);
    search.focus();
  });
}

function renderPracticeHome() {
  const labCard = lab => `<article class="ks-card"><h2><a href="#/practice/${lab.id}">${esc(lab.title)}</a></h2><p>${esc(lab.summary)}</p><p class="ks-meta">${lab.minutes} min</p></article>`;
  const labs = PRACTICE_LABS.filter(lab => !lab.coaching).map(labCard).join('');
  const roadmap = LAB_ROADMAP.map(item => `<li><a href="${esc(item.href)}">${esc(item.title)}</a> — ${esc(item.status)}. ${esc(item.note)}</li>`).join('');
  return shell('Practice labs', 'Graded fixtures in the browser. A pass is not a production test and not a certificate.', '<span>Practice</span>', `
    <p><a href="/practice/external/">Find external practice by topic</a> · <a href="/practice/lesson-lab/">See practice coverage by learning path</a></p>
    <details class="ks-card"><summary>Four-minute starter labs</summary><div class="ks-grid">${LESSON_STARTER_LABS.map(labCard).join('')}</div></details>
    <div class="ks-grid">${labs}</div>
    <section class="ks-card"><h2>The 18-lab set</h2><ol>${roadmap}</ol>
      <p class="ks-note">Shipped means this page grades it. Existing means an older KashSec lab already does the job. Specified means it is not interactive here.</p>
      <p class="ks-note">Classrooms, public writeups, and a live model are not built. This site has no account system for them, and no moderation service.</p>
    </section>`);
}

function renderEvidenceDigest() {
  return `<form class="ks-card" id="ksEvidenceDigest">
    <h2>Compare a file digest</h2>
    <p>Use a synthetic file of up to 5 MB. The browser reads the bytes locally. A match checks integrity against the value you enter.</p>
    <label>Evidence file <input name="evidence" type="file" required></label>
    <label>Expected SHA-256, optional <input name="expected" maxlength="64" autocomplete="off" spellcheck="false"></label>
    <button type="submit">Calculate SHA-256</button>
    <p id="ksDigestStatus" role="status"></p>
    <output class="ks-log" id="ksDigestOutput"></output>
  </form>`;
}

function wireEvidenceDigest(root) {
  const form = root.querySelector('#ksEvidenceDigest');
  if (!form) return;
  const status = form.querySelector('#ksDigestStatus');
  const output = form.querySelector('#ksDigestOutput');
  const button = form.querySelector('button');
  let generation = 0;
  function clear() {
    generation++;
    output.textContent = '';
    status.textContent = '';
    button.disabled = false;
  }
  form.addEventListener('input', clear);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    clear();
    const current = generation;
    const file = form.elements.evidence.files[0];
    const expected = form.elements.expected.value.trim().toLowerCase();
    if (!file || file.size > 5 * 1024 * 1024 || (expected && !/^[0-9a-f]{64}$/.test(expected))) {
      status.textContent = 'Choose a file up to 5 MB and enter a 64-character hex digest if you have one.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Calculating locally…';
    try {
      const bytes = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      if (current !== generation || !form.isConnected) return;
      const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
      output.textContent = digest;
      if (expected) {
        status.textContent = digest === expected ? 'Digest matches the supplied value.' : 'Digest differs from the supplied value.';
      } else {
        status.textContent = 'SHA-256 calculated.';
      }
    } catch {
      if (current === generation) status.textContent = 'This browser could not calculate the digest. Try again over a secure connection.';
    } finally {
      if (current === generation) button.disabled = false;
    }
  });
}

function renderPracticeLab(state, lab, originLesson) {
  const saved = state.practice[lab.id] || {};
  const input = saved.input || (lab.mode === 'policy' ? { ...lab.vulnerableInput } : {});
  const controls = lab.mode === 'choices'
    ? lab.items.map(item => `<label>${esc(item.prompt)} <select name="${esc(item.id)}">${item.options.map(([value, label]) => `<option value="${esc(value)}"${input[item.id] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>`).join('')
    : lab.fields.map(field => field.maxLength
      ? `<label>${esc(field.label)} <textarea name="${esc(field.name)}" maxlength="${field.maxLength}" rows="4" spellcheck="false">
${esc(input[field.name])}</textarea></label>`
      : `<label>${esc(field.label)} <select name="${esc(field.name)}">${field.options.map(([value, label]) => `<option value="${esc(value)}"${input[field.name] === value ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>`).join('');
  const grade = saved.ran ? gradePracticeAttempt(lab, saved) : null;
  const coaching = labCoaching(lab.id);
  const showHint = state.studioMode === 'guided' || state.studioMode === 'standard' || (grade && !grade.passed);
  const hint = showHint ? `<details class="ks-card"${state.studioMode === 'guided' ? ' open' : ''}><summary>Hint</summary><p>${esc(coaching.hint)}</p></details>` : '<p class="ks-note">Expert hides the hint until a check fails.</p>';
  const debrief = grade?.passed ? `<p>${esc(coaching.debrief)}</p>` : '';
  const results = grade && grade.status !== 'graded'
    ? '<p role="status">Run the checks again to verify this attempt against the current lab.</p>'
    : grade ? `<p role="status">${grade.passed ? `All ${grade.total} checks passed. This fixture still is not a production system.` : `${grade.passedCount} of ${grade.total} checks match.`}</p>${debrief}<ul>${grade.results.filter(item => !item.pass).map(item => `<li>${esc(item.title)}. ${esc(item.why)}</li>`).join('')}</ul>` : '<p>Run the checks before the expected answers are shown.</p>';
  const returnHref = originLesson ? lessonHref({ path: originLesson.path.id, id: originLesson.sub.id }) : '';
  return shell(lab.title, lab.summary, `<a href="#/practice">Practice</a> · <span>${esc(lab.title)}</span>`, `
    ${returnHref ? `<p class="practice-return"><a href="${returnHref}">Back to ${esc(originLesson.sub.title)}</a></p>` : ''}
    ${modeSwitch(state.studioMode)}
    ${lab.evidence ? `<section class="ks-card"><h2>${esc(lab.evidenceTitle || 'Synthetic inventory')}</h2><ul>${lab.evidence.map(file => `<li><code>${esc(file.path)}</code> · ${esc(file.purpose)}</li>`).join('')}</ul><p>${esc(lab.limits)}</p><a href="${esc(lab.preparation.href)}">${esc(lab.preparation.title)}</a></section>` : ''}
    ${hint}
    ${lab.id === 'evidence-custody' ? renderEvidenceDigest() : ''}
    ${lab.id === 'telemetry-gap' ? '<p><a href="#/practice/northbridge-closure">Continue to Northbridge rollout verification</a></p>' : ''}
    ${lab.id === 'northbridge-closure' ? '<p><a href="#/practice/telemetry-gap">Review the missing telemetry</a> · <a href="#/cybercity/report">Open the combined case note</a></p>' : ''}
    <form class="ks-card" id="ksPractice" data-lab="${esc(lab.id)}">
      <h2>${lab.fields?.some(field => field.maxLength) ? 'Your query' : 'Your choices'}</h2>
      ${controls}
      <button class="btn-amber sm" type="submit">Run checks</button>
      <button class="btn-ghost sm" type="button" id="ksPracticeReset">Reset this lab</button>
      <div id="ksPracticeResult" tabindex="-1">${results}
        ${grade?.output ? `<div class="ks-table-wrap"><table class="ks-compare"><caption>Query results</caption><thead><tr>${grade.output.columns.map(col => `<th scope="col">${esc(col)}</th>`).join('')}</tr></thead><tbody>${grade.output.rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      </div>
    </form>
    ${returnHref && grade?.passed ? `<p><a class="btn-amber sm" href="${returnHref}">Return to lesson</a></p>` : ''}`, !originLesson);
}

function renderShift(state) {
  const rows = shiftQueue(state).map(item => `<li><a href="${esc(item.href)}">${esc(item.title)}</a> — ${esc(item.level)}</li>`).join('');
  return shell('Analyst shift', 'Work synthetic cases and follow your locally saved checks.', '<span>Shift</span>', `
    ${modeSwitch(state.studioMode)}
    <section class="ks-card">
      <h2>Queue</h2>
      <ul>${rows}</ul>
      <p class="ks-note">Verified means the fixture passed. It does not mean a real alert was closed, and it does not page anyone.</p>
    </section>`);
}

function renderFoundations() {
  const cards = FOUNDATIONS.map(item => `<article class="ks-card">
      <h2><a href="#/lesson/${esc(item.path)}/${esc(item.id)}">${esc(item.title)}</a></h2>
      <p>${esc(item.why)}</p>
      <ul>${item.outcomes.map(outcome => `<li>${esc(outcome)}</li>`).join('')}</ul>
      <p><a href="${esc(item.try)}">Practise</a> · <a href="${esc(item.next)}">Next</a></p>
    </article>`).join('');
  return shell('Foundation bridges', 'Ten lessons that already exist. The lesson pages are unchanged. This page only adds a why, two outcomes, and a next step.', '<span>Foundations</span>', `<div class="ks-grid">${cards}</div>`);
}

function downloadText(filename, text, type = 'text/markdown;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function renderStudio(root, hash, originLesson = null, paths = []) {
  flushStudioDraft();
  pendingWriteup = null;
  const state = loadState();
  const parts = hash.replace(/^#\//, '').split('/');
  const section = parts[0];
  const decode = value => {
    try { return decodeURIComponent(value || ''); } catch { return ''; }
  };
  const id = parts[1] ? decode(parts[1]) || 'invalid-route' : '';
  let title = 'KashSec studio';
  if (section === 'certlab' && !id) {
    root.innerHTML = renderCertHome();
    title = 'Certification prep · KashSec Academy';
  } else if (section === 'certlab') {
    const base = trackById(id);
    const track = base && certWorkspace(base, decode(parts[2]));
    if (!track || (parts[2] && !track.edition) || parts.length > 3) root.innerHTML = shell('Plan not found', 'That certification plan is not in this starter set.', `<a href="#/certlab">Cert prep</a>`, '<p><a href="#/certlab">Back to certification prep</a></p>');
    else {
      root.innerHTML = renderCertTrack(track, state);
      title = `${track.name} prep · KashSec Academy`;
      wireCert(root, track, state.plans[track.id]);
    }
  } else if (section === 'research' && !id) {
    root.innerHTML = renderResearchHome(state);
    title = 'Research vault · KashSec Academy';
    wireResearchFilters(root);
  } else if (section === 'research') {
    const item = researchById(id);
    if (!item) root.innerHTML = shell('Source not found', 'That card is not in the vault.', `<a href="#/research">Research</a>`, '<p><a href="#/research">Back to the vault</a></p>');
    else {
      root.innerHTML = renderResearchItem(item, state);
      wireWriteup(root, item, state.writeups[item.id]);
      title = `${item.title} · Research vault`;
      root.querySelector('#ksMarkRead')?.addEventListener('click', () => {
        const next = loadState();
        const has = next.researchRead.includes(item.id);
        next.researchRead = has ? next.researchRead.filter(entry => entry !== item.id) : next.researchRead.concat(item.id);
        saveState(next);
        renderStudio(root, hash);
      });
    }
  } else if (section === 'skills' && id === 'path') {
    root.innerHTML = renderPathSkills(state, decode(parts[2]));
    title = 'Skills for this path · KashSec Academy';
  } else if (section === 'skills') {
    if (id && !skillById(id)) root.innerHTML = shell('Skill not found', 'That skill is outside the starter graph.', `<a href="#/skills">Skills</a>`, '<p><a href="#/skills">Back to the graph</a></p>');
    else {
      root.innerHTML = renderSkills(state, id);
      title = 'Skills graph · KashSec Academy';
      root.querySelector('#ksToggleSkill')?.addEventListener('click', () => {
        const skill = skillById(id);
        const next = loadState();
        next.mastered = next.mastered.includes(skill.id) ? next.mastered.filter(entry => entry !== skill.id) : next.mastered.concat(skill.id);
        saveState(next);
        renderStudio(root, hash);
      });
    }
  } else if (section === 'fix-verify') {
    root.innerHTML = renderFix(state);
    title = 'Fix and verify · KashSec Academy';
    wireFix(root);
  } else if (section === 'cybercity' && id === 'pentest') {
    root.innerHTML = renderPentest(state);
    title = 'Tester desk · Northbridge';
    wirePentest(root);
  } else if (section === 'cybercity' && id === 'soc') {
    root.innerHTML = renderSoc(state);
    title = 'Analyst desk · Northbridge';
    wireSoc(root);
  } else if (section === 'cybercity' && id === 'cloud') {
    root.innerHTML = renderCloud(state);
    title = 'Cloud desk · Northbridge';
    wireCloud(root);
  } else if (section === 'cybercity' && id === 'agent') {
    root.innerHTML = renderAgent(state);
    title = 'Assistant desk · Northbridge';
    wireAgent(root);
  } else if (section === 'cybercity' && id === 'timeline') {
    root.innerHTML = renderTimeline(state);
    title = 'Incident note · Northbridge';
    wireTimeline(root);
  } else if (section === 'cybercity' && id === 'report') {
    root.innerHTML = renderReport(state);
    title = 'Case note · Northbridge';
    wireReport(root);
  } else if (section === 'cybercity' && !id) {
    root.innerHTML = renderCybercity(state);
    title = 'Northbridge Billing · KashSec Academy';
    wireMode(root, hash);
  } else if (section === 'cybercity') {
    root.innerHTML = shell('Desk not found', 'That Northbridge desk is not in this case.', `<a href="#/cybercity">Northbridge</a>`, '<p><a href="#/cybercity">Back to the desks</a></p>');
  } else if (section === 'passport') {
    const entries = passportEntries(state);
    const sources = portfolioSources(state, entries);
    root.innerHTML = renderPassport(state, entries, sources);
    title = 'Skill record · KashSec Academy';
    wirePassport(root);
    wireCareerPractice(root, state);
    wirePortfolio(root.querySelector('#ksPortfolio'), sources);
  } else if (section === 'coach') {
    root.innerHTML = renderCoach(state, id, parts[2] ? decodeURIComponent(parts[2]) : '');
    title = 'Offline coach · KashSec Academy';
  } else if (section === 'practice' && !id) {
    root.innerHTML = renderPracticeHome();
    title = 'Practice labs · KashSec Academy';
  } else if (section === 'practice' && id === 'external') {
    renderExternalPractice(root);
    title = 'External practice · KashSec Academy';
  } else if (section === 'practice') {
    const fromLesson = id === 'lesson-lab';
    const related = fromLesson && originLesson ? lessonLabId(originLesson.path.id, originLesson.sub.id) : '';
    const lab = labById(fromLesson ? related : id);
    if (!lab && fromLesson) {
      title = 'Free browser labs · KashSec Academy';
      root.innerHTML = shell('Free browser labs', 'Open a lesson to start its suggested activity, or browse the lab collection below.', '<a href="#/practice">Practice</a>', `<p><a href="/lesson/">Choose a lesson</a> · <a href="/practice/">Browse free practice labs</a></p>${paths.length ? lessonPracticeCoverageHtml(paths, esc) : ''}`, false);
    } else if (!lab) root.innerHTML = shell('Lab not found', 'That practice lab is not in this set.', `<a href="#/practice">Practice</a>`, '<p><a href="#/practice">Back to practice</a></p>');
    else {
      root.innerHTML = renderPracticeLab(state, lab, originLesson);
      title = `${lab.title} · KashSec Academy`;
      wirePractice(root, lab, hash, originLesson);
      wireMode(root, hash, originLesson);
    }
  } else if (section === 'shift') {
    root.innerHTML = renderShift(state);
    title = 'Analyst shift · KashSec Academy';
    wireMode(root, hash);
  } else if (section === 'foundations') {
    root.innerHTML = renderFoundations();
    title = 'Foundation bridges · KashSec Academy';
  } else {
    root.innerHTML = shell('Studio', 'Choose a section.', '<span>Studio</span>', '<p><a href="#/certlab">Cert prep</a></p>');
  }
  document.title = title;
  root.querySelectorAll('.ks-jumps a').forEach(link => {
    const href = link.getAttribute('href') || '';
    const current = hash === href || (href.length > 2 && hash.startsWith(`${href}/`));
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function wireCatchUp(root, track, savedPlan) {
  const panel = root.querySelector('#ksCatchUp');
  if (!panel) return;
  const date = panel.querySelector('#ksCatchUpDate');
  const status = panel.querySelector('#ksCatchUpStatus');
  const schedule = panel.querySelector('#ksCatchUpSchedule');
  const save = panel.querySelector('#ksCatchUpSave');
  let preview;
  const clear = () => {
    preview = null;
    save.disabled = true;
    schedule.hidden = true;
    schedule.replaceChildren();
    status.textContent = '';
  };
  panel.addEventListener('input', clear);
  panel.querySelector('#ksCatchUpPreview').addEventListener('click', () => {
    clear();
    try {
      preview = rescheduleStudyPlan(savedPlan, {
        today: todayISO(),
        start: date.value,
        completedDates: [...panel.querySelectorAll('input:checked')].map(input => input.value)
      });
    } catch (error) {
      status.textContent = error.message;
      return;
    }
    const kept = preview.completedDates.length;
    status.textContent = `${kept} finished blocks kept · ${preview.days.length - kept} blocks scheduled. ${preview.overflowsExam ? 'This schedule extends past your exam date.' : 'Review these dates before saving.'}`;
    schedule.innerHTML = renderPlanDays(track, preview);
    schedule.hidden = false;
    save.disabled = false;
  });
  save.addEventListener('click', () => {
    if (!preview) return;
    const next = loadState();
    if (JSON.stringify(next.plans[track.id]) !== JSON.stringify(savedPlan)) {
      clear();
      status.textContent = 'The saved plan changed. Reload CertLab before rescheduling.';
      return;
    }
    const updated = { ...next, plans: { ...next.plans, [track.id]: preview } };
    try {
      storeProgress(updated, lastRead);
    } catch {
      status.textContent = 'Could not save the catch-up plan. Your current plan is still in place.';
      return;
    }
    renderStudio(root, certWorkspaceRoute(track));
    const planStatus = root.querySelector('#ksPlanStatus');
    planStatus.textContent = `Catch-up plan saved. ${planStatus.textContent}`;
    root.querySelector('#ks-plan-title').focus();
  });
}

function wireCert(root, track, savedPlan) {
  wireCatchUp(root, track, savedPlan);
  root.querySelector('#ksCertEdition')?.addEventListener('change', event => {
    const base = trackById(track.baseId || track.id);
    navigateTo(certWorkspaceRoute(certWorkspace(base, event.target.value)));
  });
  root.querySelector('#ksDownloadCalendar')?.addEventListener('click', () => {
    const plan = loadState().plans[track.id] || buildStudyPlan(track, { today: todayISO(), minutesPerDay: 30 });
    downloadText(`kashsec-${track.id.replace(':', '-')}-study.ics`, studyPlanCalendar(track, plan), 'text/calendar;charset=utf-8');
  });

  root.querySelector('#ksPlan')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    let plan;
    try {
      plan = buildStudyPlan(track, {
        today: todayISO(),
        minutesPerDay: data.get('minutes'),
        start: String(data.get('start') || ''),
        examDate: String(data.get('exam') || ''),
        weekdays: data.getAll('weekday').map(Number),
        targetDays: Number(data.get('target')),
        passedAnswers: data.has('skipPassed') ? next.answers[track.id] || {} : undefined
      });
    } catch (error) {
      root.querySelector('#ksPlanStatus').textContent = error.message;
      return;
    }
    next.plans[track.id] = plan;
    saveState(next);
    renderStudio(root, certWorkspaceRoute(track));
  });
  root.querySelectorAll('[data-objective]').forEach(select => {
    select.addEventListener('change', () => {
      const next = loadState();
      next.objectiveStatus[track.id] = { ...(next.objectiveStatus[track.id] || {}), [select.dataset.objective]: select.value };
      saveState(next);
      refreshCertChrome(root, track, next);
    });
  });
  root.querySelector('#ksQuestionFocus')?.addEventListener('change', event => {
    for (const item of root.querySelectorAll('[data-question-domain]')) {
      const hidden = Boolean(event.target.value && item.dataset.questionDomain !== event.target.value);
      item.hidden = hidden;
      item.disabled = hidden;
    }
  });
  root.querySelector('#ksQuiz')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const answers = {};
    for (const question of track.questions) {
      const value = data.get(question.id);
      if (value !== null) answers[question.id] = Number(value);
    }
    const next = loadState();
    next.answers[track.id] = { ...(next.answers[track.id] || {}), ...answers };
    const result = scoreTrack(track, next.answers[track.id]);
    next.objectiveStatus[track.id] = { ...(next.objectiveStatus[track.id] || {}) };
    const reviewIds = new Set(result.missed.map(item => item.objective));
    const statuses = next.objectiveStatus[track.id];
    for (const objective of track.objectives) {
      const current = statuses[objective.id];
      if (reviewIds.has(objective.id)) {
        if (current !== 'demonstrated') statuses[objective.id] = 'review-due';
        continue;
      }
      const questions = track.questions.filter(question => question.objective === objective.id);
      if (questions.length && questions.every(question => next.answers[track.id][question.id] === question.answer) &&
          (!current || current === 'not-started' || current === 'introduced' || current === 'review-due')) {
        statuses[objective.id] = 'practiced';
      }
    }
    saveState(next);
    refreshCertChrome(root, track, next);
  });
}

function wireResearchFilters(root) {
  const buttons = [...root.querySelectorAll('[data-topic]')];
  const form = root.querySelector('#ksResearchFilters');
  const cards = [...root.querySelectorAll('#ksResearchGrid article')];
  const entries = new Map(RESEARCH.map(item => [item.id, item]));
  let topic = 'all';
  const apply = () => {
    const values = new FormData(form);
    const filters = { topic, query: String(values.get('query') ?? ''), kind: values.get('kind'), unread: values.has('unread') };
    let count = 0;
    for (const card of cards) {
      card.hidden = !researchMatches(entries.get(card.dataset.sourceId), filters, card.dataset.read === 'true');
      if (!card.hidden) count++;
    }
    root.querySelector('#ksResearchStatus').textContent = count ? `${count} of ${cards.length} sources shown.` : 'No matching sources. Try clearing a filter.';
  };
  form.addEventListener('input', apply);
  form.addEventListener('submit', event => event.preventDefault());
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    topic = button.dataset.topic;
    apply();
  }));
  apply();
}

function wireAgent(root) {
  root.querySelector('#ksAgent')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    next.cybercity.agent = {
      toolSource: String(data.get('toolSource') || 'call'),
      tenantSource: String(data.get('tenantSource') || 'call'),
      objectSource: String(data.get('objectSource') || 'call'),
      honorApproved: String(data.get('honorApproved') || 'yes')
    };
    next.cybercity.agentRan = true;
    saveState(next);
    renderStudio(root, '#/cybercity/agent');
  });
}

function wireTimeline(root) {
  root.querySelector('#ksTimeline')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    const timeline = {};
    for (const item of TIMELINE_ITEMS) timeline[item.id] = String(data.get(item.id) || '');
    next.cybercity.timeline = timeline;
    next.cybercity.timelineRan = true;
    saveState(next);
    renderStudio(root, '#/cybercity/timeline');
  });
}

function wireCloud(root) {
  root.querySelector('#ksIam')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    next.cybercity.iam = {
      actions: String(data.get('actions') || 'star'),
      tenants: String(data.get('tenants') || 'star'),
      principal: String(data.get('principal') || 'star')
    };
    next.cybercity.iamRan = true;
    saveState(next);
    renderStudio(root, '#/cybercity/cloud');
  });
}

function wireReport(root) {
  root.querySelector('#ksReport')?.addEventListener('submit', event => {
    event.preventDefault();
    downloadText('northbridge-case-note.md', northbridgeReport(loadState()));
    const status = root.querySelector('#ksReportStatus');
    if (status) status.textContent = 'Download started. The note was not uploaded.';
  });
}

function wireStudioBackup(root) {
  const panel = root.querySelector('#ksBackup');
  const fileInput = panel.querySelector('#ksBackupFile');
  const status = panel.querySelector('#ksBackupStatus');
  const preview = panel.querySelector('#ksBackupPreview');
  let incoming = null;
  let expected = null;
  let attempt = 0;
  const clear = () => {
    attempt++;
    incoming = null;
    fileInput.value = '';
    preview.hidden = true;
  };
  panel.querySelector('#ksBackupDownload').addEventListener('click', () => {
    const data = encodeStudioBackup(loadState());
    if (new Blob([data]).size > STUDIO_BACKUP_LIMIT) {
      status.textContent = 'This Studio backup exceeds the file limit. Download any original recovery data separately.';
      return;
    }
    downloadText('kashsec-studio-backup.json', data, 'application/json;charset=utf-8');
    status.textContent = 'Studio backup download started.';
  });
  panel.querySelector('#ksRecoveryDownload')?.addEventListener('click', () => {
    if (recovery !== null) downloadText('kashsec-studio-original.txt', recovery, 'text/plain;charset=utf-8');
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    clear();
    status.textContent = '';
    if (!file) return;
    const reading = attempt;
    try {
      if (file.size > LEARNER_BACKUP_LIMIT) throw Error('Choose a backup under 5 MB.');
      const saved = localStorage.getItem(STUDIO_STORAGE_KEY);
      const data = parseStudioBackup(await file.text());
      if (reading !== attempt || !panel.isConnected) return;
      if (decodeStudioProgress(saved).unsupported) throw Error('A newer Studio save is protected in this browser.');
      expected = saved;
      incoming = data;
      const plans = Object.keys(data.plans).length;
      const practices = Object.keys(data.practice).length;
      panel.querySelector('#ksBackupSummary').textContent =
        `${data.mastered.length} skill marks · ${plans} saved study plans · ${practices} lab attempts · ${data.fix.notes ? 'includes case notes' : 'no case notes'}.`;
      preview.hidden = false;
      preview.querySelector('h3').focus();
    } catch (error) {
      if (reading === attempt && panel.isConnected) {
        status.textContent = error instanceof SyntaxError ? 'This file is not readable JSON.' : error.message + ' Your saved work is unchanged.';
      }
    }
  });
  panel.querySelector('#ksCancelBackup').addEventListener('click', () => {
    clear();
    status.textContent = 'Restore canceled.';
    fileInput.focus();
  });
  panel.querySelector('#ksRestoreBackup').addEventListener('click', () => {
    if (!incoming) return;
    try {
      storeProgress(incoming, expected);
      clear();
      renderStudio(root, '#/passport');
      root.querySelector('#ksBackupStatus').textContent = 'Studio progress restored on this device.';
      root.querySelector('#ksBackupDownload').focus();
    } catch {
      clear();
      status.textContent = storageConflict
        ? 'Studio changed in another tab. Select the backup again to review a fresh restore.'
        : 'This browser could not replace Studio progress. Keep your backup and try again when storage is available.';
      fileInput.focus();
    }
  });
}

function wirePortfolio(panel, sources) {
  const items = [...panel.querySelectorAll('[data-portfolio-id]')].map(item => ({
    id: item.dataset.portfolioId,
    checkbox: item.querySelector('input'),
    copy: item.querySelector('[data-portfolio-copy]'),
    text: item.querySelector('textarea')
  }));
  const artifact = panel.querySelector('#ksPortfolioArtifact');
  const kind = panel.querySelector('#ksPortfolioKind');
  const preview = panel.querySelector('#ksPortfolioPreview');
  const review = panel.querySelector('#ksPortfolioReviewed');
  const status = panel.querySelector('#ksPortfolioStatus');
  const buttons = [...panel.querySelectorAll('[data-portfolio-export]')];
  const nothingSelected = preview.textContent;
  let packet;
  const resetPublishing = wirePublishing(panel.querySelector('#ksPortfolioPublishing'), () => packet);
  const updateButtons = () => {
    for (const button of buttons) button.disabled = review.disabled || !review.checked;
  };
  const updatePreview = () => {
    const selection = new Map();
    for (const item of items) {
      if (item.copy) item.copy.hidden = !item.checkbox.checked;
      if (item.checkbox.checked) selection.set(item.id, item.text?.value);
    }
    packet = portfolioPacket(sources, selection, { kind: kind.value, text: artifact.value });
    review.checked = false;
    review.disabled = !packet.entries.length;
    preview.textContent = review.disabled ? nothingSelected : portfolioText(packet);
    status.textContent = '';
    resetPublishing();
    updateButtons();
  };
  panel.addEventListener('input', event => {
    if (event.target.closest('#ksPortfolioPublishing')) return;
    if (event.target === review) updateButtons();
    else updatePreview();
  });
  const formats = {
    md: [portfolioMarkdown, 'text/markdown;charset=utf-8'],
    html: [portfolioHtml, 'text/html;charset=utf-8'],
    json: [value => JSON.stringify(value, null, 2), 'application/json']
  };
  for (const button of buttons) button.addEventListener('click', () => {
    if (!review.checked || review.disabled) return;
    const extension = button.dataset.portfolioExport;
    if (extension === 'print') {
      printStudioText(portfolioText(packet), status);
      return;
    }
    const [serialize, type] = formats[extension];
    downloadText(`kashsec-portfolio.${extension}`, serialize(packet), type);
    status.textContent = 'Portfolio download started. The selected items stay on this device until you share the file.';
  });
  updatePreview();
}

function wirePassport(root) {
  wireStudioBackup(root);
  root.querySelector('#ksPassportDownload')?.addEventListener('click', () => {
    downloadText('kashsec-skill-record.md', passportMarkdown(loadState()));
    const status = root.querySelector('#ksPassportStatus');
    if (status) status.textContent = 'Markdown download started. This record was not uploaded.';
  });
  root.querySelector('#ksPassportJson')?.addEventListener('click', () => {
    downloadText('kashsec-skill-record.json', passportJson(loadState()), 'application/json');
    const status = root.querySelector('#ksPassportStatus');
    if (status) status.textContent = 'JSON download started. This record was not uploaded.';
  });
}

function wirePractice(root, lab, hash, originLesson) {
  wireEvidenceDigest(root);
  root.querySelector('#ksPractice')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const names = lab.mode === 'choices' ? lab.items.map(item => item.id) : lab.fields.map(field => field.name);
    const input = {};
    for (const name of names) {
      const maximum = lab.fields?.find(field => field.name === name)?.maxLength;
      const value = String(data.get(name) || '');
      input[name] = maximum ? value.slice(0, maximum) : value;
    }
    const next = loadState();
    next.practice[lab.id] = { ran: true, input, rubricVersion: practiceRubricVersion(lab) };
    saveState(next);
    renderStudio(root, hash, originLesson);
    root.querySelector('#ksPracticeResult')?.focus();
  });
  root.querySelector('#ksPracticeReset')?.addEventListener('click', () => {
    const next = loadState();
    // Reset the attempt while preserving separately recorded skill history.
    delete next.practice[lab.id];
    saveState(next);
    renderStudio(root, hash, originLesson);
    root.querySelector('#ksPractice select, #ksPractice textarea')?.focus();
  });
}

function wirePentest(root) {
  root.querySelector('#ksPentest')?.addEventListener('submit', event => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('pentestChoice');
    const next = loadState();
    next.cybercity.pentest = value === null ? null : Number(value);
    saveState(next);
    renderStudio(root, '#/cybercity/pentest');
  });
}

function wireSoc(root) {
  root.querySelector('#ksTriage')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    const triage = {};
    for (const item of SOC_EVENTS) triage[item.id] = String(data.get(item.id) || '');
    next.cybercity.triage = triage;
    next.cybercity.triageRan = true;
    saveState(next);
    renderStudio(root, '#/cybercity/soc');
  });
  root.querySelector('#ksHunt')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    next.cybercity.huntSource = String(data.get('source') || 'any');
    next.cybercity.huntToken = String(data.get('token') || '');
    next.cybercity.huntRan = true;
    saveState(next);
    renderStudio(root, '#/cybercity/soc');
  });
}

function wireFix(root) {
  root.querySelector('#ksFix')?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = loadState();
    next.fix.policy = {
      tenantSource: String(data.get('tenantSource')),
      roleSource: String(data.get('roleSource')),
      ownerCheck: String(data.get('ownerCheck')),
      supportScope: String(data.get('supportScope'))
    };
    next.fix.ran = true;
    saveState(next);
    renderStudio(root, '#/fix-verify');
  });
  root.querySelector('#ksNotes')?.addEventListener('submit', event => {
    event.preventDefault();
    const next = loadState();
    next.fix.notes = String(new FormData(event.currentTarget).get('notes') || '').slice(0, 5000);
    const saved = saveState(next);
    const status = root.querySelector('#ksNoteStatus');
    if (status) status.textContent = saved ? 'Note saved in this browser.' : 'Could not save this note. Download a Studio backup from your Skill record before leaving.';
  });
}

export { SECURE_INVOICE_POLICY };
