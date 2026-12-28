import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { validateConfig, loadConfigFile, createRelay as createRelayOnPort, RelayError, LIMITS, DEFAULT_PORT } from '../skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs';

const scriptPath = fileURLToPath(new URL('../skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs', import.meta.url));
const work = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-bot-ui-'));
test.after(async () => { await fs.rm(work, { recursive: true, force: true }); });
let sequence = 0;
const fixturePath = (name) => path.join(work, String(sequence++), name);
const ENV = Object.freeze({ TEST_WAKE_TOKEN: 'fixture-wake-value-not-real', TEST_AUTOMATION_KEY: 'fixture-automation-value-not-real' });
const TRIAGE = Object.freeze({ event: 'triage-request', repository: 'KingDariaDu/dbstack', report: 123 });
const REPRODUCE = Object.freeze({ event: 'reproduce-request', issue: 456 });
// Node/WHATWG fetch rejects some ports even on loopback. Ephemeral test servers can land on one;
// retry those test fixtures only, so the suite never flakes on a browser-forbidden port number.
const FETCH_BLOCKED_EPHEMERAL_PORTS = new Set([1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6697, 10080]);
async function createRelay(options) {
  if (options.port !== 0) return createRelayOnPort(options);
  for (let attempt = 0; attempt < 20; attempt++) {
    const relay = await createRelayOnPort(options);
    if (!FETCH_BLOCKED_EPHEMERAL_PORTS.has(relay.port)) return relay;
    await relay.close();
  }
  throw new Error('could not obtain a fetch-compatible ephemeral test port');
}

