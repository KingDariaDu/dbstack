#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO_ROOT, frontmatterName, loadManifest, pathExists, readJson, treeDigest, walkFiles } from './lib.mjs';

const problems = [];
function check(condition, message) { if (!condition) problems.push(message); }
async function text(file) { return await fs.readFile(file, 'utf8'); }

async function main() {
  const manifest = await loadManifest(REPO_ROOT);
  const pkg = await readJson(path.join(REPO_ROOT, 'package.json'));
  check(pkg.version === manifest.version, 'package.json and stack.json versions differ');
  check(pkg.license === 'MIT' && manifest.license === 'MIT', 'project license must be MIT');
  check(Array.isArray(manifest.optionalBundles) && manifest.optionalBundles.length === 1, 'manifest needs one explicitly optional preset bundle');
  if (Array.isArray(manifest.optionalBundles) && manifest.optionalBundles.length === 1) {
    const bundle = manifest.optionalBundles[0];
    const bundleDir = path.join(REPO_ROOT, bundle.path);
    const bundlePkg = await readJson(path.join(bundleDir, 'package.json'));
    check(bundle.name === 'dsh-dbstack' && bundlePkg.name === bundle.name && bundlePkg.version === bundle.version, 'optional bundle identity/version differs from manifest');
    check(bundlePkg.dsh?.bundle?.patch === './cordis.patch.yml', 'optional bundle patch entry missing');
    const patch = await text(path.join(bundleDir, 'cordis.patch.yml'));
    for (const id of ['preset-dbstack', 'preset-dbstack-poteto-agent', 'preset-dbstack-comment-sicko']) check(patch.includes(`id: ${id}`), `${id}: preset absent from optional bundle`);
    for (const tool of ['poteto_agent', 'comment_sicko']) check(patch.includes(`toolName: ${tool}`), `${tool}: role tool absent from optional bundle`);
  }
  const skillDirs = (await fs.readdir(path.join(REPO_ROOT, 'skills'), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const manifestNames = manifest.skills.map((s) => s.name).sort();
  check(JSON.stringify(skillDirs) === JSON.stringify(manifestNames), 'skills/ directories do not match stack.json');
  for (const skill of manifest.skills) {
    const dir = path.join(REPO_ROOT, skill.path);
    const entry = path.join(dir, 'SKILL.md');
    check(await pathExists(entry), `${skill.name}: SKILL.md missing`);
    if (await pathExists(entry)) check(frontmatterName(await text(entry)) === skill.name, `${skill.name}: frontmatter name mismatch`);
    if (!skill.origin.startsWith('dbstack-author')) {
      const names = await fs.readdir(dir);
      check(names.some((n) => /^LICENSE(?:\.txt)?$/i.test(n)), `${skill.name}: third-party license file missing`);
      check(skill.license === 'MIT' || skill.license === 'Apache-2.0', `${skill.name}: unrecognized third-party license`);
    }
    const digest = (await treeDigest(dir)).sha256;
    check(/^[a-f0-9]{64}$/.test(digest), `${skill.name}: invalid digest`);
  }
  const lock = await readJson(path.join(REPO_ROOT, 'upstream', 'UPSTREAM.json'));
  const upstream = path.join(REPO_ROOT, 'upstream', 'pstack');
  const actual = await treeDigest(upstream);
  check(actual.sha256 === lock.sha256, 'upstream snapshot hash differs from UPSTREAM.json');
  check(actual.files === lock.fileCount && actual.bytes === lock.byteCount, 'upstream snapshot size differs from UPSTREAM.json');
  const plugin = await readJson(path.join(upstream, 'plugin.json'));
  check(plugin.version === lock.pluginVersion, 'upstream plugin version differs from lock');
  check(plugin.license === 'MIT' && lock.license === 'MIT', 'upstream MIT license mismatch');
  check((await text(path.join(upstream, 'LICENSE'))).includes('Copyright (c) 2026 Lauren Tan'), 'upstream copyright notice missing');
  const mattLock = await readJson(path.join(REPO_ROOT, 'upstream', 'MATTPOCOCK_UPSTREAM.json'));
  check(/^[a-f0-9]{40}$/.test(mattLock.commit || '') && /^[a-f0-9]{40}$/.test(mattLock.commitTree || ''), 'Matt upstream lock needs commit and tree hashes');
  check(mattLock.repository === 'https://github.com/mattpocock/skills' && mattLock.snapshotDirectory === 'upstream/mattpocock', 'Matt upstream lock identity differs');
  const mattUpstream = path.join(REPO_ROOT, 'upstream', 'mattpocock');
  const actualMatt = await treeDigest(mattUpstream);
  check(actualMatt.sha256 === mattLock.sha256, 'Matt upstream snapshot hash differs from MATTPOCOCK_UPSTREAM.json');
  check(actualMatt.files === mattLock.fileCount && actualMatt.bytes === mattLock.byteCount, 'Matt upstream snapshot size differs from MATTPOCOCK_UPSTREAM.json');
  const mattPackage = await readJson(path.join(mattUpstream, 'package.json'));
  const mattPlugin = await readJson(path.join(mattUpstream, '.claude-plugin', 'plugin.json'));
  check(mattPackage.version === mattLock.version && mattPlugin.version === mattLock.version, 'Matt upstream package version differs from lock');
  check(mattPackage.license === 'MIT' && mattLock.license === 'MIT' && mattPlugin.license === 'MIT', 'Matt upstream MIT license mismatch');
  check((await text(path.join(mattUpstream, 'LICENSE'))).includes('Copyright (c) 2026 Matt Pocock') && mattLock.copyright === 'Copyright (c) 2026 Matt Pocock', 'Matt upstream copyright notice missing');
  const coverage = await readJson(path.join(REPO_ROOT, manifest.coverage));
  const mattLedger = await readJson(path.join(REPO_ROOT, manifest.mattCoverage || 'audit/mattpocock-coverage.json'));
  check(mattLedger.artifact === 'mattpocock-adaptation-ledger' && mattLedger.items?.length === 39, 'Matt adaptation ledger must account for all 39 frozen decisions');
  const mattAdapted = (mattLedger.items || []).filter((item) => item.disposition === 'adapted-verified');
  const mattAdaptedNames = new Set(mattAdapted.map((item) => item.name));
  check(mattLedger.upstreamCommit === mattLock.commit && mattLedger.summary?.total === 39, 'Matt ledger lock/count differs');
  check(mattAdapted.length === mattLedger.summary?.adaptedAndVerified, 'Matt adapted count differs from its ledger');
  for (const item of mattAdapted) {
    const skill = manifest.skills.find((entry) => entry.name === item.adaptedName);
    check(skill && skill.path === item.adaptedPath && skill.origin === 'third-party:Matt Pocock', `${item.name}: Matt adapted manifest pointer differs`);
    if (skill) { const dir = path.join(REPO_ROOT, skill.path); check(await text(path.join(dir, 'LICENSE')) === await text(path.join(mattUpstream, 'LICENSE')), `${item.name}: same-source MIT license differs`); check(item.evidence?.test && await pathExists(path.join(REPO_ROOT, item.evidence.test)), `${item.name}: adaptation evidence missing`); }
  }
  const dispositionCounts = Object.fromEntries(['adapted-verified', 'existing-baseline-retained', 'reference-only', 'rejected'].map((key) => [key, mattLedger.items.filter((item) => item.disposition === key).length]));
  check(dispositionCounts['adapted-verified'] + dispositionCounts['existing-baseline-retained'] + dispositionCounts['reference-only'] + dispositionCounts.rejected === 39, 'Matt final dispositions must account for all 39 items');
  check(mattLedger.summary.adaptedAndVerified === dispositionCounts['adapted-verified'] && mattLedger.summary.existingBaselineRetained === dispositionCounts['existing-baseline-retained'] && mattLedger.summary.referenceOnly === dispositionCounts['reference-only'] && mattLedger.summary.rejected === dispositionCounts.rejected && mattLedger.summary.acceptedNotYetAdapted === 0, 'Matt final disposition counts differ from its summary');
  check(mattLedger.items.every((item) => !item.adaptedPath || item.disposition === 'adapted-verified'), 'Only adapted-verified Matt items may claim a packaged path');
  check(typeof mattLedger.finalReview === 'string' && await pathExists(path.join(REPO_ROOT, mattLedger.finalReview)), 'Matt final review artifact missing');
  if (typeof mattLedger.finalReview === 'string' && await pathExists(path.join(REPO_ROOT, mattLedger.finalReview))) {
    const finalReview = await readJson(path.join(REPO_ROOT, mattLedger.finalReview));
    check(finalReview.artifact === 'mattpocock-final-review' && finalReview.upstreamCommit === mattLock.commit && finalReview.summary?.total === 39 && finalReview.summary?.acceptedNotYetAdapted === 0, 'Matt final review identity/count differs');
    check(JSON.stringify(finalReview.allItemDecisions) === JSON.stringify(mattLedger.items.map((item) => ({ id: item.id, disposition: item.disposition }))), 'Matt final review item dispositions differ from the ledger');
    check(['adaptedAndVerified', 'existingBaselineRetained', 'referenceOnly', 'rejected', 'acceptedNotYetAdapted', 'modelCalls'].every((key) => finalReview.summary[key] === mattLedger.summary[key]), 'Matt final review summary differs from the ledger');
  }
  const byId = new Map(coverage.items.map((item) => [item.id, item]));
  const upstreamSkills = (await fs.readdir(path.join(upstream, 'skills'), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  for (const name of upstreamSkills) check(byId.has(`skill:${name}`), `coverage missing upstream skill ${name}`);
  const agents = (await fs.readdir(path.join(upstream, 'agents'))).filter((n) => n.endsWith('.md')).map((n) => n.slice(0, -3)).sort();
  for (const name of agents) check(byId.has(`agent:${name}`), `coverage missing upstream agent ${name}`);
  check(byId.has('automation:benny'), 'coverage missing benny automation pack');
  check(coverage.summary.upstreamSkills === upstreamSkills.length && coverage.summary.agents === agents.length, 'coverage totals differ from upstream');
  const verified = coverage.items.filter((item) => item.status === 'verified');
  const partial = coverage.items.filter((item) => item.status === 'partial-adaptation');
  const adapted = coverage.items.filter((item) => item.adaptedPath);
  check(Array.isArray(coverage.summary.statusVocabulary), 'coverage status vocabulary missing');
  for (const item of coverage.items) {
    check(coverage.summary.statusVocabulary.includes(item.status), `${item.id}: unknown coverage status ${item.status}`);
    if (['verified', 'partial-adaptation'].includes(item.status)) {
      check(item.status !== 'verified' || Array.isArray(item.verification) && item.verification.length > 0, `${item.id}: verified without evidence`);
      for (const evidence of item.verification || []) {
        check(evidence.kind && evidence.test && evidence.runtime && evidence.observedAt && evidence.result, `${item.id}: incomplete verification evidence`);
        check(Number.isFinite(Date.parse(evidence.observedAt)), `${item.id}: invalid evidence timestamp`);
        check(await pathExists(path.join(REPO_ROOT, evidence.test || 'missing')), `${item.id}: evidence test file missing`);
      }
      if (item.kind === 'skill') {
        const skill = manifest.skills.find((entry) => entry.coverageId === item.id);
        check(skill && skill.name === item.adaptedName && skill.path === item.adaptedPath, `${item.id}: adapted skill missing from manifest`);
      } else if (item.kind === 'agent-role') {
        check(await pathExists(path.join(REPO_ROOT, item.adaptedPath || 'missing')), `${item.id}: adapted role bundle file missing`);
        const patch = await text(path.join(REPO_ROOT, 'plugins', 'dsh-dbstack', 'cordis.patch.yml'));
        check(typeof item.adaptedPreset === 'string' && patch.includes(`id: ${item.adaptedPreset}`), `${item.id}: adapted native preset missing`);
      } else if (item.kind === 'automation-pack') {
        check(Array.isArray(item.adaptedPaths) && item.adaptedPaths.length === 2 && item.adaptedPaths.every((p) => item.adaptedNames?.includes(path.basename(p))), `${item.id}: automation adaptation paths are incomplete`);
        for (const adaptedPath of item.adaptedPaths || []) check(await pathExists(path.join(REPO_ROOT, adaptedPath, 'SKILL.md')), `${item.id}: automation skill missing ${adaptedPath}`);
      } else check(false, `${item.id}: unexpected adapted item kind`);
      check(item.disposition && /dsh-native/.test(item.disposition), `${item.id}: adaptation disposition missing`);
    }
    if (item.status === 'partial-adaptation') check(item.residual && item.residual.length > 80, `${item.id}: partial adaptation needs an explicit residual`);
    check(!/^v0\.1/.test(item.plannedRelease || ''), `${item.id}: pstack adaptation incorrectly scheduled in v0.1`);
  }
  for (const skill of manifest.skills.filter((entry) => entry.origin === 'third-party:pstack')) {
    const item = coverage.items.find((entry) => entry.id === skill.coverageId);
    if (item?.kind === 'skill') {
      check(skill.upstreamName && skill.upstreamPath === `upstream/pstack/skills/${skill.upstreamName}/SKILL.md`, `${skill.name}: missing pstack skill provenance`);
      check(item && item.adaptedPath === skill.path && item.adaptedName === skill.name, `${skill.name}: coverage pointer mismatch`);
    } else {
      check(item?.kind === 'automation-pack' && skill.upstreamAutomation === item.upstreamPath, `${skill.name}: missing pstack automation provenance`);
      check(skill.upstreamSource && await pathExists(path.join(REPO_ROOT, skill.upstreamSource)), `${skill.name}: upstream automation source missing`);
      check(item?.adaptedPaths?.includes(skill.path) && item.adaptedNames?.includes(skill.name), `${skill.name}: automation coverage pointer mismatch`);
    }
    check(['manual-dsh-rewrite', 'upstream-derived-dsh-names'].includes(skill.adaptation), `${skill.name}: missing adaptation method`);
  }
  const scheduled = coverage.items.filter((item) => item.plannedRelease === 'v0.2');
  check(scheduled.length === 42 && scheduled.every((item) => ['verified', 'partial-adaptation'].includes(item.status)), 'v0.2 coverage is incomplete');
  const scheduledV03 = coverage.items.filter((item) => item.plannedRelease === 'v0.3');
  check(scheduledV03.length === 21 && scheduledV03.every((item) => ['verified', 'partial-adaptation'].includes(item.status)), 'v0.3 coverage is incomplete');
  check(coverage.items.filter((item) => item.kind === 'skill' && item.adaptedPath).length === coverage.summary.upstreamSkills, 'not every upstream skill is adapted');
  check(coverage.summary.verifiedSkills === coverage.items.filter((item) => item.kind === 'skill' && item.status === 'verified').length && coverage.summary.partiallyAdaptedSkills === coverage.items.filter((item) => item.kind === 'skill' && item.status === 'partial-adaptation').length, 'skill-level counts differ from coverage items');
  check(coverage.summary.adaptedAndVerified === verified.length && coverage.summary.verifiedAdaptations === verified.length, 'verified coverage summary differs from items');
  check(coverage.summary.partiallyAdapted === partial.length && coverage.summary.adaptedEntryPoints === adapted.length, 'partial coverage summary differs from items');
  check(verified.length + partial.length === adapted.length, 'adapted coverage status counts differ');
  const finalStatuses = ['verified', 'partial-adaptation', 'reference-only', 'excluded-upstream-external'];
  check(coverage.items.every((item) => finalStatuses.includes(item.status)), 'coverage still contains an unresolved or unfinished item');
  const referenceOnly = coverage.items.filter((item) => item.status === 'reference-only');
  const excluded = coverage.items.filter((item) => item.status === 'excluded-upstream-external');
  check(referenceOnly.length === 5 && referenceOnly.every((item) => item.kind === 'reference'), 'reference-only coverage differs from the five upstream reference groups');
  check(excluded.length === 5 && excluded.every((item) => item.kind === 'explicit-upstream-reference'), 'excluded coverage differs from the five upstream-explicit external items');
  for (const item of [...referenceOnly, ...excluded]) {
    check(item.finalDecision?.release === 'v1.0.0' && item.finalDecision.reason?.length > 40 && item.finalDecision.outcome === (item.status === 'reference-only' ? 'reference-only' : 'explicitly-excluded'), `${item.id}: missing final reconciliation decision`);
    check(!item.adaptedPath && !item.adaptedPaths && (item.verification || []).length === 0, `${item.id}: non-adapted item claims adaptation evidence`);
  }
  const rec = coverage.reconciliation;
  check(rec?.release === 'v1.14.0' && rec.lockedCommit === lock.commit && rec.lockedVersion === lock.pluginVersion, 'coverage reconciliation is not tied to the locked release');
  check(rec?.counts?.verified === verified.length && rec?.counts?.partiallyAdapted === partial.length && rec?.counts?.referenceOnly === referenceOnly.length && rec?.counts?.explicitlyExcluded === excluded.length && rec?.counts?.unreconciled === 0, 'coverage reconciliation counts differ from items');
  check(verified.length + partial.length + referenceOnly.length + excluded.length === coverage.items.length, 'not every coverage item has a final disposition');
  check(coverage.summary.referenceOnly === referenceOnly.length && coverage.summary.explicitlyExcluded === excluded.length && coverage.summary.unreconciled === 0, 'coverage summary reconciliation counts differ');
  const inventory = await readJson(path.join(REPO_ROOT, 'inventory', 'local-assets.json'));
  const localSkills = manifest.skills.filter((skill) => skill.origin !== 'third-party:pstack' && !mattAdaptedNames.has(skill.name));
  check(inventory.count === 24 && inventory.assets.length === 24, 'local asset inventory must account for 24 skills');
  check(inventory.assets.filter((a) => a.bundled).length === localSkills.length, 'bundled inventory count differs from curated manifest entries');
  for (const a of inventory.assets) {
    if (a.bundled) check(manifest.skills.some((s) => s.name === a.name), `${a.name}: bundled asset missing from manifest`);
    else check(!manifest.skills.some((s) => s.name === a.name), `${a.name}: excluded asset leaked into manifest`);
  }
  const roots = ['skills', 'docs', 'scripts', 'tests', 'inventory', 'plugins', 'experiments'];
  const scan = [];
  for (const dir of roots) { const full = path.join(REPO_ROOT, dir); if (await pathExists(full)) { for (const rel of await walkFiles(full)) scan.push(path.join(full, ...rel.split('/'))); } }
  for (const file of ['README.md', 'README.zh-CN.md', 'LICENSE', 'stack.json', 'coverage.json', 'THIRD_PARTY_NOTICES.md']) { const p = path.join(REPO_ROOT, file); if (await pathExists(p)) scan.push(p); }
  const bs = String.fromCharCode(92);
  const privateMarkers = ['KDds' + '001', 'DESKTOP-' + 'V0L0489', 'C:' + bs + 'Users' + bs + 'dby', 'D:' + bs + 'dby'];
  for (const file of scan) {
    if (path.relative(REPO_ROOT, file).split(path.sep)[0] === 'upstream') continue;
    const body = await text(file);
    const hit = privateMarkers.find((m) => body.toLowerCase().includes(m.toLowerCase())) || body.match(/gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}/);
    check(!hit, `possible private data in ${path.relative(REPO_ROOT, file)}: ${hit?.[0]}`);
  }
  if (problems.length) { console.error(`dbstack verify: ${problems.length} problem(s)`); for (const p of problems) console.error(`  - ${p}`); process.exitCode = 1; return; }
  console.log(`dbstack verify OK: ${manifest.version}; ${manifest.skills.length} skills; upstream ${lock.pluginVersion} locked at ${lock.commit.slice(0, 12)} (${actual.files} files); coverage ${coverage.items.length} items, ${coverage.summary.adaptedAndVerified} verified adaptations, ${coverage.summary.partiallyAdapted} partial; inventory ${inventory.count} local assets with ${inventory.excluded} exclusions.`);
}
main().catch((e) => { console.error(`dbstack verify: ${e.message}`); process.exitCode = 1; });
