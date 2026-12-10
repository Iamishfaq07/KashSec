// Picks the hands-on practice shown at the end of every lesson: the most
// relevant KashSec browser labs and tools, and free external labs for the
// lesson's path. Shared by the app (dynamic import) and generate-prerender.js
// so the static lesson pages list the same activities.
import { EXTERNAL_PRACTICE_TOPICS, EXTERNAL_PRACTICE_PATH } from './external-practice.js';
import { lessonLabId } from './lesson-labs.js';
import { labById } from './practice.js';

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

/* The quick lab every lesson already maps to (see lesson-labs.js). Labs
   answered by choosing options can run inline in the lesson; the rest open
   in the Studio. */
export function quickLabForLesson(pathId, subId) {
  const lab = labById(lessonLabId(pathId, subId));
  if (!lab) return null;
  return { id: lab.id, title: lab.title, summary: lab.summary, inline: lab.mode === 'choices' ? lab : null };
}