async function listen(server) {
  for (let attempt = 0; attempt < 20; attempt++) {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const port = server.address().port;
    if (!FETCH_BLOCKED_EPHEMERAL_PORTS.has(port)) return port;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
  throw new Error('could not obtain a fetch-compatible ephemeral test port');
}
async function closeServer(server) {
  await new Promise((resolve) => { server.close(() => resolve()); server.closeAllConnections?.(); });
}
async function freePort() {
  const server = http.createServer();
  const port = await listen(server);
  await closeServer(server);
  return port;
}
function baseConfig(url = 'https://example.invalid/wake') {
  return {
    schemaVersion: 1,
    title: 'Issue bot actions',
    receiver: {
      url,
      headers: [
        { name: 'Authorization', env: 'TEST_WAKE_TOKEN', prefix: 'Bearer ' },
        { name: 'X-Automation-Key', env: 'TEST_AUTOMATION_KEY' }
      ],
      timeoutMs: 500
    },
    actions: [
      { id: 'triage', label: 'Request triage', payload: { ...TRIAGE } },
      { id: 'reproduce', label: 'Reproduce <report>', payload: { ...REPRODUCE } }
    ]
  };
}
async function startReceiver(behavior) {
  const hits = [];
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const hit = { method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(chunks).toString('utf8') };
      hits.push(hit);
      const reply = typeof behavior === 'function' ? behavior(hit, hits.length) : behavior;
      if (reply === 'hold') return;
      res.writeHead(reply, reply === 302 ? { Location: '/redirect-target-must-not-be-followed' } : { 'Content-Type': 'text/plain' });
      res.end('fixture receiver response');
    });
  });
  const origin = 'http://127.0.0.1:' + await listen(server);
  let closed = false;
  return {
    origin, url: origin + '/wake', hits,
    close: async () => { if (closed) return; closed = true; await closeServer(server); }
  };
}
function csrfFrom(html) {
  const matches = [...html.matchAll(/name="_csrf" value="([^"]+)"/g)];
  assert.equal(matches.length, 2, 'page should contain one token per fixed action');
  assert.equal(matches[0][1], matches[1][1]);
  assert.ok(matches[0][1].length >= 32);
  return matches[0][1];
}
async function click(relay, actionId, token, options = {}) {
  const body = options.body ?? (token === null ? '' : new URLSearchParams({ _csrf: token }).toString());
  return fetch(relay.origin + '/actions/' + actionId, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...(options.headers ?? {}) },
    body, redirect: 'manual'
  });
}
function rawRequest(relay, { method = 'GET', target = '/healthz', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: relay.port, path: target, method, headers }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const invalid = (candidate, pattern) => assert.throws(() => validateConfig(candidate), (error) => {
  assert.ok(error instanceof RelayError);
  assert.equal(error.code, 'INVALID_CONFIG');
  if (pattern) assert.match(error.message, pattern);
  return true;
});

test('fixed-action page and accepted wake: literal JSON, env-only headers, no credential exposure', async () => {
  const receiver = await startReceiver(200);
  const queuePath = fixturePath('nested/failed.jsonl');
  const config = baseConfig(receiver.url);
  config.title = 'Issue & <review> relay';
  const relay = await createRelay({ config, env: ENV, queuePath, port: 0 });
  try {
    assert.equal(relay.origin, 'http://127.0.0.1:' + relay.port);
    assert.equal(relay.server.address().address, '127.0.0.1');
    const pageResponse = await fetch(relay.origin + '/');
    assert.equal(pageResponse.status, 200);
    assert.match(pageResponse.headers.get('content-type'), /^text\/html; charset=utf-8$/);
    assert.equal(pageResponse.headers.get('cache-control'), 'no-store');
    assert.equal(pageResponse.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(pageResponse.headers.get('x-frame-options'), 'DENY');
    assert.equal(pageResponse.headers.get('referrer-policy'), 'no-referrer');
    assert.match(pageResponse.headers.get('content-security-policy'), /default-src 'none'/);
    assert.match(pageResponse.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    const html = await pageResponse.text();
    assert.ok(html.includes('Issue &amp; &lt;review&gt; relay'));
    assert.ok(html.includes('Reproduce &lt;report&gt;'));
    assert.ok(html.includes('action="/actions/triage"'));
    assert.ok(html.includes('action="/actions/reproduce"'));
    assert.ok(!html.includes('<script'));
    assert.ok(!html.includes('<img'));
    assert.ok(!html.includes(ENV.TEST_WAKE_TOKEN));
    assert.ok(!html.includes(ENV.TEST_AUTOMATION_KEY));
    assert.ok(!html.includes('TEST_WAKE_TOKEN'));
    const token = csrfFrom(html);
    const response = await click(relay, 'triage', token, { headers: { Origin: relay.origin } });
    assert.equal(response.status, 200);
    const result = await response.text();
    assert.match(result, /Wake accepted/);
    assert.match(result, /does not confirm that the downstream action succeeded/);
    assert.ok(!result.includes(ENV.TEST_WAKE_TOKEN));
    assert.equal(receiver.hits.length, 1);
    const hit = receiver.hits[0];
    assert.equal(hit.method, 'POST');
    assert.equal(hit.url, '/wake');
    assert.equal(hit.body, JSON.stringify(TRIAGE));
    assert.equal(hit.headers.authorization, 'Bearer ' + ENV.TEST_WAKE_TOKEN);
    assert.equal(hit.headers['x-automation-key'], ENV.TEST_AUTOMATION_KEY);
    assert.equal(hit.headers['content-type'], 'application/json');
    await assert.rejects(fs.access(queuePath), (error) => error.code === 'ENOENT');
  } finally { await relay.close(); await receiver.close(); }
});

test('configuration is strict data: no plaintext credential fields, unknown keys, prototype payload keys or oversized actions', async () => {
  let bad = baseConfig(); bad.schemaVersion = 2; invalid(bad, /schemaVersion/);
  bad = baseConfig(); bad.extra = 'x'; invalid(bad, /config\.extra is not allowed/);
  invalid(null, /must be an object/);
  bad = baseConfig(); bad.title = 'line\nbreak'; invalid(bad, /title/);
  bad = baseConfig(); bad.receiver.headers[0].value = 'SHOULD_NOT_LEAK'; invalid(bad, /headers\[0\]\.value is not allowed/);
  bad = baseConfig(); bad.receiver.url = 'ftp://example.invalid/wake'; invalid(bad, /HTTP\(S\)/);
  bad = baseConfig(); bad.receiver.url = 'https://user:SHOULD_NOT_LEAK@example.invalid/wake';
  assert.throws(() => validateConfig(bad), (error) => { assert.ok(!error.message.includes('SHOULD_NOT_LEAK')); return error.code === 'INVALID_CONFIG'; });
  bad = baseConfig(); bad.receiver.url = 'https://example.invalid/wake#fragment'; invalid(bad, /fragment/);
  bad = baseConfig(); bad.receiver.headers.push({ name: 'authorization', env: 'OTHER_TOKEN' }); invalid(bad, /reserved or duplicated/);
  bad = baseConfig(); bad.receiver.headers = [{ name: 'Content-Type', env: 'OTHER_TOKEN' }]; invalid(bad, /reserved or duplicated/);
  bad = baseConfig(); bad.receiver.headers = [{ name: 'X-Key', env: 'not-an-env' }]; invalid(bad, /must name an environment variable/);
  bad = baseConfig(); bad.receiver.headers = [{ name: 'X-Key', env: 'OTHER_TOKEN', prefix: 'a\r\nb' }]; invalid(bad, /prefix is invalid/);
  bad = baseConfig(); bad.receiver.timeoutMs = 49; invalid(bad, /timeoutMs/);
  bad = baseConfig(); bad.actions.push({ ...bad.actions[0] }); invalid(bad, /unique lowercase slug/);
  bad = baseConfig(); bad.actions[0].id = 'Triage!'; invalid(bad, /unique lowercase slug/);
  bad = baseConfig(); bad.actions[0].label = 'a\nb'; invalid(bad, /label/);
  bad = baseConfig(); bad.actions[0].payload = {}; invalid(bad, /nonempty JSON object/);
  bad = baseConfig(); bad.actions[0].payload = { text: 'x'.repeat(LIMITS.maxPayloadBytes) }; invalid(bad, /exceeds 1024 serialized bytes/);
  bad = baseConfig(); bad.actions[0].payload = { value: Infinity }; invalid(bad, /finite/);
  bad = baseConfig(); bad.actions[0].payload = JSON.parse('{"__proto__":{"polluted":true}}'); invalid(bad, /forbidden key/);
  bad = baseConfig(); bad.actions = Array.from({ length: LIMITS.maxActions + 1 }, (_, i) => ({ id: 'a' + i, label: 'A', payload: { i } })); invalid(bad, /1-12 fixed actions/);
  const candidate = JSON.parse(JSON.stringify(baseConfig()));
  candidate.actions[0].payload = { message: '{{no template substitution}}', nested: [true, null, 7.5] };
  const normalized = validateConfig(candidate);
  assert.equal(normalized.actions[0].serialized, JSON.stringify(candidate.actions[0].payload));
  assert.equal(validateConfig(baseConfig()).receiver.timeoutMs, 500);
  const plain = baseConfig(); delete plain.receiver.timeoutMs; delete plain.title; delete plain.receiver.headers;
  assert.equal(validateConfig(plain).receiver.timeoutMs, 8000);
  for (const env of [{}, { TEST_WAKE_TOKEN: '', TEST_AUTOMATION_KEY: 'x' }, { TEST_WAKE_TOKEN: 'abc\r\ndef', TEST_AUTOMATION_KEY: 'x' }]) {
    await assert.rejects(createRelay({ config: baseConfig(), env, queuePath: fixturePath('q.jsonl'), port: 0 }), (error) => {
      assert.equal(error.code, 'CREDENTIAL_UNAVAILABLE');
      assert.match(error.message, /TEST_WAKE_TOKEN/);
      assert.ok(!error.message.includes(ENV.TEST_WAKE_TOKEN));
      return true;
    });
  }
  const malformed = fixturePath('malformed.json');
  await fs.mkdir(path.dirname(malformed), { recursive: true });
  await fs.writeFile(malformed, '{"secret":"SHOULD_NOT_LEAK"');
  await assert.rejects(loadConfigFile(malformed), (error) => { assert.equal(error.code, 'INVALID_CONFIG'); assert.ok(!error.message.includes('SHOULD_NOT_LEAK')); return true; });
  const good = fixturePath('config.json');
  await fs.mkdir(path.dirname(good), { recursive: true });
  await fs.writeFile(good, JSON.stringify(baseConfig()));
  assert.equal((await loadConfigFile(good)).actions[1].serialized, JSON.stringify(REPRODUCE));
  await assert.rejects(loadConfigFile(path.dirname(good)), (error) => error.code === 'CONFIG_UNREADABLE');
});

test('one request, one outbound attempt: only 200 is accepted; failures are queued without retry; timeout and unreachable are confirmed only locally', async () => {
  let replies;
  const receiver = await startReceiver((hit, count) => replies[count - 1]);
  replies = [200, 503, 302, 204, 'hold', 'hold'];
  const config = baseConfig(receiver.url);
  const queuePath = fixturePath('state/failed.jsonl');
  let relay = await createRelay({ config, env: ENV, queuePath, port: 0 });
  let receiverClosed = false;
  try {
    let token = csrfFrom(await (await fetch(relay.origin + '/')).text());
    let response = await click(relay, 'triage', token);
    assert.equal(response.status, 200);
    await response.text();
    assert.equal(receiver.hits.length, 1);
    await assert.rejects(fs.access(queuePath), (error) => error.code === 'ENOENT');

    response = await click(relay, 'triage', token);
    assert.equal(response.status, 502);
    assert.match(await response.text(), /Delivery not confirmed/);
    assert.equal(receiver.hits.length, 2);
    assert.equal(receiver.hits[1].body, JSON.stringify(TRIAGE));
    assert.deepEqual((await fs.readFile(queuePath, 'utf8')).trimEnd().split('\n'), [JSON.stringify(TRIAGE)]);

    response = await click(relay, 'triage', token);
    assert.equal(response.status, 502);
    assert.match(await response.text(), /same configured JSON payload was appended to the local queue/);
    assert.equal(receiver.hits.length, 3, 'a redirect must not be followed or treated as acceptance');
    assert.equal(receiver.hits.some((hit) => hit.url === '/redirect-target-must-not-be-followed'), false);

    response = await click(relay, 'reproduce', token);
    assert.equal(response.status, 502);
    assert.match(await response.text(), /Delivery not confirmed/);
    assert.equal(receiver.hits.length, 4);
    assert.equal(receiver.hits[3].body, JSON.stringify(REPRODUCE));
    let lines = (await fs.readFile(queuePath, 'utf8')).trimEnd().split('\n');
    assert.deepEqual(lines, [JSON.stringify(TRIAGE), JSON.stringify(TRIAGE), JSON.stringify(REPRODUCE)]);
    await relay.close();

    const timedConfig = baseConfig(receiver.url); timedConfig.receiver.timeoutMs = 50;
    relay = await createRelay({ config: timedConfig, env: ENV, queuePath, port: 0 });
    const stale = await click(relay, 'triage', token);
    assert.equal(stale.status, 403); await stale.text();
    assert.equal(receiver.hits.length, 4, 'a token from the previous relay instance must not authorize a new instance');
    token = csrfFrom(await (await fetch(relay.origin + '/')).text());
    const started = Date.now();
    response = await click(relay, 'triage', token);
    const elapsed = Date.now() - started;
    assert.equal(response.status, 502);
    assert.match(await response.text(), /Delivery not confirmed/);
    assert.ok(elapsed >= 35 && elapsed < 3000, 'measured timeout wait: ' + elapsed + 'ms');
    assert.equal(receiver.hits.length, 5);
    await wait(120);
    assert.equal(receiver.hits.length, 5, 'no background retry after a timed-out attempt');
    await receiver.close(); receiverClosed = true;

    response = await click(relay, 'reproduce', token);
    assert.equal(response.status, 502);
    assert.match(await response.text(), /Delivery not confirmed/);
    await relay.close();
    lines = (await fs.readFile(queuePath, 'utf8')).trimEnd().split('\n');
    assert.deepEqual(lines, [JSON.stringify(TRIAGE), JSON.stringify(TRIAGE), JSON.stringify(REPRODUCE), JSON.stringify(TRIAGE), JSON.stringify(REPRODUCE)]);
    const rawQueue = await fs.readFile(queuePath, 'utf8');
    assert.ok(!rawQueue.includes(ENV.TEST_WAKE_TOKEN));
    assert.ok(!rawQueue.includes(ENV.TEST_AUTOMATION_KEY));

    const unwritable = fixturePath('existing-directory');
    await fs.mkdir(unwritable, { recursive: true });
    relay = await createRelay({ config: timedConfig, env: ENV, queuePath: unwritable, port: 0 });
    token = csrfFrom(await (await fetch(relay.origin + '/')).text());
    response = await click(relay, 'triage', token);
    assert.equal(response.status, 500);
    assert.match(await response.text(), /local queue write also failed/);
  } finally { await relay.close(); if (!receiverClosed) await receiver.close(); }
});

test('loopback browser boundary: Host and Origin gates, CSRF form exactly one action, no generic proxy, bounded body', async () => {
  const receiver = await startReceiver(200);
  const relay = await createRelay({ config: baseConfig(receiver.url), env: ENV, queuePath: fixturePath('queue.jsonl'), port: 0 });
  try {
    assert.equal(relay.server.address().family, 'IPv4');
    let got = await rawRequest(relay, { headers: { Host: 'evil.example' } });
    assert.equal(got.status, 403);
    got = await rawRequest(relay, { headers: { Host: '127.0.0.1:' + relay.port, Origin: 'https://evil.example' } });
    assert.equal(got.status, 403);
    got = await rawRequest(relay, { headers: { Host: '127.0.0.1:' + relay.port, Origin: relay.origin } });
    assert.equal(got.status, 200);
    assert.deepEqual(JSON.parse(got.body), { ok: true });
    const token = csrfFrom(await (await fetch(relay.origin + '/')).text());

    const blocked = [
      await click(relay, 'triage', token, { headers: { Origin: 'https://evil.example' } }),
      await click(relay, 'triage', null),
      await click(relay, 'triage', 'x'.repeat(token.length)),
      await click(relay, 'triage', token, { body: '_csrf=' + token + '&_csrf=' + token }),
      await click(relay, 'triage', token, { body: '_csrf=' + token + '&payload=' + encodeURIComponent('{"event":"other"}') }),
      await click(relay, 'triage', token, { headers: { 'Content-Type': 'application/json' } }),
      await click(relay, 'triage', token, { headers: { 'Content-Type': 'text/plain' } })
    ];
    assert.deepEqual(blocked.map((response) => response.status), [403, 403, 403, 403, 403, 415, 415]);
    for (const response of blocked) await response.text();
    assert.equal(receiver.hits.length, 0);

    got = await rawRequest(relay, { target: '/actions/triage' });
    assert.equal(got.status, 405);
    assert.equal(got.headers.allow, 'POST');
    got = await rawRequest(relay, { method: 'POST', target: '/actions/unknown', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength('_csrf=' + token) }, body: '_csrf=' + token });
    assert.equal(got.status, 404);
    got = await rawRequest(relay, { method: 'POST', target: '/', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': 0 }, body: '' });
    assert.equal(got.status, 404);
    got = await rawRequest(relay, { target: '/actions/triage?next=https://evil.example' });
    assert.equal(got.status, 404);
    assert.equal(receiver.hits.length, 0);

    const oversized = '_csrf=' + token + '&pad=' + 'x'.repeat(LIMITS.maxBodyBytes + 20);
    got = await rawRequest(relay, { method: 'POST', target: '/actions/triage', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(oversized) }, body: oversized });
    assert.equal(got.status, 413);
    assert.equal(receiver.hits.length, 0);

    const accepted = await click(relay, 'triage', token, { headers: { Origin: relay.origin } });
    assert.equal(accepted.status, 200);
    await accepted.text();
    assert.equal(receiver.hits.length, 1);
    assert.equal(receiver.hits[0].body, JSON.stringify(TRIAGE));
    assert.equal(DEFAULT_PORT, 8787);
  } finally { await relay.close(); await receiver.close(); }
});

test('CLI: help, generic failure diagnostics, and a real spawned loopback relay click', async () => {
  let result = spawnSync(process.execPath, [scriptPath, '--help'], { encoding: 'utf8', timeout: 5000 });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: node bot-ui-relay\.mjs --config/);
  result = spawnSync(process.execPath, [scriptPath], { encoding: 'utf8', timeout: 5000 });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /USAGE/);
  const malformed = fixturePath('cli-malformed.json');
  await fs.mkdir(path.dirname(malformed), { recursive: true });
  await fs.writeFile(malformed, '{"credential":"SHOULD_NOT_LEAK"');
  result = spawnSync(process.execPath, [scriptPath, '--config', malformed, '--queue', fixturePath('q.jsonl')], { encoding: 'utf8', timeout: 5000 });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /INVALID_CONFIG/);
  assert.ok(!result.stderr.includes('SHOULD_NOT_LEAK'));

  const receiver = await startReceiver(200);
  const config = baseConfig(receiver.url);
  const configPath = fixturePath('cli-config.json');
  await fs.mkdir(path.dirname(configPath), { recursive: true });
  await fs.writeFile(configPath, JSON.stringify(config));
  const port = await freePort();
  const child = spawn(process.execPath, [scriptPath, '--config', configPath, '--queue', fixturePath('cli-queue.jsonl'), '--port', String(port)], { env: { ...process.env, ...ENV }, stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '';
  child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8');
  child.stdout.on('data', (chunk) => { stdout += chunk; });
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  let exit = null;
  child.once('exit', (code) => { exit = code ?? -1; });
  try {
    const deadline = Date.now() + 5000;
    while (!stdout.includes('listening at') && exit === null && Date.now() < deadline) await wait(25);
    assert.ok(stdout.includes('listening at http://127.0.0.1:' + port), 'child did not report listening; stderr=' + stderr + ' stdout=' + stdout);
    assert.ok(!stdout.includes(ENV.TEST_WAKE_TOKEN));
    assert.equal(stderr, '');
    const relay = { origin: 'http://127.0.0.1:' + port };
    const response = await fetch(relay.origin + '/');
    assert.equal(response.status, 200);
    const token = csrfFrom(await response.text());
    const accepted = await click(relay, 'triage', token);
    assert.equal(accepted.status, 200);
    await accepted.text();
    assert.equal(receiver.hits.length, 1);
    assert.equal(receiver.hits[0].body, JSON.stringify(TRIAGE));
    assert.equal(receiver.hits[0].headers.authorization, 'Bearer ' + ENV.TEST_WAKE_TOKEN);
  } finally {
    if (exit === null) {
      child.kill();
      await Promise.race([new Promise((resolve) => child.once('exit', resolve)), wait(3000)]);
    }
    await receiver.close();
  }
});

test('bundled example config is valid and inert, and the skill keeps its partial boundary visible', async () => {
  const example = JSON.parse(await fs.readFile(new URL('../skills/pstack-make-bot-ui/examples/relay-config.example.json', import.meta.url), 'utf8'));
  const config = validateConfig(example);
  assert.equal(config.receiver.url, 'https://bot.example.invalid/wake');
  assert.deepEqual(config.receiver.headers.map((header) => header.env), ['BOT_UI_WAKE_TOKEN', 'BOT_UI_AUTOMATION_KEY']);
  assert.equal(config.receiver.headers[0].prefix, 'Bearer ');
  assert.equal(config.receiver.headers[1].prefix, '');
  assert.deepEqual(config.actions.map((action) => action.id), ['triage', 'reproduce']);
  assert.deepEqual(JSON.parse(config.actions[0].serialized), example.actions[0].payload);
  assert.ok(Object.keys(example.receiver.headers[0]).every((key) => key !== 'value' && key !== 'secret'));
  const skill = await fs.readFile(new URL('../skills/pstack-make-bot-ui/SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /Bundled loopback relay \(v1\.7; still a partial adaptation\)/);
  assert.ok(skill.includes('scripts/bot-ui-relay.mjs'));
  assert.ok(skill.includes('examples/relay-config.example.json'));
  assert.ok(skill.includes('../../tests/bot-ui-relay.test.mjs'));
  assert.ok(skill.includes('do not provide the Cursor-equivalent routine-creation update'));
  assert.ok(skill.includes('Optional official IM route'));
  assert.ok(skill.includes('It never retries automatically.'));
  assert.ok(!skill.includes('../../../tests/bot-ui-relay.test.mjs'));
  const coverage = JSON.parse(await fs.readFile(new URL('../coverage.json', import.meta.url), 'utf8'));
  const item = coverage.items.find((entry) => entry.id === 'skill:make-bot-ui');
  const last = item.verification.at(-1);
  const relayEvidence = item.verification.find((entry) => entry.kind === 'node-local-bot-ui-relay-behavior');
  assert.equal(item.status, 'partial-adaptation');
  assert.equal(item.upgradedIn, undefined);
  assert.equal(relayEvidence.release, 'v1.7.0');
  assert.equal(relayEvidence.test, 'tests/bot-ui-relay.test.mjs');
  assert.match(relayEvidence.result, /^6\/6 focused tests pass/);
  assert.equal(last.kind, 'dsh-native-im-connector-availability');
  assert.equal(last.release, 'v1.8.0');
  assert.equal(last.test, 'tests/bot-ui-native-im.test.mjs');
  assert.match(last.result, /platforms qq and lark/);
  assert.match(last.result, /service discovery only/);
  assert.match(item.residual, /user-started local relay/);
  assert.match(item.residual, /cannot create or wake a routine/);
  assert.match(item.residual, /no bots provisioned/);
  assert.equal(coverage.summary.verifiedAdaptations, 61);
  assert.equal(coverage.summary.partiallyAdapted, 2);
  assert.equal(coverage.reconciliation.release, 'v1.14.0');
});
