'use strict';
// End-to-end smoke tests: node --test (uses a throwaway database).
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-test-'));
process.env.DB_FILE = path.join(dir, 'test.db');
const app = require('../server');
let server; let base;

before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); }); }));
after(() => { server.close(); fs.rmSync(dir, { recursive: true, force: true }); });

// Minimal cookie-keeping client.
function client() {
  let cookie = '';
  async function req(p, opts = {}) {
    const res = await fetch(base + p, { redirect: 'manual', ...opts, headers: { cookie, ...(opts.headers || {}) } });
    const set = res.headers.getSetCookie();
    if (set.length) cookie = set.map((c) => c.split(';')[0]).join('; ');
    return res;
  }
  async function csrf(p) { const html = await (await req(p)).text(); return html.match(/name="_csrf" value="([^"]+)"/)[1]; }
  async function post(p, data, from = p) {
    const body = new URLSearchParams({ _csrf: await csrf(from), ...data });
    return req(p, { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  }
  return { req, post };
}

test('public pages render', async () => {
  const c = client();
  for (const p of ['/', '/menu', '/about', '/contact', '/login', '/signup', '/book']) {
    assert.strictEqual((await c.req(p)).status, 200, p);
  }
  assert.strictEqual((await c.req('/missing')).status, 404);
});

test('account pages require sign-in', async () => {
  const res = await client().req('/account');
  assert.strictEqual(res.status, 302);
  assert.match(res.headers.get('location'), /^\/login/);
});

test('POST without CSRF token is rejected', async () => {
  const res = await client().req('/contact', { method: 'POST', body: 'name=x', headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.strictEqual(res.status, 403);
});

test('sign-up, sign-out and sign-in', async () => {
  const c = client();
  let res = await c.post('/signup', { name: 'Test Person', email: 'test@example.test', password: 'longpassword' });
  assert.strictEqual(res.status, 302);
  assert.strictEqual((await c.req('/account')).status, 200);
  await c.post('/logout', {}, '/account');
  assert.strictEqual((await c.req('/account')).status, 302);
  res = await c.post('/login', { email: 'test@example.test', password: 'wrong-password' });
  assert.strictEqual(res.status, 401);
  res = await c.post('/login', { email: 'test@example.test', password: 'longpassword' });
  assert.strictEqual(res.status, 302);
});

test('contact form validates and saves', async () => {
  const c = client();
  assert.strictEqual((await c.post('/contact', { name: '', email: 'bad', body: '' })).status, 422);
  const res = await c.post('/contact', { name: 'Ana', email: 'ana@example.test', topic: 'General question', body: 'Do you sell gift cards?' });
  assert.strictEqual(res.status, 302);
});

test('booking respects capacity', async () => {
  const c = client();
  await c.post('/signup', { name: 'Booker', email: 'booker@example.test', password: 'longpassword' });
  const d = new Date(); d.setDate(d.getDate() + 2); if (d.getDay() === 1) d.setDate(d.getDate() + 1);
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // 24 covers per slot: three parties of 8 fill 15:00, the fourth is refused.
  for (let i = 0; i < 3; i++) {
    assert.strictEqual((await c.post('/book', { date, party: '8', time: '15:00' }, '/book')).status, 302);
  }
  assert.strictEqual((await c.post('/book', { date, party: '8', time: '15:00' }, '/book')).status, 422);
});
