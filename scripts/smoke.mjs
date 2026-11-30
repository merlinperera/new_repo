// Smoke test for a deployed app: "is it alive and does the most basic thing work?"
// Usage: node scripts/smoke.mjs https://your-app.onrender.com
// Retries for a while because Render's free tier can take ~1 minute to wake up.
// Set EXPECTED_COMMIT to also wait until that exact commit is the one running.
import { pathToFileURL } from 'node:url';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitForHealthy(baseUrl, { timeoutMs = 180000, intervalMs = 5000, requestTimeoutMs = 15000, expectedCommit } = {}) {
  const deadline = Date.now() + timeoutMs;
  // Give up on any single request after requestTimeoutMs, so a hanging connection can't block the loop.
  const get = (path) => fetch(`${baseUrl}${path}`, { signal: AbortSignal.timeout(requestTimeoutMs) });
  // Render may report a short or a full commit id; compare the shared prefix.
  const sameCommit = (a, b) => Boolean(a && b) && (a.startsWith(b) || b.startsWith(a));
  let lastProblem = 'no response yet';

  while (Date.now() < deadline) {
    try {
      const response = await get('/api/health');
      const body = await response.json().catch(() => ({}));
      if (response.status === 200 && body.status === 'ok') {
        if (expectedCommit) {
          const { commit } = await (await get('/api/version')).json();
          if (!sameCommit(commit, expectedCommit)) {
            lastProblem = `running commit is ${commit}, waiting for ${expectedCommit}`;
            console.log(`Not ready yet (${lastProblem}), retrying...`);
            await sleep(intervalMs);
            continue;
          }
        }
        const trips = await (await get('/api/trips')).json();
        if (Array.isArray(trips) && trips.length > 0) {
          return;
        }
        lastProblem = '/api/trips returned no trips';
      } else {
        lastProblem = `/api/health returned HTTP ${response.status}`;
      }
    } catch (error) {
      lastProblem = error.message;
    }
    console.log(`Not ready yet (${lastProblem}), retrying...`);
    await sleep(intervalMs);
  }
  throw new Error(`App at ${baseUrl} is not healthy after ${timeoutMs} ms: ${lastProblem}`);
}

// Only run when called from the command line (not when imported by a test).
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const baseUrl = process.argv[2];
  if (!baseUrl) {
    console.error('Usage: node scripts/smoke.mjs <base-url>');
    process.exit(1);
  }
  waitForHealthy(baseUrl.replace(/\/$/, ''), {
    timeoutMs: Number(process.env.SMOKE_TIMEOUT_MS) || 180000,
    intervalMs: Number(process.env.SMOKE_INTERVAL_MS) || 5000,
    expectedCommit: process.env.EXPECTED_COMMIT || undefined,
  }).then(
    () => console.log(`Smoke test passed: ${baseUrl} is healthy`),
    (error) => {
      console.error(error.message);
      process.exit(1);
    },
  );
}
