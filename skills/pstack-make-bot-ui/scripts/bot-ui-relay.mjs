#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const DEFAULT_PORT = 8787;
export const DEFAULT_TIMEOUT_MS = 8000;
export const LIMITS = Object.freeze({ maxConfigBytes: 100 * 1024, maxActions: 12, maxHeaders: 8, maxPayloadBytes: 1024, maxBodyBytes: 2048, minTimeoutMs: 50, maxTimeoutMs: 30000 });

export class RelayError extends Error {
  constructor(code, message) { super(message); this.name = 'RelayError'; this.code = code; }
}

const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
function keysOnly(value, allowed, name) {
  if (!isRecord(value)) throw new RelayError('INVALID_CONFIG', name + ' must be an object');
  for (const key of Object.keys(value)) if (!allowed.includes(key)) throw new RelayError('INVALID_CONFIG', name + '.' + key + ' is not allowed');
}
function controlFree(value) { return !/[\u0000-\u001f\u007f]/.test(value); }

function payloadBytes(value, depth, name) {
  if (depth > 4) throw new RelayError('INVALID_CONFIG', name + ' is nested too deeply');
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return Buffer.byteLength(JSON.stringify(value));
  if (typeof value === 'number') { if (!Number.isFinite(value)) throw new RelayError('INVALID_CONFIG', name + ' must be finite'); return Buffer.byteLength(JSON.stringify(value)); }
  if (Array.isArray(value)) { if (value.length > 20) throw new RelayError('INVALID_CONFIG', name + ' has too many items'); return 2 + value.reduce((sum, item, i) => sum + payloadBytes(item, depth + 1, name + '[' + i + ']') + (i ? 1 : 0), 0); }
  if (!isRecord(value)) throw new RelayError('INVALID_CONFIG', name + ' is not JSON data');
  const entries = Object.keys(value); if (entries.length > 20) throw new RelayError('INVALID_CONFIG', name + ' has too many fields');
  let bytes = 2;
  for (const [i, key] of entries.entries()) {
    if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new RelayError('INVALID_CONFIG', name + ' has a forbidden key');
    bytes += Buffer.byteLength(JSON.stringify(key)) + 1 + payloadBytes(value[key], depth + 1, name + '.' + key) + (i ? 1 : 0);
  }
  return bytes;
}

const NORMALIZED_CONFIG = Symbol('validated relay config');

