import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { waitForHealthy } from '../../scripts/smoke.mjs';

// A fake server that answers 503 ("still starting") a few times, like Render after a cold start.
function startFakeServer(failuresBeforeHealthy, versions = ['abc123']) {
  let versionCalls = 0;
  let healthCalls = 0;
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/api/health') {
      healthCalls++;
      if (healthCalls <= failuresBeforeHealthy) {
        res.statusCode = 503;
        return res.end('{}');
      }
      return res.end(JSON.stringify({ status: 'ok' }));
    }
    if (req.url === '/api/version') {
      const commit = versions[Math.min(versionCalls++, versions.length - 1)];
      return res.end(JSON.stringify({ commit }));
    }
    if (req.url === '/api/trips') {
      return res.end(JSON.stringify([{ id: 'T100' }]));
    }
    res.statusCode = 404;
    res.end('{}');
  });
  return new Promise((resolve) => server.listen(0, () => resolve(server)));
}

test('waitForHealthy retries until the app is up', async () => {
  const server = await startFakeServer(2);
  try {
    const url = `http://localhost:${server.address().port}`;
    await waitForHealthy(url, { timeoutMs: 5000, intervalMs: 50 });
  } finally {
    server.close();
  }
});

test('waitForHealthy gives up after the timeout', async () => {
  const server = await startFakeServer(Infinity);
  try {
    const url = `http://localhost:${server.address().port}`;
    await assert.rejects(waitForHealthy(url, { timeoutMs: 300, intervalMs: 50 }), /not healthy/);
  } finally {
    server.close();
  }
});

test('waitForHealthy waits until the expected commit is live', async () => {
  const server = await startFakeServer(0, ['old111', 'old111', 'new222']);
  try {
    const url = `http://localhost:${server.address().port}`;
    await waitForHealthy(url, { timeoutMs: 5000, intervalMs: 50, expectedCommit: 'new222' });
  } finally {
    server.close();
  }
});

test('waitForHealthy fails if the expected commit never goes live', async () => {
  const server = await startFakeServer(0, ['old111']);
  try {
    const url = `http://localhost:${server.address().port}`;
    await assert.rejects(
      waitForHealthy(url, { timeoutMs: 300, intervalMs: 50, expectedCommit: 'new222' }),
      /old111/,
    );
  } finally {
    server.close();
  }
});

test('waitForHealthy accepts a short commit id for the expected full commit', async () => {
  const server = await startFakeServer(0, ['new222a']);
  try {
    const url = `http://localhost:${server.address().port}`;
    await waitForHealthy(url, { timeoutMs: 2000, intervalMs: 50, expectedCommit: 'new222abcdef0123' });
  } finally {
    server.close();
  }
});

test('waitForHealthy does not hang on a server that never answers', { timeout: 5000 }, async () => {
  const server = http.createServer(() => {
    /* never respond, like a host that accepts the connection while still waking up */
  });
  await new Promise((resolve) => server.listen(0, resolve));
  try {
    const url = `http://localhost:${server.address().port}`;
    await assert.rejects(
      waitForHealthy(url, { timeoutMs: 600, intervalMs: 50, requestTimeoutMs: 100 }),
      /not healthy/,
    );
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
