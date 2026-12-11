#!/usr/bin/env node
/*
 * Prerenders static HTML for every lesson, path, tool and lab so search
 * engines can index them and readers can use the same canonical URL.
 *
 * Each generated file at lesson/<pathId>/<subId>.html contains:
 *   - a lesson-specific <title>, <meta description>, canonical link, and
 *     og:/twitter: tags, all filled in from the lesson content
 *   - the lesson's markdown, pre-rendered to HTML with `marked` so bots
 *     see the actual content, not an empty shell
 *   - schema.org JSON-LD (LearningResource + BreadcrumbList)
 *   - the shared app shell and scripts, which hydrate the same URL for
 *     interactive reading without redirecting the visitor
 *
 * Canonical URLs match the public Cloudflare paths and have no .html suffix
 * or legacy hash. The app router
 * reads the pathname directly, while old hash links are upgraded to that
 * same URL for compatibility.
 *
 * Also regenerates sitemap.xml with <lastmod> taken from git history.
 *
 * Run after any lesson content change:
 *   node generate-prerender.js
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { TOOL_CONTENT, LAB_CONTENT } from './prerender-content.js';
import { EXPERT_LABS } from './expert-labs.js';
import { externalPracticeHref } from './studio/external-practice.js';
import { pickLessonPractice, externalLabsForPath, quickLabForLesson, validateLessonPractice } from './studio/lesson-practice.js';
import { SKILLS } from './studio/model.js';
import sanitizeHtml from 'sanitize-html';
import { publishStudio } from './generate-studio.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://kashsec.com';
const indexShell = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const shellHeader = indexShell.match(/<header\b[\s\S]*?<\/header>/)?.[0];
const shellFooter = indexShell.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
const shellScripts = indexShell.match(/<script src="quizzes\.js"[\s\S]*?(?=<\/body>)/)?.[0];
if (!shellHeader || !shellFooter || !shellScripts) throw new Error('index.html app shell could not be read');

const CONTENT_SANITIZER = {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'h1', 'h2', 'figure', 'figcaption', 'img', 'div', 'span', 'section', 'article', 'details', 'summary'],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    '*': ['class', 'id', 'role', 'aria-label', 'data-expert-static'],
    a: ['href', 'title', 'target', 'rel', 'name'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    code: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
};

const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

/* AdSense site-verification tag, read from ads.js so the publisher ID has one
   home rather than being copied into 592 files by hand. Emitted on every
   prerendered page because these are real URLs Google can land on — verifying
   ownership from the homepage alone leaves the rest of the site unaccounted
   for. Empty clientId (ads disabled) emits nothing at all. */
const adsClientId =
  (fs.readFileSync(path.join(ROOT, 'ads.js'), 'utf8').match(/clientId:\s*'([^']*)'/) || [])[1] || '';
const adsenseMeta = adsClientId
  ? `\n<meta name="google-adsense-account" content="${adsClientId}">` : '';

function extractArray(name) {
  const match = appJs.match(new RegExp('const ' + name + ' = \\[[\\s\\S]*?\\n\\];'));
  if (!match) throw new Error('Could not find ' + name + ' array in app.js');
  return new Function(match[0] + '; return ' + name + ';')();
}
const PATHS = extractArray('PATHS');
const practiceErrors = validateLessonPractice(PATHS, new Set(SKILLS.map(skill => skill.id)));
if (practiceErrors.length) throw new Error(practiceErrors.join('\n'));
const LESSON_PRACTICE = extractArray('LESSON_PRACTICE');
const CODE_LANG_LABEL = new Function('return ' + appJs.match(/const CODE_LANG_LABEL = (\{[\s\S]*?\});/)[1])();
const decodeEntities = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
/* Mirrors buildLessonToc and enhanceCodeBlocks in app.js. Heading ids use
   the same rule, so links into a section work before and after the app runs. */
/* Visible text of a trusted, already-rendered heading: drops everything
   between < and >, then decodes entities and removes any remaining angle
   brackets. Output is escaped wherever it is used. */
function headingText(html) {
  let out = '', inTag = false;
  for (const ch of html) {
    if (ch === '<') inTag = true;
    else if (ch === '>') inTag = false;
    else if (!inTag) out += ch;
  }
  return decodeEntities(out).split('<').join('').split('>').join('').trim();
}
function enhanceStaticLesson(html) {
  const seen = {};
  const heads = [];
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, inner) => {
    const text = headingText(inner);
    let id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (seen[id]) id += '-' + (++seen[id]); else seen[id] = 1;
    heads.push({ id, text });
    return `<h2 id="${escapeAttr(id)}">${inner}</h2>`;
  });
  const skip = new Set(['key terms', 'recap', 'key takeaway']);
  const tocable = heads.filter(h => !skip.has(h.text.toLowerCase()));
  if (tocable.length >= 3) {
    const toc = `<nav class="toc" aria-label="On this page"><details><summary class="toc-title">On this page<span aria-hidden="true">⌄</span></summary><ul>${tocable.map(h => `<li><a href="#${escapeAttr(h.id)}">${escapeAttr(h.text)}</a></li>`).join('')}</ul></details></nav>`
      // Open on wide screens before first paint, as the app does.
      + '<script>if(matchMedia("(min-width:901px)").matches)document.currentScript.previousElementSibling.firstElementChild.open=true</script>';
    html = html.replace(/(<h1[^>]*>[\s\S]*?<\/h1>)/, `$1${toc}`);
  }
  html = html.replace(/<pre><code( class="[^"]*")?>([\s\S]*?)<\/code><\/pre>/g, (m, cls = '', body) => {
    const lang = (cls.match(/language-([\w+-]+)/) || [])[1];
    const first = decodeEntities(body).trimStart().split('\n')[0];
    const label = lang ? (CODE_LANG_LABEL[lang.toLowerCase()] || lang.toLowerCase())
      : (/^(\$ |# |[\w.-]+@[\w.-]+[:~]|PS [A-Z]:\\|C:\\>)/.test(first) ? 'terminal' : 'code');
    return `<div class="code-win"><div class="code-bar"><span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="code-lang">${escapeAttr(label)}</span><button class="code-copy" type="button" tabindex="-1" aria-hidden="true">Copy</button></div>${m}</div>`;
  });
  return html;
}
/* The app's lesson layout, rendered statically: sidebar with this path's
   lessons, the header (breadcrumb, sub-lesson, date), an invisible copy of
   the action buttons that holds their space, and the progress track. The
   app replaces all of it with live controls in exactly the same places. */
const ACTION_PLACEHOLDER = '<div class="reader-actions" data-static-placeholder aria-hidden="true">'
  + '<button class="icon-btn" type="button" tabindex="-1" disabled><svg viewBox="0 0 24 24"></svg></button>'
  + '<button class="complete-btn" type="button" tabindex="-1" disabled><svg viewBox="0 0 24 24"></svg><span>Mark complete</span></button>'
  + '<button class="icon-btn" type="button" tabindex="-1" disabled><svg viewBox="0 0 24 24"></svg></button>'.repeat(3)
  + '<button class="btn-ghost sm mobile-only" type="button" tabindex="-1" disabled><svg viewBox="0 0 24 24" width="15" height="15"></svg> Lessons</button>'
  + '</div>';