export function validateConfig(input) {
  keysOnly(input, ['schemaVersion', 'title', 'receiver', 'actions'], 'config');
  if (input.schemaVersion !== 1) throw new RelayError('INVALID_CONFIG', 'config.schemaVersion must be 1');
  const title = input.title ?? 'Bot actions';
  if (typeof title !== 'string' || title.trim().length < 1 || title.trim().length > 80 || !controlFree(title)) throw new RelayError('INVALID_CONFIG', 'config.title must be plain text of 1-80 characters');
  keysOnly(input.receiver, ['url', 'headers', 'timeoutMs'], 'config.receiver');
  if (typeof input.receiver.url !== 'string' || input.receiver.url.length < 1 || input.receiver.url.length > 2048) throw new RelayError('INVALID_CONFIG', 'config.receiver.url must be a string');
  let url;
  try { url = new URL(input.receiver.url); } catch { throw new RelayError('INVALID_CONFIG', 'config.receiver.url must be an HTTP(S) URL'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.hash) throw new RelayError('INVALID_CONFIG', 'config.receiver.url must be HTTP(S) without embedded credentials or fragment');
  const rawHeaders = input.receiver.headers ?? [];
  if (!Array.isArray(rawHeaders) || rawHeaders.length > LIMITS.maxHeaders) throw new RelayError('INVALID_CONFIG', 'config.receiver.headers must be an array with at most eight entries');
  const seenHeaders = new Set();
  const headers = rawHeaders.map((header, i) => {
    const name = 'config.receiver.headers[' + i + ']'; keysOnly(header, ['name', 'env', 'prefix'], name);
    if (typeof header.name !== 'string' || !/^[A-Za-z0-9-]{1,64}$/.test(header.name)) throw new RelayError('INVALID_CONFIG', name + '.name is not a header name');
    const lower = header.name.toLowerCase();
    if (['host', 'content-length', 'content-type', 'connection', 'transfer-encoding', 'upgrade', 'trailer', 'te', 'expect'].includes(lower) || seenHeaders.has(lower)) throw new RelayError('INVALID_CONFIG', name + '.name is reserved or duplicated');
    seenHeaders.add(lower);
    if (typeof header.env !== 'string' || !/^[A-Za-z_][A-Za-z0-9_]{0,127}$/.test(header.env)) throw new RelayError('INVALID_CONFIG', name + '.env must name an environment variable');
    const prefix = header.prefix ?? '';
    if (typeof prefix !== 'string' || prefix.length > 32 || /[\r\n]/.test(prefix)) throw new RelayError('INVALID_CONFIG', name + '.prefix is invalid');
    return Object.freeze({ name: header.name, env: header.env, prefix });
  });
  const timeoutMs = input.receiver.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  if (!Number.isInteger(timeoutMs) || timeoutMs < LIMITS.minTimeoutMs || timeoutMs > LIMITS.maxTimeoutMs) throw new RelayError('INVALID_CONFIG', 'config.receiver.timeoutMs must be an integer from 50 through 30000');
  if (!Array.isArray(input.actions) || input.actions.length < 1 || input.actions.length > LIMITS.maxActions) throw new RelayError('INVALID_CONFIG', 'config.actions must contain 1-12 fixed actions');
  const ids = new Set();
  const actions = input.actions.map((item, i) => {
    const name = 'config.actions[' + i + ']'; keysOnly(item, ['id', 'label', 'payload'], name);
    if (typeof item.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,31}$/.test(item.id) || ids.has(item.id)) throw new RelayError('INVALID_CONFIG', name + '.id must be a unique lowercase slug');
    ids.add(item.id);
    if (typeof item.label !== 'string' || item.label.trim().length < 1 || item.label.trim().length > 60 || !controlFree(item.label)) throw new RelayError('INVALID_CONFIG', name + '.label must be plain text of 1-60 characters');
    if (!isRecord(item.payload) || Object.keys(item.payload).length === 0) throw new RelayError('INVALID_CONFIG', name + '.payload must be a nonempty JSON object');
    const bytes = payloadBytes(item.payload, 0, name + '.payload');
    if (bytes > LIMITS.maxPayloadBytes) throw new RelayError('INVALID_CONFIG', name + '.payload exceeds 1024 serialized bytes');
    return Object.freeze({ id: item.id, label: item.label.trim(), serialized: JSON.stringify(item.payload), bytes });
  });
  const result = { schemaVersion: 1, title: title.trim(), receiver: Object.freeze({ url: url.href, headers: Object.freeze(headers), timeoutMs }), actions: Object.freeze(actions) };
  Object.defineProperty(result, NORMALIZED_CONFIG, { value: true });
  return Object.freeze(result);
}

export async function loadConfigFile(configPath) {
  if (typeof configPath !== 'string' || !configPath.trim()) throw new RelayError('CONFIG_UNREADABLE', 'a configuration file is required');
  let bytes;
  try { const info = await fs.stat(configPath); if (!info.isFile() || info.size > LIMITS.maxConfigBytes) throw new Error('size'); bytes = await fs.readFile(configPath, 'utf8'); } catch { throw new RelayError('CONFIG_UNREADABLE', 'configuration must be a readable JSON file of at most 100 KiB'); }
  let input; try { input = JSON.parse(bytes); } catch { throw new RelayError('INVALID_CONFIG', 'configuration is not valid JSON'); }
  return validateConfig(input);
}

