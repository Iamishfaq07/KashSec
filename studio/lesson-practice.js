// Picks the hands-on practice shown at the end of every lesson: the most
// relevant KashSec browser labs and tools, and free external labs for the
// lesson's path. Shared by the app (dynamic import) and generate-prerender.js
// so the static lesson pages list the same activities.
import { EXTERNAL_PRACTICE_TOPICS, EXTERNAL_PRACTICE_PATH } from './external-practice.js';
import { LESSON_LAB_PATHS, REVIEWED_LESSON_PRACTICE, lessonPracticeLink } from './lesson-labs.js';
import { labById, practiceRubricVersion } from './practice.js';

// Paths without labs or tools of their own borrow the closest ones, so no
// lesson ends without something to try.
export const RELATED_PRACTICE = {
  '00-fresher-basics': ['fakelogin', 'linkcheck', 'twofactor', 'passwordcrack', 'phishing', 'passpolicy', 'password'],
  '01-introduction': ['phishing', 'passwordcrack', 'cvss', 'password'],
  '02-networking': ['pcap', 'dnsrecon', 'firewall'],
  '03-linux': ['linuxprivesc', 'loganalysis'],
  '04-python': ['logparser', 'hash', 'encoder'],
  '05-web-basics': ['httpbuilder', 'headers', 'webapp', 'cors'],
  '06-crypto-fundamentals': ['passwordcrack', 'jwt', 'cipher'],
  '07-windows-security': ['winprivesc', 'loganalysis', 'passpolicy', 'logparser'],
  '08-cloud-basics': ['iammisconfig', 'clouddockersecrets', 'dockerescape'],
  '09-digital-privacy': ['twofactor', 'linkcheck', 'phishing', 'osint', 'password', 'passwordcrack'],
  '10-fundamentals': ['loganalysis', 'irtabletop', 'riskregister'],
  '12-network-security': ['dnsrecon', 'subnet', 'logparser'],
  '13-mobile-security': ['idor', 'jwt', 'pcap', 'headers'],
  '14-ethical-hacking': ['sqli', 'linuxprivesc', 'pcap'],
  '15-bug-bounty': ['idor', 'ssrf', 'openredirect', 'vulnreport'],
  '17-malware-re': ['hashid', 'logparser'],
  '19-ctf-challenges': ['sqli', 'jwt', 'prompt-injection', 'hash', 'encoder'],
  '20-career-prep': ['vulnreport', 'osint'],
  '21-api-security': ['jwt', 'httpbuilder', 'idor'],
  '22-devsecops-appsec': ['pkgcheck', 'cmdinjection', 'deserialization'],
  '23-grc-compliance': ['cvss', 'irtabletop'],
  '24-zero-trust': ['iammisconfig', 'agentpermissions', 'jwt', 'firewall'],
  '25-ot-ics-security': ['pcap', 'firewall', 'irtabletop', 'riskregister'],
  '26-ai-for-everyone': ['prompt-injection', 'hiddentext']
};

const STOP = new Set(('a an and the of to in on for with your you is are be by or as at from how what why when ' +
  'into it its this that these those use using basics basic intro introduction lesson lab labs simple first ' +
  'part step guide your vs').split(' '));
const words = text => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ')
  .filter(word => word.length > 2 && !STOP.has(word))
  .map(word => word.replace(/(ing|ies|es|s)$/, ''));

const pathNumber = item => Number((String(item.related || '').match(/Path (\d+)/) || [])[1]);

/* Up to `limit` labs and tools for one lesson. Items whose words overlap the
   lesson's id and title come first; then the path's own labs, then tools,
   then the borrowed related ones. Every lesson gets at least one. */
export function pickLessonPractice({ path, sub, labs, tools, limit = 3 }) {
  const pathNum = Number(path.n);
  const lessonWords = new Set(words(`${sub.id} ${sub.title}`));
  const related = RELATED_PRACTICE[path.id] || [];
  const pool = [
    ...labs.map((item, order) => ({ item, kind: 'lab', order })),
    ...tools.map((item, order) => ({ item, kind: 'tool', order }))
  ].map(entry => {
    const own = pathNumber(entry.item) === pathNum;
    const borrowed = related.indexOf(entry.item.id);
    const itemWords = words(`${entry.item.id} ${entry.item.title} ${entry.item.desc}`);
    const score = itemWords.reduce((sum, word) => sum + (lessonWords.has(word) ? 1 : 0), 0);
    // A small bonus keeps the path's own labs ahead of borrowed ones on a tie.
    return { ...entry, own, borrowed, score: score + (own ? 0.5 : 0) };
  }).filter(entry => entry.own || entry.borrowed >= 0);
  pool.sort((a, b) => (b.score - a.score)
    || (Number(b.own) - Number(a.own))
    || (a.kind === b.kind ? 0 : a.kind === 'lab' ? -1 : 1)
    || ((a.borrowed < 0 ? 99 : a.borrowed) - (b.borrowed < 0 ? 99 : b.borrowed))
    || (a.order - b.order));
  return pool.slice(0, limit).map(({ item, kind }) => ({
    kind, id: item.id, ico: item.ico, title: item.title, desc: item.desc,
    href: kind === 'lab' ? `/labs/${item.id}.html` : `/tools/${item.id}.html`
  }));
}

