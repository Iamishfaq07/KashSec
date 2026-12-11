import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const site = new URL('https://kashsec.com');
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

export function runtimeAssets() {
  const assets = new Set();
  function add(value, from = site) {
    if (!value || value.startsWith('#')) return;
    const url = new URL(value, from);
    if (url.origin === site.origin) assets.add(url.pathname);
  }

  const worker = read('sw.js');
  for (const name of ['SHELL_URLS', 'DEFERRED_URLS', 'LESSON_URLS', 'PATH_ASSETS']) {
    const values = JSON.parse(worker.match(new RegExp(`const ${name} = ([\\s\\S]*?);\\n`))[1]);
    if (name === 'PATH_ASSETS') {
      Object.values(values).flat().forEach(asset => add(asset.url));
    } else {
      values.forEach(url => add(url));
    }
  }
  add('sw.js');

  const pages = execFileSync('git', ['ls-files', '-z', '*.html'], { cwd: root, encoding: 'utf8' }).split('\0');
  for (const page of pages) {
    // Preview uses its own bundler and asset contract.
    if (!page || page.startsWith('preview/')) continue;
    const html = read(page);
    const base = new URL(html.match(/<base href="([^"]+)"/i)?.[1] || page, site);
    const assetTags = /<(script|link|img|source|audio|video|track)\b[^>]*>/gi;
    for (const [tag, name] of html.matchAll(assetTags)) {
      const attr = key => tag.match(new RegExp(`\\s${key}=["']([^"']+)["']`, 'i'))?.[1];
      if (name.toLowerCase() === 'link') {
        if (/(?:^|\s)(stylesheet|preload|modulepreload|icon|apple-touch-icon|manifest)(?:\s|$)/.test(attr('rel') || '')) add(attr('href'), base);
      } else {
        add(attr('src'), base);
        add(attr('poster'), base);
        // Data URIs contain commas and have no network dependency.
        const srcset = attr('srcset');
        if (srcset && !srcset.startsWith('data:')) {
          srcset.split(',').forEach(source => add(source.trim().split(/\s+/)[0], base));
        }
      }
    }
  }

  // Set iteration also visits newly discovered dependencies.
  for (const asset of assets) {
    const from = new URL(asset, site);
    if (asset.endsWith('.css')) {
      const css = read(asset.slice(1));
      for (const [, value] of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) add(value.trim(), from);
    }
    if (asset.endsWith('.js') && !asset.startsWith('/vendor/')) {
      const js = read(asset.slice(1));
      for (const [, value] of js.matchAll(/(?:^\s*(?:import|export)\s+(?:[^;'"]*?\bfrom\s*)?|\bimport\(\s*)['"]((?:\.{1,2}\/|\/)[^'"]+)['"]/gm)) add(value, from);
      for (const [, value] of js.matchAll(/\b(?:ensureDataScript|loadScript|cacheOpenedAsset)\(\s*['"]([^'"]+)['"]\s*(?=[,)])/g)) add(value, site);
    }
  }
  return [...assets].sort();
}