function staticLessonReader(p, s, lastmod, minutes) {
  const idx = p.subs.findIndex(x => x.id === s.id);
  const updated = /^\d{4}-\d{2}-\d{2}$/.test(lastmod || '')
    ? `<time datetime="${lastmod}">Updated ${new Date(lastmod + 'T00:00:00Z').toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'})}</time>` : '';
  const practice = LESSON_PRACTICE.some(item => item.lessons.includes(`${p.id}/${s.id}`));
  return article => `  <div class="reader-wrap static-lesson">
    <aside class="sidebar" aria-label="Lessons in this path">
      <div class="sb-head"><span>Path ${p.n}: ${escapeAttr(p.title)}</span></div>
      <ol class="static-sb-list">${p.subs.map(x => `<li><a href="/lesson/${p.id}/${x.id}.html"${x.id === s.id ? ' aria-current="page"' : ''}>${p.n}.${x.n} ${escapeAttr(x.title)}</a></li>`).join('')}</ol>
      <p class="static-sb-all"><a href="/lesson/">All paths</a></p>
    </aside>
    <div class="reader">
      <div class="reader-nav-top">
        <div class="reader-crumb"><a href="/lesson/${p.id}/"><span class="crumb-ico"><svg class="kico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M6.5 17A2.5 2.5 0 0 0 4 19.5 2.5 2.5 0 0 0 6.5 22H20v-5"/></svg></span>Path ${Number(p.n)}: ${escapeAttr(p.title)}</a>${updated}<span class="read-time">About ${minutes} min read</span></div>
        ${ACTION_PLACEHOLDER}
      </div>
      <div class="lesson-track" aria-hidden="true">
        <div class="lt-label"><span>Lesson ${idx + 1} of ${p.subs.length}</span><span class="lt-done">0 done</span></div>
        <div class="lt-bar">${p.subs.map((x, i) => `<span class="lt-seg${i === idx ? ' is-current' : ''}"></span>`).join('')}</div>
      </div>
      ${practice ? '<p class="lp-shortcut" aria-hidden="true"><button class="btn-ghost sm" type="button" tabindex="-1">Try this idea in an activity ↓</button></p>' : ''}
      <div class="md" id="content"><article>${enhanceStaticLesson(article)}</article></div>
      ${staticLessonLabs(p, s)}
    </div>
  </div>`;
}
const PATH_GUIDES = extractArray('PATH_GUIDES');
const CERTS = extractArray('CERTS');
// Tools and labs also get crawlable pages with interactive app shells.
const TOOLS = extractArray('TOOLS');
const LABS  = extractArray('LABS');
// Keep useful FAQ content crawlable. Google discontinued FAQ rich results
// in May 2026; semantic FAQPage markup is not a promise of a search feature.
const FAQS  = extractArray('FAQS');

// Use the router's pure mapping so static links and interactive URLs agree.
const canonicalMapping = appJs.match(/function canonicalPathForHash\(hash\)\{[\s\S]*?\n\}/)?.[0];
if(!canonicalMapping) throw new Error('Canonical route mapping unavailable');
const staticPathForHash = new Function(canonicalMapping+';return canonicalPathForHash;')();
const crawlableLinks = html => html.replace(/href="(#[/]\S*?)"/g, (attribute, hash) => {
  const target = staticPathForHash(hash);
  return target ? `href="${target}"` : attribute;
});


/* Practice tasks, for the crawlable practice page. Read from the generated
   tasks.js (questions only — answers there are hashes, and explanations are
   encrypted, so nothing sensitive can reach a static page by accident). */
let TASKS_META = { total: 0, tasks: [] };
try {
  const tasksJs = fs.readFileSync(path.join(ROOT, 'tasks.js'), 'utf8');
  const T = new Function(tasksJs + '; return TASKS;')();
  TASKS_META = { total: T.length, tasks: T.map(t => ({ path: t.path, q: t.q })) };
} catch {
  console.warn('tasks.js not found — practice page will be generated empty. Run generate-tasks.js first.');
}

// `marked` is a devDependency (npm install marked) — only needed at build
// time to prerender lesson HTML. The browser uses its own vendored copy
// (vendor/marked.min.js); this is a separate build-time instance.
let marked;
try {
  marked = (await import('marked')).marked;
} catch {}
if (!marked) {
  console.warn('marked not installed (run `npm install`) — falling back to a minimal renderer.');
  marked = { parse: (md) => md.split('\n\n').map(p => p.startsWith('#') ? `<h2>${p.replace(/^#+\s*/,'')}</h2>` : `<p>${p.replace(/\n/g,' ')}</p>`).join('\n') };
}

/* The same "Labs for this lesson" section the app builds, as plain links,
   so the labs are part of every lesson page without JavaScript. */
function staticLessonLabs(p, s){
  const key = `${p.id}/${s.id}`;
  const quick = quickLabForLesson(p.id, s.id);
  const picks = pickLessonPractice({ path: p, sub: s, labs: LABS, tools: TOOLS });
  const ext = externalLabsForPath(p.n);
  return `<section class="lesson-labs" id="lessonLabs" aria-labelledby="lessonLabsHeading"><div class="ll-head"><span class="sec-eyebrow">Hands-on</span><h2 id="lessonLabsHeading">Labs for this lesson</h2><p>Try a short exercise, explore KashSec tools, or open a free resource. Some external resources require setup.</p></div><div id="lessonLabsBody">`
    + (quick ? `<article class="ll-quick"><span class="ll-tag">${escapeAttr(quick.label)} · about ${quick.estimatedMinutes} min</span><h3>${escapeAttr(quick.title)}</h3><p class="ll-summary">${escapeAttr(quick.summary)}</p><p class="ll-summary">${escapeAttr(quick.rationale)}</p><div class="lesson-lab-links ll-actions"><a class="btn-amber sm" href="/practice/lesson-lab/?from=${encodeURIComponent(key)}">Start free lab</a></div></article>` : '')
    + (picks.length ? `<h3 class="ll-sub">Try it in a KashSec lab</h3><div class="ll-grid">${picks.map(item => `<a class="ll-card" href="/${item.kind === 'lab' ? 'labs' : 'tools'}/${item.id}.html"><span class="ll-kind">${item.kind === 'lab' ? 'Browser lab' : 'Browser tool'}</span><strong>${escapeAttr(item.title)}</strong><span class="ll-desc">${escapeAttr(item.desc)}</span></a>`).join('')}</div>` : '')
    + (ext ? `<h3 class="ll-sub">Free external labs</h3><ul class="ll-ext">${ext.resources.map(r => `<li><div><strong>${escapeAttr(r.title)}</strong><span class="ll-meta">${r.browserReady ? '<span class="ll-free">Free · no sign-in</span>' : ''}<span>${escapeAttr(r.format)}</span></span><p>${escapeAttr(r.task)}</p></div><a class="ll-open btn-ghost sm" href="${escapeAttr(r.url)}" target="_blank" rel="noopener noreferrer">Open<span class="sr-only"> ${escapeAttr(r.title)} (opens in a new tab)</span> <span aria-hidden="true">↗</span></a></li>`).join('')}</ul>` : '')
    + `<p class="ll-more"><a href="/practice/external/?path=${p.n}&amp;access=browser">More free external labs →</a></p></div></section>`;
}
function escapeAttr(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

/* ---- last-modified dates, straight from git ----
   A sitemap without <lastmod> gives crawlers no reason to revisit, so
   edits to existing lessons can sit unnoticed for weeks. One `git log`
   pass builds the whole map; git lists newest-first, so the first date we
   see for a file is its most recent change. Falls back to build date when
   there's no git history (fresh checkout, tarball, some CI setups). */
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const gitDates = new Map();
const dirtyPaths = new Set();
try {
  const log = execFileSync('git',
    ['log', '--pretty=format:@%ct', '--name-only', '--diff-filter=AMR'],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  let current = null;
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) { current = new Date(Number(line.slice(1))*1000).toISOString().slice(0,10); continue; }
    if (line && current && !gitDates.has(line)) gitDates.set(line, current);
  }
  // A build before committing changed source files should stamp the same
  // date the next CI build sees after that commit. Otherwise CI always finds
  // hundreds of changed dateModified/lastmod fields after each content edit.
  for (const args of [['diff', '--name-only'], ['ls-files', '--others', '--exclude-standard']]) {
    const changed = execFileSync('git', args, {cwd:ROOT, encoding:'utf8'});
    changed.split('\n').filter(Boolean).forEach(file => dirtyPaths.add(file.trim()));
  }
} catch {
  console.warn('git history unavailable — using build date for lastmod.');
}
const lastmodFor = (...files) => {
  // Use UTC for both builds and commits. A GitHub author east of UTC can
  // otherwise shift dates by a day and make a clean rebuild change files.
  const dates = files.map(f => {
    const committed = gitDates.get(f);
    return dirtyPaths.has(f) && (!committed || BUILD_DATE > committed) ? BUILD_DATE : committed;
  }).filter(Boolean);
  return dates.length ? dates.sort().pop() : BUILD_DATE;
};
// The tool/lab/FAQ stubs are generated from data living in app.js, so
// app.js's own last commit is the honest "last modified" for them.
const APP_LASTMOD = lastmodFor('app.js');

