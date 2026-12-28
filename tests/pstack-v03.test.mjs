import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'stack.json'), 'utf8'));
const coverage = JSON.parse(await fs.readFile(path.join(ROOT, 'coverage.json'), 'utf8'));
const v03 = manifest.skills.filter((s) => coverage.items.some((i) => i.kind === 'skill' && i.plannedRelease === 'v0.3' && i.adaptedPath === s.path));
const benny = manifest.skills.filter((s) => s.coverageId === 'automation:benny');
const byId = new Map(coverage.items.map((i) => [i.id, i]));
const modeled = new Set(['bro', 'in-your-own-words', 'reframe', 'create-verification-skill', 'create-formal-verification-skill', 'maintain-formal-verification-skill', 'statechart', 'arena', 'automate-me', 'interrogate', 'swarm', 'teach', 'maintain-verification-skill', 'recall', 'setup-pstack', 'ketchup', 'ketchup-video']);
const partial = new Set(['make-bot-ui']);

test('v0.3 ships the remaining 18 pstack skills and two explicitly partial benny workflows', async () => {
  assert.equal(manifest.version, '1.14.0');
  assert.equal(manifest.skills.length, 97);
  assert.equal(v03.length, 18);
  assert.equal(benny.length, 2);
  assert.deepEqual(benny.map((s) => s.name).sort(), ['pstack-benny-reproduce', 'pstack-benny-triage']);
  const expected = new Set(['arena', 'automate-me', 'bro', 'create-formal-verification-skill', 'create-verification-skill', 'in-your-own-words', 'interrogate', 'ketchup', 'ketchup-video', 'maintain-formal-verification-skill', 'maintain-verification-skill', 'make-bot-ui', 'recall', 'reframe', 'setup-pstack', 'statechart', 'swarm', 'teach']);
  assert.deepEqual(new Set(v03.map((s) => s.upstreamName)), expected);
  for (const skill of v03) {
    const original = skill.upstreamName;
    assert.equal(skill.name, 'pstack-' + original);
    assert.equal(skill.upstreamPath, 'upstream/pstack/skills/' + original + '/SKILL.md');
    assert.equal(skill.coverageId, 'skill:' + original);
    assert.ok(['manual-dsh-rewrite', 'upstream-derived-dsh-names'].includes(skill.adaptation));
    await fs.access(path.join(ROOT, skill.upstreamPath));
    await fs.access(path.join(ROOT, skill.path, 'LICENSE'));
    const text = (await fs.readFile(path.join(ROOT, skill.path, 'SKILL.md'), 'utf8')).replace(/\r\n/g, '\n');
    assert.match(text, new RegExp('^---\\nname: ' + skill.name + '\\n'), skill.name + ': invalid frontmatter');
    const end = text.indexOf('\n---', 4);
    assert.ok(end > 0, skill.name + ': unterminated frontmatter');
    const front = text.slice(4, end);
    assert.match(front, /^description:\s*.+$/m, skill.name + ': no description');
    assert.match(front, /^user-invocable: true$/m, skill.name + ': not user-invocable');
    assert.doesNotMatch(front, /^disable-model-invocation:/m, skill.name + ': hidden from model');
    assert.ok(text.length > 200, skill.name + ': suspiciously short adaptation');
    for (const match of text.matchAll(/\]\((\.\.\/[^)#]+)\)/g)) {
      const target = path.resolve(path.dirname(path.join(ROOT, skill.path, 'SKILL.md')), match[1]);
      await fs.access(target);
    }
    const item = byId.get(skill.coverageId);
    assert.equal(item.status, modeled.has(original) ? 'verified' : 'partial-adaptation');
    assert.ok(partial.has(original) === !modeled.has(original));
    assert.equal(item.adaptedPath, skill.path);
    assert.equal(item.adaptedName, skill.name);
    assert.equal(item.verification[0].kind, 'dsh-filesystem-discovery');
    assert.equal(item.verification[0].test, 'tests/pstack-v03.test.mjs');
    assert.equal(item.verification[0].release, 'v0.3.0');
    if (modeled.has(original)) assert.equal(item.residual, undefined);
    else assert.ok(item.residual.length > 80, skill.name + ': partial adaptation needs its limitation stated');
  }
  assert.equal(coverage.items.filter((i) => i.kind === 'skill' && i.adaptedPath).length, 60);
  assert.equal(coverage.summary.verifiedSkills, 59);
  assert.equal(coverage.summary.partiallyAdaptedSkills, 1);
  assert.equal(coverage.summary.adaptedAndVerified, 61);
  assert.equal(coverage.summary.partiallyAdapted, 2);
  assert.equal(coverage.summary.adaptedEntryPoints, 63);

  const statechart = await fs.readFile(path.join(ROOT, 'skills/pstack-statechart/SKILL.md'), 'utf8');
  assert.ok(statechart.includes('scripts/statechart.ts'), 'statechart script reference should remain intact');
  assert.ok(!statechart.includes('scriptspstack-statechart'), 'command was corrupted by namespace rewriting');
  await fs.access(path.join(ROOT, 'skills/pstack-statechart/scripts/statechart.ts'));

  for (const skill of benny) {
    assert.equal(skill.origin, 'third-party:pstack');
    assert.equal(skill.license, 'MIT');
    assert.equal(skill.upstreamName, undefined);
    assert.equal(skill.upstreamAutomation, 'upstream/pstack/automations/benny');
    await fs.access(path.join(ROOT, skill.upstreamSource));
    await fs.access(path.join(ROOT, skill.path, 'LICENSE'));
    const text = await fs.readFile(path.join(ROOT, skill.path, 'SKILL.md'), 'utf8');
    assert.match(text, new RegExp('^---\\nname: ' + skill.name + '\\n'));
    assert.match(text, /^user-invocable: true$/m);
    assert.doesNotMatch(text, /^disable-model-invocation:/m);
  }
  const automation = byId.get('automation:benny');
  assert.equal(automation.status, 'partial-adaptation');
  assert.deepEqual(automation.adaptedPaths, ['skills/pstack-benny-triage', 'skills/pstack-benny-reproduce']);
  assert.match(automation.residual, /no Slack intake/);
  assert.match(automation.residual, /opened\/reopened/);
  assert.equal(automation.verification[0].test, 'tests/pstack-v03.test.mjs');
});

test('native roles are configured as separate opt-in presets with least-privilege comment editing', async () => {
  assert.equal(manifest.optionalBundles.length, 1);
  const bundle = manifest.optionalBundles[0];
  assert.equal(bundle.name, 'dsh-dbstack');
  const directory = path.join(ROOT, bundle.path);
  const pkg = JSON.parse(await fs.readFile(path.join(directory, 'package.json'), 'utf8'));
  assert.equal(pkg.name, bundle.name);
  assert.equal(pkg.version, '0.5.0');
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  const config = await fs.readFile(path.join(directory, 'cordis.patch.yml'), 'utf8');
  for (const preset of ['preset-dbstack', 'preset-dbstack-poteto-agent', 'preset-dbstack-comment-sicko']) assert.ok(config.includes('id: ' + preset));
  for (const tool of ['poteto_agent', 'comment_sicko']) assert.ok(config.includes('toolName: ' + tool));
  assert.ok(config.indexOf('applyPatch: false') >= 0 && config.includes('edit: true') && config.includes('write: false'), 'comment role filesystem sandbox changed');
  for (const [id, preset] of [['agent:poteto-agent', 'dbstack-poteto-agent'], ['agent:comment-sicko', 'dbstack-comment-sicko']]) {
    const item = byId.get(id);
    assert.equal(item.status, 'verified');
    assert.equal(item.adaptedPreset, preset);
    assert.equal(item.adaptedPath, 'plugins/dsh-dbstack/cordis.patch.yml');
    assert.equal(item.verification[0].kind, 'dsh-agent-preset-activation');
    assert.equal(item.verification[0].test, 'tests/dsh-presets.test.mjs');
    assert.ok(config.includes('id: ' + preset));
  }
});

test('bundled statechart launcher loads under Node 24; this is help output, not a TLC or Lean proof run', () => {
  const script = path.join(ROOT, 'skills/pstack-statechart/scripts/statechart.ts');
  const result = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', script, '--help'], { encoding: 'utf8', timeout: 20000 });
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr + result.stdout, /Usage: statechart SPEC\.tla/);
  assert.match(result.stderr + result.stdout, /Unknown option '--help'/);
});

test('installed DSH provider discovers and loads all current entries including the 20 new pstack skills', { skip: process.env.DBSTACK_DSH_PROVIDER ? false : 'Set DBSTACK_DSH_PROVIDER to the installed dsh-skill-filesystem entry to run this target-runtime check' }, async () => {
  const configured = process.env.DBSTACK_DSH_PROVIDER;
  const url = configured.startsWith('file:') ? configured : pathToFileURL(path.resolve(configured)).href;
  const module = await import(url);
  assert.equal(typeof module.FileSystemSkillProvider, 'function');
  const ctx = { get() { return undefined; }, inject() {}, effect() {}, on() {}, logger: { write() {}, warn() {}, error() {}, debug() {}, info() {} } };
  const provider = new module.FileSystemSkillProvider(ctx, { invalidate() {}, signal: new AbortController().signal }, { includeDefaultRoots: false, customSkillDirs: [path.join(ROOT, 'skills')], watch: false, dshHome: path.join(ROOT, '.provider-test-no-home'), agentsHome: path.join(ROOT, '.provider-test-no-agents') });
  try {
    const candidates = [];
    for await (const candidate of await provider.list({ cwd: ROOT })) candidates.push(candidate);
    assert.equal(candidates.length, manifest.skills.length);
    const loaded = [];
    for (const candidate of candidates) {
      assert.equal(candidate.invocation.userInvocable, true, candidate.name);
      const entry = await provider.get(candidate, {});
      assert.ok(entry, candidate.name);
      assert.equal(entry.invocation.userInvocable, true, candidate.name);
      if (candidate.name.startsWith('pstack-')) assert.equal(entry.invocation.modelInvocable, true, candidate.name);
      assert.ok(entry.description && entry.description.length > 10, candidate.name);
      assert.ok(entry.content.length > 0, candidate.name);
      loaded.push(entry);
    }
    assert.equal(loaded.length, manifest.skills.length);
    assert.deepEqual(new Set(loaded.map((entry) => entry.name)), new Set(manifest.skills.map((skill) => skill.name)));
  } finally { await Promise.resolve(provider.dispose()); }
});
