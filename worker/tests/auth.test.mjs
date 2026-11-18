import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { hosting } from '../src/hosting.js';
import { signInEmail } from '../src/auth-email.js';
import { normalizeSignInCode } from '../../shared/auth.js';

function fixture(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const migrations = new URL('../migrations/', import.meta.url);
  for (const file of readdirSync(migrations).filter(f => f.endsWith('.sql')).sort()) db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  const prepare = (sql, args = []) => ({ bind: (...values) => prepare(sql, values), first: async () => db.prepare(sql).get(...args) || null, all: async () => ({results: db.prepare(sql).all(...args)}), run: async () => ({meta: {changes: Number(db.prepare(sql).run(...args).changes)}}) });
  const env = {ENVIRONMENT: 'development', HOST_EMAILS: 'host@example.com', PUBLIC_ORIGIN: 'https://usandabout.com', DB: {prepare, batch: async list => Promise.all(list.map(item => item.run()))}};
  const call = (path, input) => hosting(new Request(`https://usandabout.com/api/auth/otp/${path}`, {method: 'POST', body: JSON.stringify(input)}), env, {body: r => r.json(), response: (data, init) => Response.json(data, init), cookie: (_name, token) => `good_plans_host=${token}; HttpOnly; Secure; SameSite=Lax`});
  return {db, env, call};
}

test('pasted sign-in codes accept separators and mobile digits without truncating extra digits', () => {
  assert.equal(normalizeSignInCode(' 123\u00a0456\n'), '123456');
  assert.equal(normalizeSignInCode('１２３－４５６'), '123456');
  assert.equal(normalizeSignInCode('١٢٣ ٤٥٦'), '123456');
  assert.equal(normalizeSignInCode('۱۲۳ ۴۵۶'), '123456');
  assert.equal(normalizeSignInCode('1234567'), '1234567');
});

test('styled sign-in mail includes copyable code, expiry, recipient and safe brand links', () => {
  const mail = signInEmail('123456', 'host+<test>@example.com', 'https://usandabout.com/');
  assert.match(mail.html, /123456/);
  assert.match(mail.html, /host\+&lt;test&gt;@example.com/);
  assert.doesNotMatch(mail.html, /<test>/);
  assert.match(mail.html, /https:\/\/usandabout.com\/images\/good-plans-mark.png/);
  assert.match(mail.html, /Website beta/);
  assert.match(mail.text, /five minutes/);
  assert.match(mail.text, /newest email/);
  assert.match(mail.text, /No password or separate signup/);
});

test('email code signs in once, including formatted paste; replacement invalidates old code', async t => {
  const {db, call} = fixture(t);
  const first = await (await call('request', {email: ' HOST@example.com '})).json();
  assert.equal(first.expiresIn, 300);
  assert.equal(first.retryAfter, 60);
  const second = await (await call('request', {email: 'host@example.com'})).json();
  assert.equal(db.prepare('SELECT count(*) AS n FROM login_codes').get().n, 1);
  const email = db.prepare('SELECT html_body FROM local_mailbox ORDER BY rowid DESC LIMIT 1').get();
  assert.match(email.html_body, new RegExp(second.devCode));
  if (first.devCode !== second.devCode) await assert.rejects(call('verify', {email: 'host@example.com', code: first.devCode}), /Invalid or expired/);
  const response = await call('verify', {email: 'host@example.com', code: second.devCode.slice(0, 3) + ' ' + second.devCode.slice(3)});
  assert.equal(response.status, 200);
  assert.match(response.headers.get('set-cookie'), /HttpOnly/);
  assert.equal((await response.json()).user.email, 'host@example.com');
  await assert.rejects(call('verify', {email: 'host@example.com', code: second.devCode}), /Invalid or expired/);
  assert.equal(db.prepare('SELECT count(*) AS n FROM host_sessions').get().n, 1);
});

test('expired and overlong codes cannot sign in; uninvited addresses do not gain access', async t => {
  const {db, call} = fixture(t);
  const sent = await (await call('request', {email: 'host@example.com'})).json();
  await assert.rejects(call('verify', {email: 'host@example.com', code: sent.devCode + '0'}), /Invalid or expired/);
  db.exec("UPDATE login_codes SET expires_at='2000-01-01T00:00:00.000Z'");
  await assert.rejects(call('verify', {email: 'host@example.com', code: sent.devCode}), /Invalid or expired/);
  const uninvited = await (await call('request', {email: 'unknown@example.com'})).json();
  assert.deepEqual(uninvited, {ok: true, expiresIn: 300, retryAfter: 60});
  await assert.rejects(call('verify', {email: 'unknown@example.com', code: sent.devCode}), /Invalid or expired/);
  assert.equal(db.prepare('SELECT count(*) AS n FROM host_sessions').get().n, 0);
});

test('production sign-in sends styled email without returning the code and removes failed sends', async t => {
  const {db, env, call} = fixture(t);
  env.ENVIRONMENT = 'production';
  env.RESEND_API_KEY = 'test-only';
  env.EMAIL_FROM = 'test@example.com';
  let accepted = true;
  const messages = [];
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    messages.push(JSON.parse(options.body));
    return accepted ? Response.json({id: 'test-delivery'}) : new Response('', {status: 503});
  });
  const sent = await (await call('request', {email: 'host@example.com'})).json();
  assert.equal(sent.devCode, undefined);
  assert.deepEqual(sent, {ok: true, expiresIn: 300, retryAfter: 60});
  assert.match(messages[0].html, /Website beta/);
  assert.deepEqual(messages[0].to, ['host@example.com']);
  const code = messages[0].text.match(/code is (\d{6})/)[1];
  assert.equal((await call('verify', {email: 'host@example.com', code})).status, 200);
  accepted = false;
  await assert.rejects(call('request', {email: 'host@example.com'}), /rejected delivery/);
  assert.equal(db.prepare('SELECT count(*) AS n FROM login_codes').get().n, 0);
});