// Cut text to at most `max` characters on a word boundary, adding an
// ellipsis when anything was dropped. Search engines show roughly the first
// 155-160 characters of a meta description; a hard slice used to end
// snippets mid-word ("...gives you the mental ").
function clampText(text, max){
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.—-]+$/, '') + '…';
}
const metaDesc = desc => clampText(desc, 158);

// Lesson description: the first prose paragraph, with Markdown links,
// inline HTML and emphasis markers reduced to plain text.
/* Search results cut titles at roughly 600px — about 60–65 characters. Past
   that the tail, usually the brand, is replaced with an ellipsis, so a long
   title loses the part that tells people whose page it is. Callers pass
   the forms they want in order of preference; the first that fits wins,
   and the last (shortest) is used when none do. */
const TITLE_MAX = 65;
function fitTitle(...forms){
  return forms.find(t => t.length <= TITLE_MAX) || forms[forms.length - 1];
}

function firstPara(md){
  const noFront = md.replace(/^---[\s\S]*?---\n/,'');
  const paras = noFront.split(/\n\n+/).map(p=>p.trim()).filter(Boolean);
  /* CTF challenges open with "**Category:** Web · **Difficulty:** Medium".
     As a description that line was identical across a dozen pages and said
     nothing about the challenge, so it becomes a short lead-in to the
     scenario paragraph that follows it instead. */
  let lead = '';
  for(const p of paras){
    const meta = p.match(/^\*\*Category:\*\*\s*([^·\n]+?)\s*·\s*\*\*Difficulty:\*\*\s*(\w+)\s*$/);
    if(meta && !lead){ lead = `${meta[2]} ${meta[1].trim()} CTF challenge: `; continue; }
    if(p.startsWith('#') || p.startsWith(':::') || p.startsWith('~~~') || p.startsWith('```') || p.startsWith('???') || p.startsWith('<') || p.startsWith('|') || p.startsWith('!')) continue;
    let plain = p
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    // Repeat until stable so nested fragments like "<scr<x>ipt>" cannot survive.
    let previous;
    do { previous = plain; plain = plain.replace(/<[^>]+>/g, ''); } while (plain !== previous);
    plain = plain.replace(/[*_`]/g, '');
    if (plain.trim()) return clampText(lead + plain, 300);
  }
  return '';
}

// ISO 8601 duration from word count. 200wpm is the usual reading-speed
// figure for technical prose; rounded to 5 minutes so it reads as the
// estimate it is rather than false precision.
function readingTime(text){
  const words = (text.match(/\S+/g) || []).length;
  return 'PT' + Math.max(5, Math.round(words / 200 / 5) * 5) + 'M';
}

/* ---- breadcrumbs ----
   One array drives both the visible trail and the BreadcrumbList JSON-LD,
   so the two can't drift. The previous version hand-wrote the HTML and
   pointed every crumb at "/", which told Google nothing about hierarchy
   and gave readers two identical links. */
const crumbHtml = crumbs => crumbs
  .map((c, i) => i === crumbs.length - 1
    ? escapeAttr(c.name)
    : `<a href="${escapeAttr(c.url)}">${escapeAttr(c.name)}</a>`)
  .join(' · ');

const breadcrumbLd = crumbs => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({
    '@type': 'ListItem', position: i + 1, name: c.name, item: c.url,
  })),
});

// The person behind the course. Named as the lessons' author and the
// organisation's founder so the structured data says who wrote this —
// the authorship signal search engines look for on educational content.
const AUTHOR = {
  '@type': 'Person',
  name: 'Ishfaq',
  url: 'https://www.linkedin.com/in/iamishfaq07/',
  sameAs: ['https://www.linkedin.com/in/iamishfaq07/'],
};
const ORG = {
  '@type': 'EducationalOrganization',
  name: 'KashSec Academy',
  url: SITE + '/',
  logo: SITE + '/icons/icon-512.png',
  description: 'Free cybersecurity education for complete beginners.',
  founder: AUTHOR,
};

// Per-path social card from generate-og-image.js, when one has been built;
// otherwise the site-wide card. Checked on disk so a fresh clone that never
// ran build:og still emits valid tags.
const sectionOgImage = dir => fs.existsSync(path.join(ROOT, 'og', dir + '.jpg')) ? `${SITE}/og/${dir}.jpg` : null;
const pathOgImage = id => fs.existsSync(path.join(ROOT, 'og', id + '.jpg')) ? `${SITE}/og/${id}.jpg` : null;

const staticArticle = html => crawlableLinks(sanitizeHtml(html,CONTENT_SANITIZER))
  .replace(/<table\b[^>]*>[\s\S]*?<\/table>/g, table=>`<div class="table-scroll" role="region" tabindex="0" aria-label="Scrollable table">${table}</div>`);

const template = ({title, desc, canonical, spaPath, contentHtml, crumbs, jsonLd = [], ogType = 'article', ogImage = null, ogAlt = null, readerHtml = null, preload = []}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<base href="/">
<title>${escapeAttr(title)}</title>
<meta name="description" content="${escapeAttr(metaDesc(desc))}">
<link rel="canonical" href="${escapeAttr(canonical)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icons/icon-192.png" type="image/png" sizes="192x192">
<meta property="og:title" content="${escapeAttr(title)}">
<meta property="og:description" content="${escapeAttr(metaDesc(desc))}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${escapeAttr(canonical)}">
<meta property="og:site_name" content="KashSec Academy">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="${escapeAttr(ogImage || SITE + '/og-image.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeAttr(ogAlt || 'KashSec Academy — free cybersecurity course from absolute zero')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeAttr(title)}">
<meta name="twitter:description" content="${escapeAttr(metaDesc(desc))}">
<meta name="twitter:image" content="${escapeAttr(ogImage || SITE + '/og-image.png')}">
<meta name="twitter:image:alt" content="${escapeAttr(ogAlt || 'KashSec Academy — free cybersecurity course from absolute zero')}">
<meta name="theme-color" content="#0A0E13" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#F6F7FA" media="(prefers-color-scheme: light)">${adsenseMeta}
<link rel="manifest" href="/manifest.json">
<link rel="alternate" type="application/rss+xml" title="KashSec Academy — What's new" href="/feed.xml">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<!-- Webfonts load without blocking first paint. display=optional: a font that is not ready almost at once is skipped for that page view rather than swapped in mid-read, which moved text (CLS). Cached fonts are used on later pages. -->
<link rel="preload" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=optional" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=optional"></noscript>
<link rel="stylesheet" href="/styles.css">
${preload.map(([href, as]) => `<link rel="preload" href="${escapeAttr(href)}" as="${as}"${as === 'fetch' ? ' crossorigin' : ''}>\n`).join('')}<script src="/ads.js" defer></script>
${[breadcrumbLd(crumbs), ...jsonLd]
  .map(o => `<script type="application/ld+json">\n${JSON.stringify(o).replace(/</g, '\\u003c')}\n</script>`).join('\n')}
</head>
<body>
<a class="skip" href="${escapeAttr(new URL(canonical).pathname)}#app">Skip to content</a>
${crawlableLinks(shellHeader)}
<main id="app" tabindex="-1">
${readerHtml ? readerHtml(staticArticle(contentHtml)) : `  <div class="reader-wrap static-reader"><div class="reader-main">
    <nav class="reader-crumb" aria-label="Breadcrumb">${crumbHtml(crumbs)}</nav>
    <div class="md" id="content"><article>${staticArticle(contentHtml)}</article></div>
  </div></div>`}
</main>
${crawlableLinks(shellFooter)}
${shellScripts}
</body>
</html>
`;

/* The homepage must contain useful text and real links before scripts run.
   This is a reader fallback, not hidden crawler-only content. */
{
  const total = PATHS.reduce((n,p)=>n+p.subs.length,0);
  const desc = `Free cybersecurity course: ${PATHS.length} paths, ${total} lessons, browser labs and expert AI security practice. Start from basics and build evidence of your skills.`;
  const picks = ['00-fresher-basics','22-devsecops-appsec','18-ai-security'];
  const selected = picks.map(id=>PATHS.find(p=>p.id===id)).filter(Boolean);
  if(selected.length!==3) throw new Error('Homepage entry path missing');
  const home = `<section class="sec" data-home-static><p class="sec-eyebrow">Free cybersecurity learning</p><h1 class="sec-title">Learn cybersecurity. Build skills you can explain.</h1><p class="sec-sub">Start with computer and network basics, then practise AppSec, cloud, defensive security and AI security. All ${total} lessons across ${PATHS.length} paths are free to read. No account is needed for local study.</p><p><a class="btn-amber" href="/lesson/">Explore the course →</a> <a class="btn-ghost" href="/labs/">Try a browser lab</a> <a class="btn-ghost" href="/start/">Start from zero</a></p><p class="home-ai-static"><strong>New: Learn AI from zero.</strong> <a href="/lesson/26-ai-for-everyone/">AI for Everyone: Claude, ChatGPT &amp; Agents</a> teaches students who have never used AI how it works, how to check its answers and how to use it safely, with hands-on labs.</p><h2>Choose a starting point</h2><ul>${selected.map(p=>`<li><a href="/lesson/${p.id}/">${escapeAttr(p.title)}</a> — ${escapeAttr(p.desc)}</li>`).join('')}</ul><h2>Turn reading into practical evidence</h2><p>Use ${LABS.length} browser simulations for guided practice. Then try ${EXPERT_LABS.length} evidence-led expert cases: inspect fictional records, repair a local Python implementation, run tests, and keep a reproducible report. These exercises are training, not professional certification.</p><p><a href="/expert-labs/">Browse expert labs</a> · <a href="/expert-labs/agent-tool-boundary.html">AI tool authorization lab</a> · <a href="/expert-labs/rag-document-scope.html">RAG isolation lab</a></p><p><a href="/certlab/">Certification prep</a> · <a href="/research/">Research vault</a> · <a href="/skills/">Skills graph</a> · <a href="/fix-verify/">Fix and verify an invoice API</a> · <a href="/cybercity/">Northbridge case</a></p><h2>All learning paths</h2><ul>${PATHS.map(p=>`<li><a href="/lesson/${p.id}/">${escapeAttr(p.title)}</a> — ${escapeAttr(p.level)} · ${p.subs.length} lessons</li>`).join('')}</ul><h2>What do I need?</h2><p>Read lessons in any order. Browser labs are simulations; local coding exercises need Python 3.10 or later and explain their requirements. Each path has a graphical learning route, practice suggestions, and optional credential guidance. Certification exams have separate provider requirements and may cost money.</p><p>Study progress stays in this browser unless you choose account sync. Use the course's offline tools to save lessons; interactive features require JavaScript.</p><p><a href="/about.html">About KashSec and its author</a> · <a href="/faq.html">Learning questions</a> · <a href="/contact.html">Report a problem</a></p></section>`;
  let html = indexShell.replace(/<main id="app"[^>]*>[\s\S]*?<\/main>/,`<main id="app" tabindex="-1">${home}</main>`);
  html = html.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(">)/g,(_,a,b)=>a+escapeAttr(desc)+b);
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(block,json)=>{
    const data = JSON.parse(json);
    if(data['@type']==='WebSite') data.description=desc;
    return `<script type="application/ld+json">\n${JSON.stringify(data).replace(/</g,'\\u003c')}\n</script>`;
  });
  html = crawlableLinks(html);
  if(fs.readFileSync(path.join(ROOT,'index.html'),'utf8')!==html) fs.writeFileSync(path.join(ROOT,'index.html'),html);
}

/* Every sitemap entry carries a real <lastmod>. */
const sitemapUrls = [{ loc: SITE + '/', lastmod: lastmodFor('index.html', 'app.js'), priority: '1.0' }];

let written = 0;
const lessonUpdated = {};
for (const p of PATHS) {
  const flat = p.subs;
  for (let i = 0; i < flat.length; i++) {
    const s = flat[i];
    const rel = `course/${p.id}/${s.id}.md`;
    const src = path.join(ROOT, rel);
    if (!fs.existsSync(src)) continue;
    // Git checkouts may use CRLF on Windows and LF in CI. Normalize before
    // Markdown parsing so committed HTML is byte-identical on both.
    const md = fs.readFileSync(src, 'utf8').replace(/\r\n?/g, '\n');
    const canonical = `${SITE}/lesson/${p.id}/${s.id}`;
    const spaPath = `/#/lesson/${p.id}/${s.id}`;
    const title = fitTitle(`${s.title} — Path ${p.n} · KashSec Academy`, `${s.title} · KashSec Academy`, `${s.title} · KashSec`);
    const desc = firstPara(md) || `${s.title}: ${s.desc || ''}`;
    const lastmod = lastmodFor(rel);
    lessonUpdated[`${p.id}/${s.id}`] = lastmod;
    // Strip our custom :::callouts / ???refs / ~~~svg so marked doesn't
    // mangle them; they're stylistic only, prerender content is for bots.
    let clean = md
      .replace(/^:::\w+(?:[ \t]+.+?)?[ \t]*\n([\s\S]*?)\n:::$/gm, (_, body) => body)
      .replace(/^\?{3}\s*refs\s*\n([\s\S]*?)\n\?{3}$/gm, (_, body) => '\n### References\n' + body)
      .replace(/^~{3}svg(?:\s+(.+?))?\n[\s\S]*?\n~{3}$/gm, (_, cap) => cap ? `\n*[${cap}]*\n` : '')
      .replace(/^```mermaid\n[\s\S]*?\n```$/gm, '');

    // Prev/next links matter for more than convenience: without them the
    // only inbound link to a lesson stub is its path index, so crawl depth
    // and internal link equity both suffer across 500 pages.
    const prev = flat[i - 1], next = flat[i + 1];
    const pager = (prev || next) ? `<nav class="pager">` +
      (prev ? `<a href="/lesson/${p.id}/${prev.id}.html">← ${escapeAttr(prev.title)}</a>` : '<span></span>') +
      (next ? `<a href="/lesson/${p.id}/${next.id}.html">${escapeAttr(next.title)} →</a>` : '<span></span>') +
      `</nav>` : '';

    const contentHtml = marked.parse(clean) + pager;
    const crumbs = [
      { name: 'KashSec Academy', url: SITE + '/' },
      { name: 'Learning paths', url: SITE + '/lesson/' },
      { name: `Path ${p.n} — ${p.title}`, url: `${SITE}/lesson/${p.id}/` },
      { name: s.title, url: canonical },
    ];
    const lessonLd = {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: s.title,
      headline: s.title,
      description: desc,
      url: canonical,
      inLanguage: 'en',
      dateModified: lastmod,
      learningResourceType: 'Lesson',
      author: AUTHOR,
      image: pathOgImage(p.id) || `${SITE}/og-image.png`,
      educationalLevel: p.level || 'Beginner',
      timeRequired: readingTime(clean),
      isAccessibleForFree: true,
      isFamilyFriendly: true,
      teaches: s.desc || s.title,
      isPartOf: {
        '@type': 'Course',
        name: `Path ${p.n}: ${p.title}`,
        url: `${SITE}/lesson/${p.id}/`,
      },
      provider: ORG,
      publisher: ORG,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    };
    const outDir = path.join(ROOT, 'lesson', p.id);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, s.id + '.html'),
      // The app renders this lesson from its Markdown with marked. Starting
      // both downloads here, rather than after app.js, takes them off the
      // critical path on slow connections.
      template({ title, desc, canonical, spaPath, contentHtml, crumbs, jsonLd: [lessonLd],
        preload: [[`/course/${p.id}/${s.id}.md`, 'fetch'], ['/vendor/marked.min.js', 'script']],
        ogImage: pathOgImage(p.id), ogAlt: `KashSec Academy · Path ${p.n}: ${p.title}`,
        readerHtml: staticLessonReader(p, s, lastmod, Math.max(1, Math.round(md.split(/\s+/).length / 200))) }));
    sitemapUrls.push({ loc: canonical, lastmod, priority: '0.8' });
    written++;
  }
}

/* Path-overview stubs. These carry Course schema — the only page type here
   eligible for Google's course rich results, which is why each one gets a
   real syllabus rather than a bare link list. */
function staticPathGuide(p){
  const guide = PATH_GUIDES.find(g=>g.id===p.id);
  if(!guide) throw new Error(`Missing guide for ${p.id}`);
  let start = 0;
  const stages = guide.stages.map((stage,i)=>{
    const end = p.subs.findIndex(s=>s.id===stage.through);
    const lessons = p.subs.slice(start,end+1);
    if(!lessons.length) throw new Error(`Invalid roadmap stage for ${p.id}`);
    start = end+1;
    return `<li class="path-map-step"><span class="path-map-marker" aria-hidden="true">${i+1}</span><div class="path-map-card"><span class="path-stage-status">Stage ${i+1}</span><h3>${escapeAttr(stage.title)}</h3><p>${escapeAttr(stage.outcome)}</p><span class="path-stage-count">Lessons ${lessons[0].n}–${lessons.at(-1).n}</span><a href="/lesson/${p.id}/${lessons[0].id}.html">Start stage ${i+1} →</a></div></li>`;
  });
  if(start!==p.subs.length) throw new Error(`Roadmap does not cover ${p.id}`);
  return `<div class="path-guide"><section aria-label="Path learning roadmap"><p class="sec-eyebrow">Your learning route</p><h2>${escapeAttr(guide.goal)}</h2><p>Follow these stages, or open any lesson below. Nothing is locked.</p><ol class="path-map" aria-label="Learning stages">${stages.join('')}</ol></section>`+
    `<section class="path-proof"><div><h2>Build evidence</h2><p>${escapeAttr(guide.artifact)}</p><p><a href="/practice/external/?path=${p.n}">External practice for this path</a></p></div>${guide.practice.length?`<div><h3>Practice alongside the lessons</h3><ul>${guide.practice.map(item=>`<li><a href="${escapeAttr(item.href)}">${escapeAttr(item.label)}</a> — ${escapeAttr(item.note)}</li>`).join('')}</ul></div>`:''}</section>`+
    `<section aria-label="Certification options"><h2>Certification options for this path</h2><p>Optional goals for different roles. These lessons cover selected foundations, not a complete exam syllabus.</p>${guide.certNote?`<p>${escapeAttr(guide.certNote)}</p>`:''}<div class="path-cert-grid">${guide.certs.map(rec=>{
      const cert = CERTS.find(c=>c.id===rec.id);
      if(!cert?.url || !cert.readiness) throw new Error(`Missing credential guidance for ${p.id}/${rec.id}`);
      return `<article class="path-cert-card"><span class="path-stage-status">${escapeAttr(cert.org)} · ${escapeAttr(cert.level)}</span><h3>${escapeAttr(cert.name)}</h3><p>${escapeAttr(rec.reason)}</p><p><strong>Before you book:</strong> ${escapeAttr(cert.readiness)}</p><p>${escapeAttr(cert.format)}</p><a class="path-provider-link" href="${escapeAttr(cert.url)}" target="_blank" rel="noopener noreferrer">Official requirements and preparation ↗</a><p>Provider information checked ${escapeAttr(cert.reviewed)}. Check the current rules before booking.</p></article>`;
    }).join('')}</div></section></div>`;
}

for (const p of PATHS) {
  const canonical = `${SITE}/lesson/${p.id}/`;
  const spaPath = `/#/lesson/${p.id}`;
  const title = fitTitle(`Path ${p.n}: ${p.title} — KashSec Academy`, `${p.title} — KashSec Academy`, `${p.title} · KashSec`);
  // Path descriptions in PATHS are one-line taglines (~70 chars), which
  // left most of a search snippet empty. Lead with the tagline, then say
  // what the page offers: lesson count, level, and where it starts.
  const desc = `${p.desc || ''} ${p.subs.length} free lessons, ${(p.level || 'all levels').toLowerCase()} level, starting with "${p.subs[0].title}"`.trim();
  const lessonFiles = p.subs.map(s => `course/${p.id}/${s.id}.md`);
  const lastmod = lastmodFor(...lessonFiles, 'app.js');
  const contentHtml = `<h1>${escapeAttr(title)}</h1><p>${escapeAttr(desc)}</p>` +
    `<p><strong>Level:</strong> ${escapeAttr(p.level || 'Beginner')} · <strong>${p.subs.length} lessons</strong> · Free, no account needed.</p>` +
    staticPathGuide(p) + `<h2>Lessons in this path</h2><ol>` +
    p.subs.map(s => `<li><a href="/lesson/${p.id}/${s.id}.html">${escapeAttr(s.title)}</a> — ${escapeAttr(s.desc || '')}</li>`).join('') +
    `</ol>`;
  const crumbs = [
    { name: 'KashSec Academy', url: SITE + '/' },
    { name: 'Learning paths', url: SITE + '/lesson/' },
    { name: `Path ${p.n} — ${p.title}`, url: canonical },
  ];
  const courseLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `Path ${p.n}: ${p.title}`,
    description: desc,
    url: canonical,
    image: pathOgImage(p.id) || `${SITE}/og-image.png`,
    inLanguage: 'en',
    dateModified: lastmod,
    educationalLevel: p.level || 'Beginner',
    isAccessibleForFree: true,
    provider: ORG,
    // Google's course rich result requires an offer stating the price,
    // even when — especially when — that price is zero.
    offers: { '@type': 'Offer', category: 'Free', price: '0', priceCurrency: 'USD' },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: 'PT' + Math.max(1, Math.round(p.subs.length * 0.5)) + 'H',
    },
    syllabusSections: p.subs.map((s, i) => ({
      '@type': 'Syllabus', name: s.title, description: s.desc || '',
      url: `${SITE}/lesson/${p.id}/${s.id}`, position: i + 1,
    })),
    hasPart: p.subs.map(s => ({
      '@type': 'LearningResource', name: s.title,
      url: `${SITE}/lesson/${p.id}/${s.id}`,
    })),
  };
  const outDir = path.join(ROOT, 'lesson', p.id);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'),
    template({ title, desc, canonical, spaPath, contentHtml, crumbs, jsonLd: [courseLd],
      ogImage: pathOgImage(p.id), ogAlt: `KashSec Academy · Path ${p.n}: ${p.title}` }));
  sitemapUrls.push({ loc: canonical, lastmod, priority: '0.9' });
}

