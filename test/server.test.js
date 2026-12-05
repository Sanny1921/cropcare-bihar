const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { createLimiter } = require('../server/ratelimit');

const jpeg = '/9j/' + 'A'.repeat(1200);

async function withServer(options, run) {
  const server = createApp(options);
  await new Promise((resolve) => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base); } finally { await new Promise((resolve) => server.close(resolve)); }
}

const post = (base, body) => fetch(base + '/api/diagnose', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const ok = { diagnose: async () => ({ status: 'healthy' }), isConfigured: () => true };

test('health check works', async () => {
  await withServer(ok, async (base) => {
    const res = await fetch(base + '/health');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });
});

test('home page is served with security headers', async () => {
  await withServer(ok, async (base) => {
    const res = await fetch(base + '/');
    assert.equal(res.status, 200);
    assert.match(await res.text(), /CropCare Bihar/);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.match(res.headers.get('strict-transport-security'), /max-age=/);
    assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  });
});

test('static files are gzipped when the client accepts it', async () => {
  await withServer(ok, async (base) => {
    const res = await fetch(base + '/css/styles.css', { headers: { 'Accept-Encoding': 'gzip' } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-encoding'), 'gzip');
  });
});

test('HEAD returns headers with no body', async () => {
  await withServer(ok, async (base) => {
    const res = await fetch(base + '/', { method: 'HEAD' });
    assert.equal(res.status, 200);
    assert.equal(await res.text(), '');
  });
});

test('files outside the public folder are not served', async () => {
  await withServer(ok, async (base) => {
    for (const p of ['/../package.json', '/%2e%2e/server/index.js', '/server/index.js']) {
      const res = await fetch(base + p);
      assert.equal(res.status, 404, p);
    }
  });
});

test('valid photo returns the diagnosis', async () => {
  await withServer(ok, async (base) => {
    const res = await post(base, { image: jpeg, crop: 'rice', lang: 'hi' });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'healthy' });
  });
});

test('a not-a-crop answer is passed through unchanged', async () => {
  await withServer({ ...ok, diagnose: async () => ({ status: 'not_a_crop' }) }, async (base) => {
    const res = await post(base, { image: jpeg });
    assert.deepEqual(await res.json(), { status: 'not_a_crop' });
  });
});

test('bad input is rejected before the AI is called', async () => {
  let called = false;
  await withServer({ ...ok, diagnose: async () => { called = true; return {}; } }, async (base) => {
    assert.equal((await post(base, { image: 'nope' })).status, 400);
    assert.equal((await post(base, { image: jpeg, crop: 'x' })).status, 400);
    assert.equal(called, false);
  });
});

test('AI failure returns a plain error with no details', async () => {
  await withServer({ ...ok, diagnose: async () => { throw new Error('gemini_429 quota secret-model'); } }, async (base) => {
    const res = await post(base, { image: jpeg });
    assert.equal(res.status, 502);
    assert.deepEqual(await res.json(), { error: 'diagnosis_failed' });
  });
});

test('too many requests are limited', async () => {
  await withServer({ ...ok, limiter: createLimiter({ max: 1, windowMs: 60000 }) }, async (base) => {
    assert.equal((await post(base, { image: jpeg })).status, 200);
    assert.equal((await post(base, { image: jpeg })).status, 429);
  });
});

test('GET on the API is not allowed', async () => {
  await withServer(ok, async (base) => {
    assert.equal((await fetch(base + '/api/diagnose')).status, 405);
  });
});

test('a faked first x-forwarded-for entry does not dodge the limit', async () => {
  await withServer({ ...ok, limiter: createLimiter({ max: 1, windowMs: 60000 }) }, async (base) => {
    const send = (fake) => fetch(base + '/api/diagnose', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': fake + ', 9.9.9.9' }, body: JSON.stringify({ image: jpeg }) });
    assert.equal((await send('1.1.1.1')).status, 200);
    assert.equal((await send('2.2.2.2')).status, 429);
  });
});
