import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const CLI = process.env.DBSTACK_DSH_CLI;
const isWindows = process.platform === 'win32';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function quotedArgs(cli, args) { return '"' + [cli, ...args].map((value) => '"' + value + '"').join(' ') + '"'; }
function cliSync(args, env, cwd) {
  const options = { cwd, env, encoding: 'utf8', timeout: 120000, windowsHide: true };
  const result = /\.(?:cmd|bat)$/i.test(CLI) ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', quotedArgs(CLI, args)], { ...options, windowsVerbatimArguments: true }) : spawnSync(CLI, args, options);
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, (result.stdout || '') + (result.stderr || ''));
  return result;
}

test('official rc1 IM bundle exposes connector services and native tools with no bot configured', { skip: CLI ? false : 'Set DBSTACK_DSH_CLI to the installed DSH launcher to run the isolated IM availability probe', timeout: 150000 }, async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'dbstack-im-probe-'));
  const home = path.join(tmp, 'home');
  const capture = path.join(tmp, 'capture.json');
  const probe = path.join(tmp, 'probe-im.mjs');
  const patch = path.join(tmp, 'probe.patch.yml');
  const env = { ...process.env, DSH_HOME: home };
  let child;
  let output = '';
  try {
    cliSync(['plugin', '--profile', 'web', 'add', '@deepseek-ai/dsh-im-bundle@0.4.0-rc.1'], env, tmp);
    const probeSource = [
      "import fs from 'node:fs/promises';",
      "export const name = 'dbstack-im-availability-probe';",
      "export const inject = ['imConnector', 'tools'];",
      "export function apply(ctx, config) {",
      "  const timer = setTimeout(() => {",
      "    (async () => {",
      "      const result = { platforms: ctx.imConnector.platforms(), bots: ctx.imConnector.list().map((bot) => ({ id: bot.id, platform: bot.platform, enabled: bot.enabled })), tools: Object.fromEntries(['im_read', 'im_history', 'im_members', 'im_send', 'im_reply', 'im_send_file', 'im_read_image', 'im_read_file'].map((name) => [name, Boolean(ctx.tools.getRegistration(name))])), imService: Boolean(ctx.get('im')) };",
      "      await fs.writeFile(config.capture, JSON.stringify(result), 'utf8'); process.exit(0);",
      "    })().catch(async (error) => { await fs.writeFile(config.capture, JSON.stringify({ error: String(error) }), 'utf8'); process.exit(1); });",
      "  }, 1200);",
      "  ctx.effect(() => () => clearTimeout(timer));",
      "}",
    ].join('\n');
    await fs.writeFile(probe, probeSource, 'utf8');
    const forward = (value) => value.replaceAll('\\', '/');
    await fs.writeFile(patch, ['- insert:', '    - id: dbstack-im-availability-probe', "      name: '" + forward(probe) + "'", '      config:', "        capture: '" + forward(capture) + "'", ''].join('\n'), 'utf8');
    const args = ['--profile', 'web', '--patch', patch, '--no-open', '--port', '0'];
    child = isWindows ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', quotedArgs(CLI, args)], { cwd: tmp, env, windowsHide: true, windowsVerbatimArguments: true }) : spawn(CLI, args, { cwd: tmp, env });
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    const deadline = Date.now() + 30000;
    let result;
    while (!result && Date.now() < deadline) {
      try { result = JSON.parse(await fs.readFile(capture, 'utf8')); } catch {}
      if (!result) await sleep(100);
    }
    assert.ok(result, 'isolated IM connector probe did not write a result: ' + output);
    assert.equal(result.error, undefined, 'probe failed: ' + result.error);
    assert.deepEqual(result, {
      platforms: ['qq', 'lark'],
      bots: [],
      tools: { im_read: true, im_history: true, im_members: true, im_send: true, im_reply: true, im_send_file: true, im_read_image: true, im_read_file: true },
      imService: true,
    });
  } finally {
    if (child && child.exitCode === null) {
      if (isWindows) spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      else child.kill('SIGTERM');
      await sleep(500);
    }
    await fs.rm(tmp, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }).catch(() => {});
  }
});