/* A single hub linking every path. Without it the 26 path stubs are
   reachable only from the sitemap, which is a weak signal on its own. */
{
  const canonical = `${SITE}/lesson/`;
  // Beginners search for where to start, so the hub leads with that and
  // lists paths in the same numbered stages as the course page in the app.
  const title = 'Free cybersecurity course for beginners · KashSec Academy';
  const totalLessons = PATHS.reduce((n, p) => n + p.subs.length, 0);
  const desc = `Learn cybersecurity from zero in clear stages, from computer basics to specialist skills. ${PATHS.length} free paths and ${totalLessons} lessons, with hands-on labs. No account needed.`;
  const tierOf = level => {
    const l = (level || '').toLowerCase();
    if (l.includes('fresher') || l === 'absolute beginner') return 'start';
    if (l.startsWith('advanced')) return 'advanced';
    if (l.includes('advanced') || l.includes('intermediate')) return 'intermediate';
    if (l.includes('beginner')) return 'beginner';
    return 'any';
  };
  const stages = [
    ['start', 'Stage 1: Start here', 'No experience needed.'],
    ['beginner', 'Stage 2: Build the foundations', 'Networking, Linux, Python, the web, cryptography, Windows, cloud and privacy.'],
    ['intermediate', 'Stage 3: Core security skills', 'Web and network security, mobile, ethical hacking and bug bounty.'],
    ['advanced', 'Stage 4: Specialise', 'Pick a direction: AI security, APIs, malware, DevSecOps, Zero Trust or OT/ICS.'],
    ['any', 'Any time', 'Practice and careers you can dip into at any stage.'],
  ];
  const pathHtml = p => `<h3><a href="/lesson/${p.id}/">Path ${p.n}: ${escapeAttr(p.title)}</a></h3>` +
    `<p>${escapeAttr(p.desc || '')} <em>(${escapeAttr(p.level || 'Beginner')} · ${p.subs.length} lessons)</em></p><ul>` +
    p.subs.map(s => `<li><a href="/lesson/${p.id}/${s.id}.html">${escapeAttr(s.title)}</a></li>`).join('') +
    '</ul>';
  const contentHtml = `<h1>Free cybersecurity course for beginners</h1><p>${escapeAttr(desc)}</p>` +
    `<p>New to all of this? <a href="/start/">Find your starting point</a>, or begin with <a href="/lesson/00-fresher-basics/what-is-a-computer.html">lesson 1: What is a computer really?</a></p>` +
    stages.map(([tier, heading, blurb]) => {
      const inStage = PATHS.filter(p => tierOf(p.level) === tier);
      return inStage.length ? `<h2>${heading}</h2><p>${blurb}</p>` + inStage.map(pathHtml).join('') : '';
    }).join('');
  const crumbs = [
    { name: 'KashSec Academy', url: SITE + '/' },
    { name: 'Learning paths', url: canonical },
  ];
  const lastmod = lastmodFor('app.js');
  fs.mkdirSync(path.join(ROOT, 'lesson'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'lesson', 'index.html'), template({
    title, desc, canonical, spaPath: '/#/course', contentHtml, crumbs, ogType: 'website',
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'ItemList',
      name: 'KashSec Academy learning paths', numberOfItems: PATHS.length,
      itemListElement: PATHS.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: `Path ${p.n}: ${p.title}`,
        url: `${SITE}/lesson/${p.id}/`,
      })),
    }],
  }));
  sitemapUrls.push({ loc: canonical, lastmod, priority: '0.9' });
}

