#!/usr/bin/env node
/* Writes the crawlable CertLab, Research, Skills, and Fix & Verify pages
   and keeps their sitemap entries after prerender regenerates sitemap.xml. */
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { studioPages } from './studio/model.js';
import { lessonPracticeCoverageHtml } from './studio/lesson-practice.js';
import { EXPERT_LABS } from './expert-labs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const SITE = 'https://kashsec.com';

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* Search results cut descriptions near 160 characters and titles near 65,
   so shorten at a word boundary instead of letting the result cut mid-word.
   The full text stays in the page and its structured data. */
function clampText(text, max) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.—-]+$/, '') + '…';
}
const metaDesc = page => clampText(page.description, 158);
const metaTitle = page => page.title.length <= 65 ? page.title : page.title.replace(/ · KashSec Academy$/, ' · KashSec');
function studioLastmod() {
  const today = new Date().toISOString().slice(0, 10);
  const sources = ['studio/model.js', 'studio/external-practice.js', 'studio/lesson-labs.js', 'generate-studio.js', 'app.js'];
  try {
    const dirty = new Set();
    for (const args of [['diff', '--name-only'], ['ls-files', '--others', '--exclude-standard']]) {
      execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean).forEach(file => dirty.add(file.trim()));
    }
    const raw = execFileSync('git', ['log', '-1', '--format=%ct', '--', ...sources], { cwd: ROOT, encoding: 'utf8' }).trim();
    const committed = raw ? new Date(Number(raw) * 1000).toISOString().slice(0, 10) : '';
    if (sources.some(file => dirty.has(file)) && (!committed || today > committed)) return today;
    return committed || today;
  } catch {
    return today;
  }
}

export function publishStudio(paths) {
  if (!paths) {
    const source = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
    const catalog = source.match(/const PATHS = (\[[\s\S]*?\n\]);/)?.[1];
    if (!catalog) throw new Error('Course catalog could not be read');
    paths = new Function(`return ${catalog}`)();
  }
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const header = index.match(/<header\b[\s\S]*?<\/header>/)?.[0];
  const footer = index.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
  const scripts = index.match(/<script src="quizzes\.js"[\s\S]*?(?=<\/body>)/)?.[0];
  if (!header || !footer || !scripts) throw new Error('index.html shell could not be read for studio pages');
  const lastmod = studioLastmod();
  const entries = [];
  const pages = studioPages();
  const coverage = pages.find(page => page.path === '/practice/lesson-lab/');
  coverage.body += lessonPracticeCoverageHtml(paths, escapeAttr);
  const kinds = { certlab: 'Certification prep', research: 'Research', practice: 'Practice fixture', skills: 'Skill', cybercity: 'Case desk' };
  const discovery = pages.flatMap(page => {
    const [, section, id] = page.path.split('/');
    return id && kinds[section] && page.path !== '/practice/lesson-lab/'
      ? [{ title: page.heading, desc: page.description, context: kinds[section], url: `#/${section}/${id}` }]
      : [];
  });
  for (const lab of EXPERT_LABS) discovery.push({ title: lab.title, desc: lab.summary, context: 'Expert Lab', url: `#/expert-labs/${lab.id}` });
  fs.writeFileSync(path.join(ROOT, 'studio/discovery.json'), JSON.stringify(discovery) + '\n');
  for (const page of pages) {
    const canonical = `${SITE}${page.path}`;
    const crumbs = [
      { name: 'KashSec Academy', url: SITE + '/' },
      { name: page.heading, url: canonical }
    ];
    const jsonLd = [
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((crumb, position) => ({ '@type': 'ListItem', position: position + 1, name: crumb.name, item: crumb.url })) },
      { '@context': 'https://schema.org', '@type': 'LearningResource', name: page.heading, description: page.description, url: canonical, isAccessibleForFree: true, inLanguage: 'en', provider: { '@type': 'Organization', name: 'KashSec Academy', url: SITE + '/' } }
    ];
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<base href="/">
<title>${escapeAttr(metaTitle(page))}</title>
<meta name="description" content="${escapeAttr(metaDesc(page))}">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icons/icon-192.png" type="image/png" sizes="192x192">
<meta property="og:title" content="${escapeAttr(metaTitle(page))}">
<meta property="og:description" content="${escapeAttr(metaDesc(page))}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="KashSec Academy">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeAttr(page.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeAttr(metaTitle(page))}">
<meta name="twitter:description" content="${escapeAttr(metaDesc(page))}">
<meta name="twitter:image" content="${SITE}/og-image.png">
<meta name="twitter:image:alt" content="${escapeAttr(page.title)}">
<meta name="theme-color" content="#0A0E13" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#F6F7FA" media="(prefers-color-scheme: light)">
<meta name="google-adsense-account" content="ca-pub-7042949574293510">
<link rel="manifest" href="/manifest.json">
<link rel="alternate" type="application/rss+xml" title="KashSec Academy — What's new" href="/feed.xml">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=optional" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=optional"></noscript>
<link rel="stylesheet" href="/styles.css">
<script src="/ads.js" defer></script>
${jsonLd.map(item => `<script type="application/ld+json">\n${JSON.stringify(item).replace(/</g, '\\u003c')}\n</script>`).join('\n')}
</head>
<body>
<a class="skip" href="${page.path}#app">Skip to content</a>
${header}
<main id="app" tabindex="-1">
${page.fullWidth ? page.body : `  <div class="reader-wrap static-reader"><div class="reader-main">
    <nav class="reader-crumb" aria-label="Breadcrumb"><a href="${SITE}/">KashSec Academy</a> · ${escapeAttr(page.heading)}</nav>
    <div class="md" id="content"><article><h1>${escapeAttr(page.heading)}</h1>${page.body}</article></div>
  </div></div>`}
</main>
${footer}
${scripts}
</body>
</html>
`;
    const destination = path.join(ROOT, page.file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, html);
    entries.push(`  <url><loc>${canonical}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`);
  }
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  let sitemap = fs.readFileSync(sitemapPath, 'utf8');
  sitemap = sitemap.replace(/\n?  <url><loc>https:\/\/kashsec\.(?:com|vercel\.app)\/(?:certlab|research|skills|fix-verify|cybercity|passport|coach|practice|foundations|shift|start)\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
  if (!sitemap.includes('</urlset>')) throw new Error('sitemap.xml has no urlset');
  sitemap = sitemap.replace('</urlset>', `${entries.join('\n')}\n</urlset>`);
  fs.writeFileSync(sitemapPath, sitemap);
  console.log(`Studio pages written (${entries.length}), sitemap updated, lastmod ${lastmod}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) publishStudio();
