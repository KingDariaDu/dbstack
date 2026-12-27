import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROBE = [
  "export const name = 'dbstack-preset-probe';",
  "export const inject = ['agentPresets', 'tools'];",
  "export function apply(ctx) {",
  "  setTimeout(async () => {",
  "    try {",
  "      const list = await ctx.agentPresets.list();",
  "      const comps = ctx.agentPresets.inspectCompositions();",
  "      const wanted = ['dbstack', 'dbstack-poteto-agent', 'dbstack-comment-sicko'];",
  "      const nativeNames = ['session_search', 'session_event_search', 'session_trace', 'session_event_trace', 'session_event_read'];",
  "      const output = wanted.map((id) => ({ id, listed: list.find((x) => x.id === id), modules: (comps.find((c) => c.id === id)?.modules || []).map((m) => m.moduleName), leakedServices: comps.find((c) => c.id === id)?.leakedServices ?? null }));",
  "      const nativeTools = Object.fromEntries(nativeNames.map((name) => [name, Boolean(ctx.tools.getRegistration && ctx.tools.getRegistration(name))]));",
  "      process.stdout.write('DBSTACK_PROBE_RESULT ' + JSON.stringify({ entries: output, nativeTools }) + '\\n');",
  "      process.exit(0);",
  "    } catch (error) { process.stdout.write('DBSTACK_PROBE_ERROR ' + (error?.stack || String(error)) + '\\n'); process.exit(1); }",
  "  }, 1800);",
  "}",
  "",
].join('\n');

test('isolated DSH activates the optional three-preset bundle with the intended role modules', { skip: process.env.DBSTACK_DSH_CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to run this activation check' }, async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-presets-'));
  try {
    const probe = path.join(tmp, 'probe.mjs');
    const patch = path.join(tmp, 'probe.patch.yml');
    await fs.writeFile(probe, PROBE, 'utf8');
    await fs.writeFile(patch, ['- insert:', '    - id: dbstack-preset-probe', '      name: ./probe.mjs', ''].join('\n'), 'utf8');
    const args = ['--profile', 'web', '--patch', path.join(ROOT, 'plugins', 'dsh-dbstack', 'cordis.patch.yml'), '--patch', patch, '--no-open', '--port', '0'];
    const cli = process.env.DBSTACK_DSH_CLI;
    const options = { cwd: tmp, env: { ...process.env, DSH_HOME: path.join(tmp, 'home') }, encoding: 'utf8', timeout: 30000, windowsHide: true };
    // Avoid DEP0190: pass a .cmd launcher through cmd.exe directly rather than spawn(..., { shell: true }).
    const result = /\.(?:cmd|bat)$/i.test(cli)
      ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', '"' + [cli, ...args].map((value) => '"' + value + '"').join(' ') + '"'], { ...options, windowsVerbatimArguments: true })
      : spawnSync(cli, args, options);
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0, (result.stdout || '') + (result.stderr || ''));
    const marker = (result.stdout || '').split(/\r?\n/).find((line) => line.startsWith('DBSTACK_PROBE_RESULT '));
    assert.ok(marker, 'probe did not report: ' + (result.stdout || '') + (result.stderr || ''));
    const probeResult = JSON.parse(marker.slice('DBSTACK_PROBE_RESULT '.length));
    const entries = probeResult.entries;
    for (const toolName of ['session_search', 'session_event_search', 'session_trace', 'session_event_trace', 'session_event_read']) assert.ok(probeResult.nativeTools[toolName] === true, 'native session tool missing: ' + toolName + '; got ' + JSON.stringify(probeResult.nativeTools));
    assert.deepEqual(entries.map((e) => e.id), ['dbstack', 'dbstack-poteto-agent', 'dbstack-comment-sicko']);
    for (const entry of entries) {
      assert.ok(entry.listed, entry.id + ': preset was not listed');
      assert.equal(entry.listed.id, entry.id);
      assert.equal(entry.listed.broken, undefined, entry.id + ': listed as broken');
      assert.ok(Array.isArray(entry.modules) && entry.modules.length > 0, entry.id + ': empty module composition');
      assert.deepEqual(entry.leakedServices || [], [], entry.id + ': leaked services');
    }
    const byId = new Map(entries.map((e) => [e.id, e]));
    assert.equal(byId.get('dbstack').listed.name, 'DBStack Engineering');
    assert.equal(byId.get('dbstack-poteto-agent').listed.name, 'Poteto Agent (dbstack)');
    assert.equal(byId.get('dbstack-comment-sicko').listed.name, 'Comment Sicko (dbstack)');
    const count = (id, moduleName) => byId.get(id).modules.filter((name) => name === moduleName).length;
    assert.equal(count('dbstack', '@deepseek-ai/dsh-tool-subagent'), 4, 'engineering preset needs the stock and two role delegates');
    assert.equal(count('dbstack-poteto-agent', '@deepseek-ai/dsh-tool-subagent'), 2, 'Poteto role needs the stock DSH delegation tools');
    assert.deepEqual(byId.get('dbstack-comment-sicko').modules, ['@deepseek-ai/dsh-persona', '@deepseek-ai/dsh-tool-fs', '@deepseek-ai/dsh-tool-fs-search', '@deepseek-ai/dsh-skill-filesystem', '@deepseek-ai/dsh-tool-skill']);
    assert.ok(byId.get('dbstack-poteto-agent').modules.includes('@deepseek-ai/dsh-tool-fs'));
    assert.ok(byId.get('dbstack').modules.includes('@deepseek-ai/dsh-tool-goal'));
  } finally { await fs.rm(tmp, { recursive: true, force: true }); }
});
