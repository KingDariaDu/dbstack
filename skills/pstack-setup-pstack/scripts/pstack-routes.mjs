#!/usr/bin/env node
// Deterministic DSH adapter for setup-pstack. No network or model calls.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export const ROLES = [
  'feature, refactoring', 'bug-fix', 'perf-issue', 'hillclimb',
  'judgment and prose', 'arena runners', 'arena cross-judge pool',
  'swarm workers', 'interrogate reviewers',
];
const POOL_ROLES = new Set(['arena runners', 'arena cross-judge pool', 'interrogate reviewers']);
const BUDGETS = new Set(['large', 'medium', 'small']);
const BEGIN = '<!-- dbstack:pstack-routes:begin -->';
const END = '<!-- dbstack:pstack-routes:end -->';
const CONFIG_NAME = 'pstack-routes.json';

class UserError extends Error {}
const fail = (message) => { throw new UserError(message); };
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (v, allowed, label) => {
  for (const key of Object.keys(v)) if (!allowed.includes(key)) fail(`${label}: unknown field ${JSON.stringify(key)}`);
};

export function validateCatalog(catalog) {
  if (!plain(catalog)) fail('catalog must be a JSON object');
  onlyKeys(catalog, ['source', 'capturedAt', 'providers'], 'catalog');
  if (catalog.source !== 'list_subagent_models') fail('catalog.source must be "list_subagent_models"');
  if (typeof catalog.capturedAt !== 'string' || !Number.isFinite(Date.parse(catalog.capturedAt))) fail('catalog.capturedAt must be an ISO timestamp');
  if (!Array.isArray(catalog.providers)) fail('catalog.providers must be an array');
  const result = new Map();
  for (const [pi, provider] of catalog.providers.entries()) {
    if (!plain(provider)) fail(`catalog.providers[${pi}] must be an object`);
    onlyKeys(provider, ['id', 'name', 'models'], `catalog.providers[${pi}]`);
    if (typeof provider.id !== 'string' || !provider.id.trim() || provider.id !== provider.id.trim()) fail(`catalog.providers[${pi}].id must be a nonempty trimmed string`);
    if (result.has(provider.id)) fail(`catalog has duplicate provider ${provider.id}`);
    if (!Array.isArray(provider.models)) fail(`provider ${provider.id} must have a models array`);
    const models = new Map();
    for (const [mi, model] of provider.models.entries()) {
      if (!plain(model)) fail(`provider ${provider.id}: model ${mi} must be an object`);
      onlyKeys(model, ['id', 'name', 'efforts', 'defaultEffort'], `provider ${provider.id} model ${mi}`);
      if (typeof model.id !== 'string' || !model.id.trim() || model.id !== model.id.trim()) fail(`provider ${provider.id}: model id must be a nonempty trimmed string`);
      if (models.has(model.id)) fail(`provider ${provider.id} has duplicate model ${model.id}`);
      if (!Array.isArray(model.efforts) || !model.efforts.length || model.efforts.some((x) => typeof x !== 'string' || !x.trim() || x !== x.trim())) fail(`provider ${provider.id} model ${model.id}: efforts must be nonempty trimmed strings`);
      if (new Set(model.efforts).size !== model.efforts.length) fail(`provider ${provider.id} model ${model.id}: duplicate effort`);
      if (model.defaultEffort !== undefined && !model.efforts.includes(model.defaultEffort)) fail(`provider ${provider.id} model ${model.id}: defaultEffort is not advertised`);
      models.set(model.id, new Set(model.efforts));
    }
    result.set(provider.id, models);
  }
  return result;
}

function normalizeRoute(route, role, index, advertised) {
  const where = `${role}[${index}]`;
  if (typeof route === 'string') {
    if (route === 'auto' || route === 'inherit-parent') return 'inherit-parent';
    fail(`${where}: string route ${JSON.stringify(route)} is not a DSH provider/model; pass an advertised route object from list_subagent_models`);
  }
  if (!plain(route)) fail(`${where}: route must be "inherit-parent" or a provider/model/reasoning_effort object`);
  onlyKeys(route, ['provider', 'model', 'reasoning_effort'], where);
  for (const key of ['provider', 'model', 'reasoning_effort']) {
    if (typeof route[key] !== 'string' || !route[key].trim() || route[key] !== route[key].trim()) fail(`${where}.${key} must be a nonempty trimmed string`);
  }
  if (advertised !== undefined) {
    const models = advertised.get(route.provider);
    if (!models) fail(`${where}: provider ${route.provider} was not advertised by list_subagent_models`);
    const efforts = models.get(route.model);
    if (!efforts) fail(`${where}: model ${route.provider}/${route.model} was not advertised by list_subagent_models`);
    if (!efforts.has(route.reasoning_effort)) fail(`${where}: reasoning_effort ${route.reasoning_effort} was not advertised for ${route.provider}/${route.model}`);
  }
  return { provider: route.provider, model: route.model, reasoning_effort: route.reasoning_effort };
}