/* Crawlable stubs for each tool and lab.

   These are interactive client-side pages, so there's no lesson body to
   prerender. That used to mean the stub was ~53 words of unique prose
   followed by a list naming all 31 other tools — a list that was ~90% of
   the page and byte-identical across every page in the section. Thin,
   near-duplicate content at that ratio doesn't rank regardless of how the
   title is worded, so the long-form entries in prerender-content.js now
   carry each page and the link list is cut to a curated few. */

// `related` ids may cross sections: 'jwt-lab' is labs/jwt, 'regex-tool' is
// tools/regex, and a bare id stays in the current section.
function resolveRelated(id, dirName) {
  if (id.endsWith('-lab')) return { dir: 'labs', id: id.slice(0, -4) };
  if (id.endsWith('-tool')) return { dir: 'tools', id: id.slice(0, -5) };
  return { dir: dirName, id };
}

function writeStubSet(items, urlPrefix, dirName, kindLabel, indexTitle, indexDesc, content, titleFor) {
  const outDir = path.join(ROOT, dirName);
  const sectionUrl = `${SITE}/${dirName}/`;
  const plural = kindLabel[0].toUpperCase() + kindLabel.slice(1) + 's';
  fs.mkdirSync(outDir, { recursive: true });
  for (const it of items) {
    const canonical = `${SITE}/${dirName}/${it.id}`;
    const spaPath = `/#/${urlPrefix}/${it.id}`;
    const c = content[it.id];
    if (!c) throw new Error(`No prerender content for ${dirName}/${it.id} — add it to prerender-content.js`);
    const title = titleFor(it, c);
    // The meta description leads with what the page explains rather than
    // what the widget is, because that's the query it can actually win.
    const desc = `${it.desc} ${c.intro.split('. ')[0]}.`.replace(/\s+/g, ' ').slice(0, 300);

    const body =
      `<h1>${escapeAttr(it.title)}</h1>` +
      `<p><strong>${escapeAttr(it.desc)}</strong></p>` +
      `<p>${escapeAttr(c.intro)}</p>` +
      `<h2>How to use it</h2><ol>` +
      c.steps.map(s => `<li>${escapeAttr(s)}</li>`).join('') + `</ol>` +
      `<h2>What to take away</h2>` +
      c.notes.map(n => `<h3>${escapeAttr(n.h)}</h3><p>${escapeAttr(n.p)}</p>`).join('') +
      `<h2>Frequently asked questions</h2>` +
      c.faq.map(f => `<h3>${escapeAttr(f.q)}</h3><p>${escapeAttr(f.a)}</p>`).join('') +
      (it.related ? `<h2>Where this fits in the course</h2><p>This ${kindLabel} pairs with <strong>${escapeAttr(it.related)}</strong> — see <a href="/lesson/">all ${PATHS.length} learning paths</a>.</p>` : '') +
      `<p>It runs entirely in your browser: nothing is uploaded, no account is needed, and it is free.</p>` +
      `<h2>Related</h2><ul>` +
      (c.related || []).map(rid => {
        const r = resolveRelated(rid, dirName);
        const src = r.dir === 'labs' ? LABS : TOOLS;
        const target = src.find(o => o.id === r.id);
        if (!target) throw new Error(`${dirName}/${it.id} lists related "${rid}" which does not exist`);
        return `<li><a href="/${r.dir}/${r.id}.html">${escapeAttr(target.title)}</a> — ${escapeAttr(target.desc || '')}</li>`;
      }).join('') +
      `</ul><p><a href="/${dirName}/">Browse all ${items.length} ${kindLabel}s →</a></p>`;

    fs.writeFileSync(path.join(outDir, it.id + '.html'), template({
      title, desc, canonical, spaPath, contentHtml: body,
      ogImage: sectionOgImage(dirName), ogAlt: `KashSec Academy · ${it.title}`,
      crumbs: [
        { name: 'KashSec Academy', url: SITE + '/' },
        { name: plural, url: sectionUrl },
        { name: it.title, url: canonical },
      ],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: it.title,
          description: it.desc,
          url: canonical,
          applicationCategory: 'SecurityApplication',
          applicationSubCategory: kindLabel,
          operatingSystem: 'Any (runs in a web browser)',
          browserRequirements: 'Requires JavaScript',
          inLanguage: 'en',
          dateModified: APP_LASTMOD,
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          publisher: ORG,
        },
        // The FAQ blocks are the realistic rich-result opportunity here.
        // Head terms like "jwt decoder" belong to jwt.io and Auth0; the
        // questions underneath them are still winnable.
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: c.faq.map(f => ({
            '@type': 'Question', name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    }));
    sitemapUrls.push({ loc: canonical, lastmod: APP_LASTMOD, priority: '0.7' });
  }
  // Index stub for the section itself.
  const contentHtml = `<h1>${escapeAttr(indexTitle)}</h1><p>${escapeAttr(indexDesc)}</p><ul>` +
    items.map(o => `<li><a href="/${dirName}/${o.id}.html">${escapeAttr(o.title)}</a> — ${escapeAttr(o.desc || '')}</li>`).join('') + '</ul>' + (dirName==='labs'?'<h2>Expert Labs</h2><p><a href="/expert-labs/">Open the Expert Labs tab</a> for evidence-led AppSec and cloud cases with downloadable coding exercises.</p><p><a href="/practice/external/">External practice by topic</a></p>':'');
  fs.writeFileSync(path.join(outDir, 'index.html'), template({
    title: indexTitle + ' · KashSec Academy', desc: indexDesc,
    canonical: sectionUrl, spaPath: `/#/${dirName}`, contentHtml, ogType: 'website',
    ogImage: sectionOgImage(dirName), ogAlt: `KashSec Academy · ${indexTitle}`,
    crumbs: [
      { name: 'KashSec Academy', url: SITE + '/' },
      { name: indexTitle, url: sectionUrl },
    ],
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'ItemList',
      name: indexTitle, numberOfItems: items.length,
      itemListElement: items.map((o, i) => ({
        '@type': 'ListItem', position: i + 1, name: o.title,
        url: `${SITE}/${dirName}/${o.id}`,
      })),
    }],
  }));
  sitemapUrls.push({ loc: sectionUrl, lastmod: APP_LASTMOD, priority: '0.8' });
  return items.length;
}

