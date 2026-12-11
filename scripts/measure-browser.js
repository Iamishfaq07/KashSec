// Run against a local static server. Results are synthetic, with external
// requests blocked. The server should be the same kind for comparisons.
import { chromium } from 'playwright';

const base = new URL(process.env.BASE || 'http://127.0.0.1:8000');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) throw new Error('Use a local static server');

const routes = [
  ['/', '#app h1'],
  ['/lesson/03-linux/terminal-basics.html', '#content[aria-busy="false"]'],
  ['/#/resources', '.rh-cat']
];
const profiles = [
  { name: 'desktop', viewport: { width: 1280, height: 900 }, isMobile: false, cpu: 1 },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, cpu: 4, latency: 150, download: 200_000, upload: 94_000 }
];

const browser = await chromium.launch();
try {
  for (const profile of profiles) {
    for (const [path, ready] of routes) {
      const context = await browser.newContext({
        viewport: profile.viewport, isMobile: profile.isMobile, hasTouch: profile.isMobile, reducedMotion: 'reduce'
      });
      try {
        await context.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
        await context.addInitScript(() => {
          if (!localStorage.getItem('kashsec_state_v1')) {
            localStorage.setItem('kashsec_state_v1', JSON.stringify({ tourSeen: true, tourDone: true, onboarded: true }));
          }
          window.testMetrics = { lcpMs: null, cls: 0, longTasks: 0, longTaskMs: 0 };
          const observe = (type, collect) => {
            if (PerformanceObserver.supportedEntryTypes.includes(type)) {
              new PerformanceObserver(list => list.getEntries().forEach(collect)).observe({ type, buffered: true });
            }
          };
          observe('largest-contentful-paint', entry => { window.testMetrics.lcpMs = entry.startTime; });
          observe('layout-shift', entry => { if (!entry.hadRecentInput) window.testMetrics.cls += entry.value; });
          observe('longtask', entry => { window.testMetrics.longTasks++; window.testMetrics.longTaskMs += entry.duration; });
        });
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
        if (profile.latency) {
          await cdp.send('Network.emulateNetworkConditions', {
            offline: false, latency: profile.latency, downloadThroughput: profile.download, uploadThroughput: profile.upload
          });
        }

        async function record(state) {
          await page.locator(ready).first().waitFor();
          return page.evaluate(({ name, path, state }) => {
            const navigation = performance.getEntriesByType('navigation')[0];
            const net = [navigation, ...performance.getEntriesByType('resource')]
              .filter(entry => new URL(entry.name).origin === location.origin);
            const bytes = net.reduce((total, entry) => total + entry.transferSize, 0);
            return {
              profile: name, path, state, readyMs: Math.round(performance.now()),
              sameOriginRequests: net.length, sameOriginTransferBytes: bytes,
              appTransferBytes: net.find(entry => new URL(entry.name).pathname === '/app.js')?.transferSize || 0,
              ...window.testMetrics
            };
          }, { name: profile.name, path, state });
        }

        await page.goto(new URL(path, base).href);
        console.log(JSON.stringify(await record('cold')));
        await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
        if (path === '/#/resources') {
          await page.waitForFunction(async () => !performance.getEntriesByName(new URL('/resource-hub.js', location.href).href).length ||
            Boolean(await caches.match('/resource-hub.js')));
        }
        if (path.startsWith('/lesson/')) await page.waitForFunction(async () => Boolean(await caches.match(location.pathname)));
        await context.setOffline(true);
        await page.reload();
        console.log(JSON.stringify(await record('warm-offline')));
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