export function normalizeConfig(input, catalog, requireCatalog = true) {
  if (!plain(input)) fail('approved config must be a JSON object');
  onlyKeys(input, ['schemaVersion', 'budget', 'routes'], 'approved config');
  if (input.schemaVersion !== 1) fail('approved config.schemaVersion must be 1');
  if (!BUDGETS.has(input.budget)) fail('approved config.budget must be large, medium or small');
  if (!plain(input.routes)) fail('approved config.routes must be an object');
  onlyKeys(input.routes, ROLES, 'approved config.routes');
  const advertised = requireCatalog ? validateCatalog(catalog) : undefined;
  const routes = {};
  for (const role of ROLES) {
    if (!Object.hasOwn(input.routes, role)) fail(`approved config is missing role ${JSON.stringify(role)}; choose an explicit route or inherit-parent`);
    const source = input.routes[role];
    const list = Array.isArray(source) ? source : [source];
    if (!list.length) fail(`${role}: route list must not be empty`);
    if (!POOL_ROLES.has(role) && list.length !== 1) fail(`${role}: this role takes exactly one route`);
    const values = list.map((route, i) => normalizeRoute(route, role, i, advertised));
    const keys = values.map((v) => typeof v === 'string' ? v : `${v.provider}\u0000${v.model}\u0000${v.reasoning_effort}`);
    if (new Set(keys).size !== keys.length) fail(`${role}: duplicate routes are not allowed`);
    if (role === 'arena cross-judge pool' && values.every((v) => v === 'inherit-parent')) fail(`${role}: inherit-parent never judges; configure at least one advertised actual route`);
    routes[role] = values;
  }
  return { schemaVersion: 1, budget: input.budget, routes };
}

const canonical = (config) => JSON.stringify(config);
export function revisionOf(config) { return createHash('sha256').update(canonical(config)).digest('hex').slice(0, 16); }