function escapeHtml(value) { return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]); }
const baseHeaders = Object.freeze({ 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
const style = 'body{font:17px/1.5 system-ui,sans-serif;max-width:38rem;margin:3rem auto;padding:0 1.25rem;color:#172334;background:#f7f0e5}h1{font-size:1.65rem}form{margin:1rem 0}button{font:inherit;font-weight:600;padding:.7rem 1.1rem;border:1px solid #172334;border-radius:.5rem;background:#fff9f1;color:#172334;cursor:pointer}button:focus-visible{outline:3px solid #c9402c;outline-offset:2px}small{color:#4b5563}a{color:#1d4ed8}';
function send(res, status, type, body, extra = {}) {
  const bytes = Buffer.isBuffer(body) ? body : Buffer.from(body); res.writeHead(status, { ...baseHeaders, 'Content-Type': type + '; charset=utf-8', 'Content-Length': String(bytes.length), ...extra }); res.end(bytes);
}
function page(config, token) {
  const buttons = config.actions.map((action) => '<form method="post" action="/actions/' + action.id + '"><input type="hidden" name="_csrf" value="' + token + '"><button type="submit">' + escapeHtml(action.label) + '</button></form>').join('\n');
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml(config.title) + '</title><style>' + style + '</style><h1>' + escapeHtml(config.title) + '</h1><p>Each button sends one fixed, server-configured JSON payload to the configured receiver.</p>' + buttons + '<small>A 200 acceptance confirms the receiver accepted the wake, not that its downstream action succeeded. Failed deliveries are appended to the local queue; there is no automatic retry.</small></html>';
}
function resultPage(title, message) { return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title><style>' + style + '</style><h1>' + title + '</h1><p>' + message + '</p><p><a href="/">Back</a></p></html>'; }

export async function createRelay({ config: input, env = process.env, queuePath, port = DEFAULT_PORT }) {
  const config = input?.[NORMALIZED_CONFIG] === true ? input : validateConfig(input);
  if (typeof queuePath !== 'string' || !queuePath.trim()) throw new RelayError('INVALID_CONFIG', 'a local queue file path is required');
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new RelayError('INVALID_CONFIG', 'port must be from 0 through 65535');
  const state = { origin: null, port: null, queuePath: path.resolve(queuePath) };
  const resolvedHeaders = [];
  for (const header of config.receiver.headers) {
    const raw = env?.[header.env];
    if (typeof raw !== 'string' || raw.length < 1 || raw.length > 4096 || /[\r\n\u0000]/.test(raw)) throw new RelayError('CREDENTIAL_UNAVAILABLE', 'environment variable ' + header.env + ' is missing or is not a single-line value');
    resolvedHeaders.push([header.name, header.prefix + raw]);
  }
  Object.freeze(resolvedHeaders);
  const token = randomBytes(24).toString('base64url');
  const actions = new Map(config.actions.map((action) => [action.id, action]));
  let queueTail = Promise.resolve();
  function queueFailure(serialized) {
    const work = queueTail.then(async () => {
      await fs.mkdir(path.dirname(state.queuePath), { recursive: true, mode: 0o700 });
      const handle = await fs.open(state.queuePath, 'a', 0o600);
      try { await handle.appendFile(serialized + '\n', 'utf8'); await handle.sync(); } finally { await handle.close(); }
    });
    queueTail = work.catch(() => {}); return work;
  }
  function sameToken(candidate) { const a = Buffer.from(token); const b = Buffer.from(candidate); return a.length === b.length && timingSafeEqual(a, b); }
  async function deliver(action) {
    const headers = { 'Content-Type': 'application/json', ...Object.fromEntries(resolvedHeaders) };
    try {
      const response = await fetch(config.receiver.url, { method: 'POST', headers, body: action.serialized, redirect: 'error', signal: AbortSignal.timeout(config.receiver.timeoutMs) });
      try { await response.body?.cancel(); } catch {}
      return response.status === 200 ? { accepted: true } : { accepted: false, code: 'receiver-rejected' };
    } catch (error) { return { accepted: false, code: error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'receiver-timeout' : 'receiver-unreachable' }; }
  }
  async function handle(req, res) {
    const originHost = '127.0.0.1:' + state.port;
    if (req.headers.host !== originHost) { send(res, 403, 'text/plain', 'Forbidden\n'); return; }
    if (own(req.headers, 'origin') && req.headers.origin !== state.origin) { send(res, 403, 'text/plain', 'Forbidden\n'); return; }
    let pathname; try { pathname = new URL(req.url, state.origin).pathname; } catch { send(res, 400, 'text/plain', 'Bad request\n'); return; }
    if (req.url !== pathname) { send(res, 404, 'text/plain', 'Not found\n'); return; }
    if (req.method === 'GET' && req.url === '/' ) { send(res, 200, 'text/html', page(config, token)); return; }
    if (req.method === 'GET' && req.url === '/healthz') { send(res, 200, 'application/json', JSON.stringify({ ok: true }) + '\n'); return; }
    const match = pathname.match(/^\/actions\/([a-z0-9][a-z0-9-]{0,31})$/);
    if (!match) { if (['GET','POST'].includes(req.method)) send(res, 404, 'text/plain', 'Not found\n'); else send(res, 405, 'text/plain', 'Method not allowed\n', { Allow: 'GET' }); return; }
    if (req.method !== 'POST') { send(res, 405, 'text/plain', 'Method not allowed\n', { Allow: 'POST' }); return; }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') { send(res, 415, 'text/plain', 'Unsupported media type\n'); return; }
    let size = 0; const chunks = [];
    try { for await (const chunk of req) { size += chunk.length; if (size > LIMITS.maxBodyBytes) { send(res, 413, 'text/plain', 'Request too large\n'); return; } chunks.push(chunk); } } catch { send(res, 400, 'text/plain', 'Bad request\n'); return; }
    const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
    if (form.getAll('_csrf').length !== 1 || [...form.keys()].some((key) => key !== '_csrf') || !sameToken(form.get('_csrf') ?? '')) { send(res, 403, 'text/plain', 'Forbidden\n'); return; }
    const action = actions.get(match[1]);
    if (!action) { send(res, 404, 'text/plain', 'Not found\n'); return; }
    let outcome; try { outcome = await deliver(action); } catch { outcome = { accepted: false, code: 'receiver-unreachable' }; }
    if (outcome.accepted) { send(res, 200, 'text/html', resultPage('Wake accepted', 'The receiver accepted this wake request. This does not confirm that the downstream action succeeded.')); return; }
    try { await queueFailure(action.serialized); } catch { send(res, 500, 'text/html', resultPage('Delivery not confirmed', 'The receiver did not accept the wake, and the local queue write also failed. The action may not have been sent.')); return; }
    send(res, 502, 'text/html', resultPage('Delivery not confirmed', 'The receiver did not confirm acceptance. The same configured JSON payload was appended to the local queue; there is no automatic retry.'));
  }
  const server = http.createServer((req, res) => { handle(req, res).catch(() => { if (!res.headersSent) send(res, 500, 'text/plain', 'Internal error\n'); else res.destroy(); }); });
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', () => { const address = server.address(); state.port = address.port; state.origin = 'http://127.0.0.1:' + address.port; resolve(); }); });
  } catch (error) { throw new RelayError('LISTEN_FAILED', 'cannot listen on loopback 127.0.0.1' + (error?.code ? ' (' + error.code + ')' : '')); }
  async function close() { await new Promise((resolve, reject) => { server.close((error) => error ? reject(error) : resolve()); server.closeAllConnections?.(); }); await queueTail; }
  return Object.freeze({ server, origin: state.origin, port: state.port, queuePath: state.queuePath, actionIds: Object.freeze([...actions.keys()]), close });
}

export const usage = [
  'Usage: node bot-ui-relay.mjs --config <config.json> --queue <failed.jsonl> [--port <1-65535>]',
  '',
  'Serves fixed action buttons on http://127.0.0.1:<port> and forwards each click once',
  'to the configured receiver. Provider credentials come only from named environment variables.',
  'Default port: 8787. Loopback only. The queue file stores failed outbound JSON payloads, not credentials.',
  'No automatic retries; no Cursor/Grok routine is created and no DSH wake is claimed.'
].join('\n');

async function main(args) {
  if (args.includes('--help') || args.includes('-h')) { console.log(usage); return; }
  const options = {};
  for (let i = 0; i < args.length; i += 2) { const key = args[i]; const value = args[i + 1]; if (!['--config', '--queue', '--port'].includes(key) || value === undefined || own(options, key)) throw new RelayError('USAGE', 'invalid or duplicate option; run with --help'); options[key] = value; }
  if (!options['--config'] || !options['--queue']) throw new RelayError('USAGE', '--config and --queue are required; run with --help');
  let port = DEFAULT_PORT; if (options['--port'] !== undefined) { if (!/^\d+$/.test(options['--port']) || Number(options['--port']) < 1 || Number(options['--port']) > 65535) throw new RelayError('USAGE', '--port must be from 1 through 65535'); port = Number(options['--port']); }
  const config = await loadConfigFile(options['--config']);
  const relay = await createRelay({ config, env: process.env, queuePath: options['--queue'], port });
  console.log('Bot UI relay listening at ' + relay.origin);
  console.log('Fixed actions: ' + relay.actionIds.join(', '));
  console.log('Press Ctrl+C to stop. Failed deliveries queue at the configured local file.');
  let stopping = false; const stop = async () => { if (stopping) return; stopping = true; try { await relay.close(); } finally { process.exitCode = 0; } };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => { console.error('bot-ui-relay: ' + (error instanceof RelayError ? error.code + ': ' + error.message : 'unexpected failure')); process.exitCode = error instanceof RelayError && error.code === 'USAGE' ? 2 : 1; });
}