/* Free external labs for the lesson's path, browser-ready ones first. */
export function externalLabsForPath(pathN, limit = 3) {
  const n = Number(pathN);
  const topic = EXTERNAL_PRACTICE_TOPICS.find(entry => entry.paths.includes(n));
  if (!topic) return null;
  const resources = [...topic.resources]
    .sort((a, b) => Number(!!b.browserReady) - Number(!!a.browserReady))
    .slice(0, limit);
  return { id: topic.id, label: topic.label, resources, more: `${EXTERNAL_PRACTICE_PATH}?topic=${topic.id}` };
}

const relevanceLabels = { exact: 'Lesson practice', skill: 'Related skill practice', path: 'Related path practice' };

export function quickLabForLesson(pathId, subId) {
  const link = lessonPracticeLink(pathId, subId);
  const lab = link && labById(link.primaryActivityId);
  if (!lab) return null;
  return {
    ...link, id: lab.id, title: lab.title, summary: lab.summary, skillId: lab.skillId,
    label: relevanceLabels[link.relevance], estimatedMinutes: lab.minutes,
    gradeMode: lab.mode, rubricVersion: practiceRubricVersion(lab),
    inline: lab.mode === 'choices' && !lab.evidence?.length ? lab : null
  };
}

export function validateLessonPractice(paths, skillIds) {
  const pathIds = new Set(paths.map(path => path.id));
  const lessonIds = new Set(paths.flatMap(path => path.subs.map(lesson => `${path.id}/${lesson.id}`)));
  const errors = [];
  for (const id of pathIds) {
    if (!Object.hasOwn(LESSON_LAB_PATHS, id)) errors.push(`Missing path practice: ${id}`);
  }
  for (const [id, activity] of Object.entries(LESSON_LAB_PATHS)) {
    if (!pathIds.has(id) || !labById(activity)) errors.push(`Invalid path practice: ${id} → ${activity}`);
  }
  for (const [key, link] of REVIEWED_LESSON_PRACTICE) {
    const lab = labById(link.primaryActivityId);
    if (!lessonIds.has(key) || !lab || !skillIds.has(lab.skillId) ||
        !['exact', 'skill'].includes(link.relevance) || !link.outcome.trim() ||
        !/^\d{4}-\d{2}-\d{2}$/.test(link.reviewedOn) ||
        !link.prerequisiteIds.every(id => id !== key && lessonIds.has(id)) ||
        !link.secondaryIds.every(id => id !== link.primaryActivityId && labById(id))) {
      errors.push(`Invalid reviewed lesson practice: ${key} → ${link.primaryActivityId}`);
    }
  }
  return errors;
}

export function lessonPracticeCoverageHtml(paths, escape) {
  const levels = ['exact', 'skill', 'path', 'unavailable'];
  const totals = { exact: 0, skill: 0, path: 0, unavailable: 0 };
  const rows = paths.map(path => {
    const counts = { exact: 0, skill: 0, path: 0, unavailable: 0 };
    for (const lesson of path.subs) {
      const level = quickLabForLesson(path.id, lesson.id)?.relevance || 'unavailable';
      counts[level]++;
      totals[level]++;
    }
    return `<tr><th scope="row"><a href="/lesson/${escape(path.id)}/">${escape(path.title)}</a></th>${levels.map(level => `<td>${counts[level]}</td>`).join('')}</tr>`;
  });
  return `<details class="ks-card" id="practice-coverage">
    <summary>Lesson practice coverage by path</summary>
    <p>A lesson match exercises a topic from that lesson. A related skill exercise practises one relevant skill. Path practice covers a broader topic from the same path. Lessons can share an exercise.</p>
    <div class="ks-table-wrap" tabindex="0" role="region" aria-label="Lesson practice coverage">
      <table class="ks-compare">
        <caption>Lesson matches and suggestions</caption>
        <thead><tr><th scope="col">Learning path</th><th scope="col">Lesson</th><th scope="col">Skill</th><th scope="col">Path</th><th scope="col">Unavailable</th></tr></thead>
        <tbody>${rows.join('')}</tbody>
        <tfoot><tr><th scope="row">All paths</th>${levels.map(level => `<td>${totals[level]}</td>`).join('')}</tr></tfoot>
      </table>
    </div>
  </details>`;
}