function codePath(file) {
  const normalized = file.replaceAll('\\', '/');
  if (/[`\r\n]/.test(normalized) || normalized.includes('-->')) fail('DSH home path contains characters that cannot be represented safely in the managed Markdown block');
  return normalized;
}

export function renderBlock(config, home) {
  const configFile = codePath(path.join(home, CONFIG_NAME));
  return [
    BEGIN,
    '## pstack model routing (always applied)',
    '',
    `Before delegating through a pstack skill, read \`${configFile}\` and apply its routing table. This block is managed by dbstack pstack-setup-pstack; change it only through the approved setup flow.`,
    '',
    '- `"inherit-parent"` means omit provider, model and reasoning effort and inherit the current parent. In a pool it still occupies one seat and counts toward fan-out.',
    '- A route object means pass exactly its `provider`, `model` and `reasoning_effort` as the subagent call arguments. `swarm workers` is the single default for every worker unless a race or comparison assigns another route per arm.',
    '- `arena runners` uses one seat per entry, in order. `interrogate reviewers` uses one reviewer per entry, in order. `arena cross-judge pool` runs one judge: `inherit-parent` never judges; choose the first actual entry from a vendor other than the parent\'s.',
    '- Never substitute Cursor model slugs, silently change provider/model/effort, or invent availability. If a configured route is not currently advertised or the call rejects it, stop that seat and report the failure; reroute only after explicit user approval and a new setup.',
    '',
    `Schema 1 · budget \`${config.budget}\` · revision \`${revisionOf(config)}\`.`,
    END,
  ].join('\n');
}

function countMarker(text, marker) { return text.split(marker).length - 1; }
function locateManaged(text) {
  const starts = countMarker(text, BEGIN), ends = countMarker(text, END);
  if (starts === 0 && ends === 0) return null;
  if (starts !== 1 || ends !== 1) fail('AGENTS.md has an incomplete or duplicated dbstack pstack-routes managed block; repair the markers before retrying');
  const start = text.indexOf(BEGIN), end = text.indexOf(END);
  if (end < start) fail('AGENTS.md has reversed dbstack pstack-routes markers; repair them before retrying');
  return { start, stop: end + END.length, block: text.slice(start, end + END.length) };
}

export function upsertManaged(existing, block) {
  const eol = existing && !existing.includes('\n') && existing.includes('\r') ? '\r' : existing && existing.includes('\r\n') ? '\r\n' : '\n';
  const rendered = block.replace(/\n/g, eol);
  if (existing === null || existing === undefined) return rendered + eol;
  const found = locateManaged(existing);
  if (found) return existing.slice(0, found.start) + rendered + existing.slice(found.stop);
  const sep = !existing.length ? '' : existing.endsWith(eol + eol) ? '' : existing.endsWith(eol) ? eol : eol + eol;
  return existing + sep + rendered + eol;
}

export function removeManaged(existing) {
  if (existing === null || existing === undefined) return null;
  const found = locateManaged(existing);
  if (!found) return existing;
  let before = existing.slice(0, found.start), after = existing.slice(found.stop);
  after = after.replace(/^\r?\n/, '');
  if (!after && before.endsWith('\r\n')) before = before.slice(0, -2);
  else if (!after && before.endsWith('\n')) before = before.slice(0, -1);
  return before + after;
}

async function readMaybe(file) {
  try { return await fs.readFile(file, 'utf8'); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
async function writeAtomic(file, text) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.dbstack-${process.pid}-${randomUUID()}.tmp`;
  let mode;
  try { mode = (await fs.stat(file)).mode; } catch (error) { if (error.code !== 'ENOENT') throw error; }
  try {
    await fs.writeFile(tmp, text, { encoding: 'utf8', flag: 'wx', ...(mode === undefined ? {} : { mode: mode & 0o777 }) });
    await fs.rename(tmp, file);
  } catch (error) { try { await fs.rm(tmp, { force: true }); } catch {} throw error; }
}
async function syncFiles(home, configText, agentsText) {
  const agents = path.join(home, 'AGENTS.md'), config = path.join(home, CONFIG_NAME);
  const oldAgents = await readMaybe(agents), oldConfig = await readMaybe(config);
  let wroteAgents = false;
  try {
    if (agentsText !== oldAgents) { await writeAtomic(agents, agentsText); wroteAgents = true; }
    if (configText !== oldConfig) {
      if (configText === null) await fs.rm(config, { force: true }); else await writeAtomic(config, configText);
    }
  } catch (error) {
    if (wroteAgents) { try { if (oldAgents === null) await fs.rm(agents, { force: true }); else await writeAtomic(agents, oldAgents); } catch {} }
    throw error;
  }
  return { agents: agentsText !== oldAgents, config: configText !== oldConfig };
}

async function readJson(file, label) {
  let raw;
  try { raw = await fs.readFile(file, 'utf8'); } catch (error) { fail(`cannot read ${label} ${file}: ${error.message}`); }
  try { return JSON.parse(raw); } catch (error) { fail(`invalid JSON in ${label} ${file}: ${error.message}`); }
}

async function status(home) {
  const configFile = path.join(home, CONFIG_NAME), agentsFile = path.join(home, 'AGENTS.md');
  const configText = await readMaybe(configFile), agentsText = await readMaybe(agentsFile);
  if (configText === null && agentsText === null) return { ok: true, status: 'unconfigured', home };
  let found = null;
  if (agentsText !== null) { try { found = locateManaged(agentsText); } catch (error) { return { ok: false, status: 'invalid-agents-block', home, error: error.message }; } }
  if (configText === null) return { ok: false, status: found ? 'missing-config' : 'unconfigured', home };
  let config;
  try {
    config = normalizeConfig(JSON.parse(configText), null, false);
    if (JSON.stringify(config) !== JSON.stringify(JSON.parse(configText))) fail('saved config is not in canonical form');
  } catch (error) { return { ok: false, status: 'invalid-config', home, error: error.message }; }
  const expected = renderBlock(config, home);
  if (!found) return { ok: false, status: 'missing-agents-block', home, revision: revisionOf(config) };
  if (found.block.replaceAll('\r\n', '\n') !== expected) return { ok: false, status: 'stale-agents-block', home, revision: revisionOf(config) };
  return { ok: true, status: 'configured', home, revision: revisionOf(config), budget: config.budget, routeCounts: Object.fromEntries(ROLES.map((r) => [r, config.routes[r].length])) };
}

function usage() {
  return [
    'Usage: node pstack-routes.mjs <apply|validate|status|remove> [options]',
    '',
    '  validate --config approved.json --catalog advertised.json',
    '  apply    --home <DSH_HOME> --config approved.json --catalog advertised.json --confirm-user-approved [--json]',
    '  status   --home <DSH_HOME> [--json]',
    '  remove   --home <DSH_HOME> --confirm-user-approved [--json]',
    '',
    'The catalog is transcribed from actual list_subagent_models results; never invent routes.',
  ].join('\n');
}

function parse(argv) {
  const [command, ...rest] = argv;
  const opts = { command, json: command === '--help' || command === '-h', confirm: false, help: command === '--help' || command === '-h' };
  const takes = new Set(['--home', '--config', '--catalog']);
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--confirm-user-approved') opts.confirm = true;
    else if (takes.has(arg)) { const value = rest[++i]; if (!value || value.startsWith('--')) fail(`${arg} needs a path`); opts[arg.slice(2)] = value; }
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else fail(`unknown option ${arg}`);
  }
  return opts;
}

async function main() {
  let opts;
  try { opts = parse(process.argv.slice(2)); } catch (error) { console.error(`pstack-routes: ${error.message}\n${usage()}`); return 2; }
  if (opts.help || !opts.command) { console.log(usage()); return opts.command ? 0 : 2; }
  try {
    if (opts.command === 'validate') {
      if (!opts.config || !opts.catalog) fail('validate needs --config and --catalog');
      const config = normalizeConfig(await readJson(opts.config, 'approved config'), await readJson(opts.catalog, 'catalog'));
      console.log(JSON.stringify({ ok: true, valid: true, revision: revisionOf(config), budget: config.budget }));
      return 0;
    }
    const home = path.resolve(opts.home || process.env.DSH_HOME || path.join(os.homedir(), '.dsh'));
    if (opts.command === 'status') {
      const result = await status(home);
      if (opts.json) console.log(JSON.stringify(result, null, 2)); else console.log(result.ok ? `configured (${result.status}) ${home}${result.revision ? ` revision ${result.revision}` : ''}` : `not configured (${result.status}) ${home}${result.error ? `: ${result.error}` : ''}`);
      return result.ok ? 0 : 1;
    }
    if (!opts.confirm) fail(`refusing to change ${home} without --confirm-user-approved; obtain explicit user approval for the displayed route table first`);
    const agentsFile = path.join(home, 'AGENTS.md');
    const beforeAgents = await readMaybe(agentsFile);
    if (opts.command === 'remove') {
      const afterAgents = removeManaged(beforeAgents);
      const changed = await syncFiles(home, null, afterAgents);
      const result = { ok: true, removed: changed.config || changed.agents, changed, home };
      console.log(opts.json ? JSON.stringify(result, null, 2) : result.removed ? `removed dbstack pstack routing from ${home}` : 'nothing to remove');
      return 0;
    }
    if (opts.command !== 'apply') fail(`unknown command ${opts.command}`);
    if (!opts.config || !opts.catalog) fail('apply needs --config and --catalog');
    const config = normalizeConfig(await readJson(opts.config, 'approved config'), await readJson(opts.catalog, 'catalog'));
    const afterAgents = upsertManaged(beforeAgents, renderBlock(config, home));
    const changed = await syncFiles(home, JSON.stringify(config, null, 2) + '\n', afterAgents);
    const result = { ok: true, status: 'configured', home, revision: revisionOf(config), changed, changedCount: Number(changed.agents) + Number(changed.config) };
    console.log(opts.json ? JSON.stringify(result, null, 2) : result.changedCount ? `configured pstack routes at ${home} (${result.changedCount} file${result.changedCount === 1 ? '' : 's'} changed; revision ${result.revision})` : `already configured; no files changed (revision ${result.revision})`);
    return 0;
  } catch (error) {
    if (error instanceof UserError) { console.error(`pstack-routes: ${error.message}`); return 1; }
    throw error;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(?:([A-Za-z]:))/, '$1'))) {
  main().then((code) => { process.exitCode = code; }).catch((error) => { console.error(`pstack-routes: ${error.stack || error.message}`); process.exitCode = 1; });
}
