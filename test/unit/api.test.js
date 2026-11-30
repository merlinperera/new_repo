import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createApp } from '../../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

const postBooking = (body) =>
  fetch(`${baseUrl}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

test('GET /api/health says ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('GET /api/trips returns 5 trips', async () => {
  const trips = await (await fetch(`${baseUrl}/api/trips`)).json();
  assert.equal(trips.length, 5);
  const t100 = trips.find((t) => t.id === 'T100');
  assert.equal(t100.from, 'Amsterdam');
  assert.equal(t100.to, 'Utrecht');
  assert.equal(t100.unitPrice, 9.5);
});

test('GET /api/trips?from=amsterdam filters case-insensitively', async () => {
  const trips = await (await fetch(`${baseUrl}/api/trips?from=amsterdam`)).json();
  assert.ok(trips.length > 0);
  assert.ok(trips.every((t) => t.from === 'Amsterdam'));
});

test('POST /api/bookings creates a booking with group discount', async () => {
  const res = await postBooking({ tripId: 'T100', passengerName: 'Merlin', passengers: 4 });
  assert.equal(res.status, 201);
  const booking = await res.json();
  assert.match(booking.id, /^B\d+$/);
  assert.equal(booking.totalPrice, 34.2);
  assert.equal(booking.status, 'CONFIRMED');

  const getRes = await fetch(`${baseUrl}/api/bookings/${booking.id}`);
  assert.equal(getRes.status, 200);
  assert.deepEqual(await getRes.json(), booking);
});

const invalidBodies = {
  'passengers 0': { tripId: 'T100', passengerName: 'A', passengers: 0 },
  'passengers negative': { tripId: 'T100', passengerName: 'A', passengers: -2 },
  'passengers 10': { tripId: 'T100', passengerName: 'A', passengers: 10 },
  'passengers not integer': { tripId: 'T100', passengerName: 'A', passengers: 1.5 },
  'passengers as string': { tripId: 'T100', passengerName: 'A', passengers: '2' },
  'missing passengerName': { tripId: 'T100', passengers: 1 },
  'blank passengerName': { tripId: 'T100', passengerName: '   ', passengers: 1 },
  'missing tripId': { passengerName: 'A', passengers: 1 },
};

for (const [name, body] of Object.entries(invalidBodies)) {
  test(`POST /api/bookings rejects ${name} with 400`, async () => {
    const res = await postBooking(body);
    assert.equal(res.status, 400);
    assert.equal(typeof (await res.json()).error, 'string');
  });
}

test('POST /api/bookings rejects malformed JSON with 400', async () => {
  const res = await postBooking('{not json');
  assert.equal(res.status, 400);
  assert.equal(typeof (await res.json()).error, 'string');
});

test('POST /api/bookings with unknown trip returns 404', async () => {
  const res = await postBooking({ tripId: 'T999', passengerName: 'A', passengers: 1 });
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'Trip not found' });
});

test('GET /api/bookings/:id unknown returns 404', async () => {
  const res = await fetch(`${baseUrl}/api/bookings/B999999`);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'Booking not found' });
});

test('server.js listens on the PORT environment variable', async () => {
  const child = spawn(process.execPath, ['src/server.js'], {
    env: { ...process.env, PORT: '4123' },
    stdio: 'ignore',
  });
  try {
    let status;
    for (let i = 0; i < 50 && status !== 200; i++) {
      await new Promise((r) => setTimeout(r, 100));
      status = await fetch('http://localhost:4123/api/health').then((r) => r.status, () => undefined);
    }
    assert.equal(status, 200);
  } finally {
    child.kill();
  }
});

test('GET /api/version reports the running commit (local when not on Render)', async () => {
  const res = await fetch(`${baseUrl}/api/version`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { commit: process.env.RENDER_GIT_COMMIT || 'local' });
});