const toolsWritten = writeStubSet(
  TOOLS, 'tools', 'tools', 'security tool',
  'Free online security tools',
  'Encoders, hash tools, a JWT decoder, CVSS and subnet calculators, and more — all free, all running locally in your browser.',
  TOOL_CONTENT,
  (it) => fitTitle(`${it.title} — free, runs in your browser · KashSec Academy`,
    `${it.title} — free online tool · KashSec`, `${it.title} · KashSec Academy`, `${it.title} · KashSec`));
const labsWritten = writeStubSet(
  LABS, 'labs', 'labs', 'security lab',
  'Free interactive security labs',
  'From your first lab to advanced: spot phishing, crack weak passwords, then practise SQL injection, XSS, IDOR, SSRF and more. Safe, simulated, in your browser.',
  LAB_CONTENT,
  // Labs compete for learner intent ("practise X safely"), which is a
  // query a hands-on simulation genuinely answers better than an article.
  (it) => fitTitle(`${it.title} — free hands-on practice, no setup · KashSec Academy`,
    `${it.title} — free hands-on practice · KashSec`, `${it.title} — free lab · KashSec`, `${it.title} · KashSec`));

// Complete case briefs remain readable without JavaScript. The shared browser
// module adds draft storage, self-checks, and report/evidence exports.
{
  const dir=path.join(ROOT,'expert-labs');fs.mkdirSync(dir,{recursive:true});
  for(const lab of [null,...EXPERT_LABS]){
    const relative=lab?`expert-labs/${lab.id}.html`:'expert-labs/index.html';
    const canonical=SITE+(lab?`/expert-labs/${lab.id}`:'/expert-labs/');
    const title=lab?`${lab.title} · KashSec`:'Expert Labs · KashSec Academy';
    const desc=lab?.summary||'Advanced AppSec, cloud and AI security cases: inspect evidence, fix a local implementation, verify tests, and write a reproducible report.';
    const body=lab?`<h1>${escapeAttr(lab.title)}</h1><p>${escapeAttr(lab.mission)}</p><p>${lab.track} · about ${lab.minutes} minutes. Fictional evidence; Python 3.10+ for local coding.</p><h2>Prerequisites</h2><ul>${lab.prerequisites.map(p=>`<li><a href="/lesson/${p.key}.html">${escapeAttr(p.label)}</a></li>`).join('')}</ul><h2>Evidence</h2>${lab.evidence.map(file=>`<h3>${escapeAttr(file.name)}</h3><pre><code>${escapeAttr(file.body)}</code></pre>`).join('')}<h2>Tasks and expected evidence</h2><ol>${lab.tasks.map(task=>`<li>${escapeAttr(task)}</li>`).join('')}</ol><h2>Run the coding exercise</h2><p><a href="/downloads/expert_security_lab.py" download>Download the Python exercise</a>. It uses only the standard library and no network.</p><pre><code>python expert_security_lab.py --lab ${lab.suite}\npython expert_security_lab.py --lab ${lab.suite} --reference</code></pre><p>Starter mode initially fails. Edit the matching function and rerun without --reference. Reference mode tests supplied code, not your own fix.</p><h2>Limits</h2><p>${escapeAttr(lab.limits)}</p><p><a href="/expert-labs/">All expert cases</a> · <a href="${externalPracticeHref(lab.track)}">External practice for ${escapeAttr(lab.track)}</a></p>`:`<h1>Expert Labs</h1><p>${desc}</p><p>${EXPERT_LABS.length} fictional cases with browser review and local Python exercises. Each report should include allowed and denied behavior, test results from your own implementation, and remaining risks.</p><ul>${EXPERT_LABS.map(item=>`<li><a href="/expert-labs/${item.id}.html">${escapeAttr(item.title)}</a> — ${escapeAttr(item.summary)}</li>`).join('')}</ul><p><a href="/labs/">All browser labs</a> · <a href="/practice/external/">External practice by topic</a></p>`;
    fs.writeFileSync(path.join(ROOT,relative),template({title,desc,canonical,spaPath:lab?`/#/expert-labs/${lab.id}`:'/#/expert-labs',contentHtml:`<section data-expert-static>${body}</section>`,ogType:'website',crumbs:[{name:'KashSec Academy',url:SITE+'/'},{name:'Expert Labs',url:SITE+'/expert-labs/'},...(lab?[{name:lab.title,url:canonical}]:[])],jsonLd:[{'@context':'https://schema.org','@type':lab?'LearningResource':'CollectionPage',name:lab?.title||'Expert Labs',description:desc,url:canonical,isAccessibleForFree:true}]}));
    sitemapUrls.push({loc:canonical,lastmod:lastmodFor('expert-labs.js','downloads/expert_security_lab.py'),priority:'0.8'});
  }
}

