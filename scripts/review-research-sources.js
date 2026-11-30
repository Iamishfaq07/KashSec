// Read-only status check for source URLs already curated in the repository.
import { execFile } from 'node:child_process';
import { devNull } from 'node:os';
import { promisify } from 'node:util';
import { RESEARCH } from '../studio/model.js';
const curl = promisify(execFile);
const sources = new Map();
for (const item of RESEARCH) {
  for (const link of [item.url, item.reference?.url]) {
    if (link?.startsWith('https://')) sources.set(link, [...(sources.get(link) || []), item.id]);
  }
}
const pending = [...sources];
const results = new Map();
await Promise.all(Array.from({ length: 4 }, async () => {
  while (pending.length) {
    const [url] = pending.shift();
    try {
      const { stdout } = await curl('curl', ['--proto', '=https', '--silent', '--show-error', '--max-time', '8', '--output', devNull,
        '--write-out', '%{http_code}', '--', url], { timeout: 9000 });
      const status = Number(stdout);
      results.set(url, status >= 200 && status < 300 ? `HTTP ${status}` : `Review HTTP ${status}`);
    } catch {
      results.set(url, 'Review connection or publisher restrictions');
    }
  }
}));
for (const [url, ids] of sources) console.log(`${results.get(url)} · ${ids.join(', ')} · ${url}`);
console.log(`${[...results.values()].filter(value => value.startsWith('Review')).length} of ${sources.size} source URLs need a manual check. This does not update editorial review dates.`);
