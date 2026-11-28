# Verification log

Environment: full-history Git clone, Node 24.22.3, npm 11.19.1, installed Chromium, Python fixture server at port 3000 and Wrangler 4.169.0 in local mode at port 3001. Production access was read-only and limited to asset and redirect checks.

- Baseline `npm ci && npm run build && git diff --exit-code` passed at `095001e` before editing. `npm run test:data` passed 64 checks, and `npm run test:studio` passed. Canonical security, 27 auth navigation and 32 refresh-free navigation checks passed on Chromium.
- Baseline Studio UI exercised its flows but failed on page errors from the test harness's storage seed in sandboxed frames. The fixture change keeps the same error assertion and seeds only the top page.
- `npm exec --yes --package=wrangler@4.169.0 -- wrangler dev --local --ip 127.0.0.1 --port 3001 --persist-to /tmp/kash-2027-wrangler` then `node tests/static-assets.test.js` passed. It checks all generated Studio routes, 12 representative runtime assets/routes and eight exclusions.
- GitHub workflow run `45850487211` was successful at baseline. Changes are local, so hosted CI has not run on them. Firefox, WebKit, live performance, two-user RLS and worker upgrade compatibility are open.