/* FAQ stub with FAQPage schema. The answers were already written and
   already public — they just had no URL a crawler could reach. */
{
  const canonical = `${SITE}/faq`;
  const title = 'Cybersecurity course FAQ — Is it free? · KashSec Academy';
  const desc = 'Answers to the questions beginners ask before starting: whether the course is really free, whether you need experience or a powerful computer, whether any of it is illegal, and how long it takes.';
  const contentHtml = `<h1>Frequently asked questions</h1>` +
    FAQS.map(f => `<h2>${escapeAttr(f.q)}</h2><p>${escapeAttr(f.a)}</p>`).join('') +
    `<h2>Ready to start?</h2><p><a href="/lesson/">Browse all ${PATHS.length} learning paths</a> or jump straight into <a href="/lesson/00-fresher-basics/">Path 00 — Computer Basics</a>.</p>`;
  fs.writeFileSync(path.join(ROOT, 'faq.html'), template({
    title, desc, canonical, spaPath: '/#/faq', contentHtml, ogType: 'website',
    crumbs: [
      { name: 'KashSec Academy', url: SITE + '/' },
      { name: 'FAQ', url: canonical },
    ],
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map(f => ({
        '@type': 'Question', name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    }],
  }));
  sitemapUrls.push({ loc: canonical, lastmod: APP_LASTMOD, priority: '0.7' });
}

/* Crawlable stubs for the practice-task and mock-exam sections.

   These shipped as SPA-only routes while every other section of the site
   had a static page, a sitemap entry and schema — so the two features most
   likely to attract search traffic were the two Google could not see.

   NOT included here, deliberately: #/search. Google's own guidance is to
   keep internal search result pages out of the index, and a results page
   has no content of its own to offer. It stays reachable and linkable for
   people; it just does not belong in a sitemap. */
{
  const canonical = `${SITE}/practice`;
  const total = TASKS_META.total;
  const title = fitTitle(`${total} free cybersecurity practice questions with answers · KashSec Academy`,
    `${total} free cybersecurity practice questions · KashSec Academy`, `${total} free cybersecurity practice questions · KashSec`);
  const desc = `Type the answer, don't pick it. ${total} hands-on practice tasks across ${PATHS.length} paths — subnetting, Linux commands, CVSS scoring, log reading, web and cloud security. Free, no account, answers checked in your browser.`;

  // The questions are safe to publish: answers ship only as hashes, and
  // each explanation is encrypted under a key derived from its own answer.
  // So this page is genuinely useful crawlable content, not a doorway.
  const byPath = {};
  TASKS_META.tasks.forEach(t => { (byPath[t.path] = byPath[t.path] || []).push(t); });

  const contentHtml =
    `<h1>Practice tasks</h1>` +
    `<p><strong>${desc}</strong></p>` +
    `<p>Every task asks you to produce an answer rather than recognise one among four options — compute a subnet, write the command, read the output and name the flaw. Answers are verified in your browser against a stored hash, so nothing you type is sent anywhere and the answers are not readable in the page.</p>` +
    PATHS.filter(p => byPath[p.id]).map(p =>
      `<h2>Path ${p.n} — ${escapeAttr(p.title)}</h2><ul>` +
      byPath[p.id].map(t => `<li>${escapeAttr(t.q.split('\n')[0])}</li>`).join('') +
      `</ul><p><a href="/lesson/${p.id}/">Study Path ${p.n} first →</a></p>`
    ).join('') +
    `<h2>Related</h2><ul>` +
    `<li><a href="/exam.html">Timed mock exam</a> — sit a full paper under a clock</li>` +
    `<li><a href="/lesson/">All ${PATHS.length} learning paths</a></li>` +
    `<li><a href="/labs/">Interactive labs</a></li></ul>`;

  fs.writeFileSync(path.join(ROOT, 'practice.html'), template({
    title, desc, canonical, spaPath: '/#/tasks', contentHtml, ogType: 'website',
    crumbs: [
      { name: 'KashSec Academy', url: SITE + '/' },
      { name: 'Practice tasks', url: canonical },
    ],
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: 'Cybersecurity practice tasks',
      description: desc,
      url: canonical,
      learningResourceType: 'Practice problem set',
      educationalUse: 'practice',
      inLanguage: 'en',
      dateModified: APP_LASTMOD,
      isAccessibleForFree: true,
      provider: ORG,
      publisher: ORG,
    }],
  }));
  sitemapUrls.push({ loc: canonical, lastmod: APP_LASTMOD, priority: '0.8' });
}

{
  const canonical = `${SITE}/exam`;
  const title = 'Free timed cybersecurity practice exam · KashSec Academy';
  const desc = `A timed mock exam drawn across all ${PATHS.length} paths, weighted by path size. Nothing is graded until you submit, the clock runs, and the score report breaks results down by path. Free, no account.`;
  const contentHtml =
    `<h1>Timed mock exam</h1>` +
    `<p><strong>${desc}</strong></p>` +
    `<h2>Why a timed paper is different from a quiz</h2>` +
    `<p>The path quizzes reveal the answer the moment you pick one, which is right for learning. Sitting a certification is a different skill: committing to an answer under a clock, with no feedback, while rationing time across questions you have not seen yet. This is the second mode.</p>` +
    `<h2>Three papers</h2><ul>` +
    `<li><strong>Full exam</strong> — 90 questions in 90 minutes, the shape of a real certification sitting.</li>` +
    `<li><strong>Short exam</strong> — 40 questions in 40 minutes.</li>` +
    `<li><strong>Quick drill</strong> — 20 questions in 15 minutes, deliberately tight on time.</li></ul>` +
    `<h2>What you get afterwards</h2>` +
    `<p>A pass mark measured against the paper, a per-path breakdown ranked weakest first, every question you missed with its explanation, and those questions added to a spaced-repetition queue so they come back later.</p>` +
    `<h2>Related</h2><ul>` +
    `<li><a href="/practice.html">Practice tasks</a> — typed answers, no time limit</li>` +
    `<li><a href="/lesson/">All ${PATHS.length} learning paths</a></li></ul>`;

  fs.writeFileSync(path.join(ROOT, 'exam.html'), template({
    title, desc, canonical, spaPath: '/#/exam', contentHtml, ogType: 'website',
    crumbs: [
      { name: 'KashSec Academy', url: SITE + '/' },
      { name: 'Timed mock exam', url: canonical },
    ],
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: 'Timed cybersecurity mock exam',
      description: desc,
      url: canonical,
      learningResourceType: 'Assessment',
      educationalUse: 'assessment',
      inLanguage: 'en',
      dateModified: APP_LASTMOD,
      isAccessibleForFree: true,
      provider: ORG,
      publisher: ORG,
    }],
  }));
  sitemapUrls.push({ loc: canonical, lastmod: APP_LASTMOD, priority: '0.8' });
}

/* About / Contact / Privacy / Terms.
 *
 * Generated from the LEGAL object in legal.js rather than written out again
 * here, because two copies of a privacy policy is one copy too many: the
 * crawlable version is the one an ad network and a regulator will read, and
 * it drifting from what the site actually tells its own users is the whole
 * failure mode. One source, both renderings.
 *
 * These carry real schema types — AboutPage and ContactPage are the ones
 * Google understands as "this site is run by someone reachable", which is
 * the exact signal a bare course site lacks. */
{
  const LEGAL = new Function(
    fs.readFileSync(path.join(ROOT, 'legal.js'), 'utf8').match(/const LEGAL = \{[\s\S]*?\n\};/)[0] + '; return LEGAL;')();

  const LEGAL_META = {
    about:   { file: 'about.html',   type: 'AboutPage',   priority: '0.6' },
    contact: { file: 'contact.html', type: 'ContactPage', priority: '0.6' },
    privacy: { file: 'privacy.html', type: 'WebPage',     priority: '0.5' },
    terms:   { file: 'terms.html',   type: 'WebPage',     priority: '0.5' },
  };

  for (const [kind, meta] of Object.entries(LEGAL_META)) {
    const page = LEGAL[kind];
    if (!page) throw new Error(`LEGAL is missing "${kind}" — prerender and app.js disagree`);
    const canonical = `${SITE}/${kind}`;
    const title = `${page.title} · KashSec Academy`;
    // A one-line lead can be too short to describe the page in search results.
    const desc = page.metaDesc || page.lead;
    const contentHtml =
      /* escapeAttr, not a text-node escaper — there isn't one, and the
         escaping is identical for the characters that matter here. Section
         bodies are NOT escaped: they carry authored links, exactly as in
         the app renderer. Safe only because LEGAL is a constant. */
      `<h1>${escapeAttr(page.title)}</h1>` +
      `<p><strong>${escapeAttr(page.lead)}</strong></p>` +
      page.sections.map(s =>
        `<h2>${escapeAttr(s.h)}</h2>` + s.p.map(t => `<p>${t}</p>`).join('')
      ).join('');

    fs.writeFileSync(path.join(ROOT, meta.file), template({
      title, desc, canonical, spaPath: `/#/${kind}`, contentHtml, ogType: 'website',
      crumbs: [
        { name: 'KashSec Academy', url: SITE + '/' },
        { name: page.title, url: canonical },
      ],
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': meta.type,
        name: page.title,
        description: desc,
        url: canonical,
        inLanguage: 'en',
        dateModified: APP_LASTMOD,
        isPartOf: { '@type': 'WebSite', name: 'KashSec Academy', url: SITE + '/' },
        publisher: ORG,
      }],
    }));
    sitemapUrls.push({ loc: canonical, lastmod: APP_LASTMOD, priority: meta.priority });
  }
}

// Regenerate sitemap.xml. Priorities are relative hints only, but lastmod
// is the field that actually earns recrawls.
const smXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemapUrls.map(u =>
    `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>weekly</changefreq><priority>${u.priority}</priority></url>`
  ).join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), smXml);
fs.writeFileSync(path.join(ROOT, 'lesson-updated.js'),
  `/* Generated from source history by generate-prerender.js. Content change dates, not editorial review dates. */\nconst LESSON_UPDATED = ${JSON.stringify(lessonUpdated)};\n`);

publishStudio(PATHS);

console.log(`Prerender complete: ${written} lesson pages + ${PATHS.length} path overviews + 1 path hub + ${toolsWritten} tools + ${labsWritten} labs + 1 FAQ. sitemap.xml updated (${sitemapUrls.length} URLs).`);
