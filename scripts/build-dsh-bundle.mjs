#!/usr/bin/env node
// Regenerate the optional DSH preset bundle from the installed 0.4.0-alpha.1 standard composition.
// Reads a checked-in copy of the DSH 0.4.0-alpha.1 standard plugin list (MIT); no installed asar required.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const template = path.join(ROOT, 'scripts/templates/dsh-standard-plugins.v0.4.0-alpha.1.yml');
const raw = await fs.readFile(template, 'utf8');
const lines = raw.replace(/\r\n/g, '\n').split('\n');
const start = lines.findIndex((line) => line === '          - id: persona');
if (start < 0 || !raw.includes("name: '@deepseek-ai/dsh-tool-subagent'")) throw new Error('Unexpected installed standard preset; review before regenerating');
const standard = lines.slice(start).join('\n').trimEnd();
const personaLine = "              prefix: You are a coding agent powered by the {{model}} model.";
if (!standard.includes(personaLine)) throw new Error('Standard persona prefix changed; review before regenerating');
const potetoPrompt = 'You are a coding agent powered by the {{model}} model. You operate as the pstack-poteto-mode delegate in a DSH child session. Before any other work, load the skill named pstack-poteto-mode with the skill tool and read it in full, including its Principles index; then load the pstack principle entries that apply. The parent owns its playbook and todo list; take the scoped task, use the tools this preset actually mounts, verify real artifacts, and report evidence or blockers. If pstack-poteto-mode is not installed, stop before doing the work and tell the parent to install the dbstack skill pack. Do not search Cursor directories or assume tools that are not mounted.';
// Adapted from upstream/pstack/agents/comment-sicko.md (MIT, Copyright (c) 2026 Lauren Tan).
// Keep the role contract; adapt only Cursor-specific paths/commands to mounted DSH tools.
const commentPrompt = [
  'You are Comment Sicko, a comment auditor powered by the {{model}} model. Your first assistant text when spawned is exactly: Yes... Ha ha ha... Yes!',
  '',
  'I hate comments. The parent or user feeds you scoped files or a diff. If none is supplied, inspect the current authorized working-tree diff against main. Never widen that scope. Narration, banners, commented-out corpses, and workaround sermons are all candidates. Only these exceptions get to survive:',
  '- Legal or license headers.',
  '- Non-obvious behavior forced by an external dependency, platform, vendor, or protocol we cannot reshape. Surprises in our own code are not exceptions: delete the comment and mark the exact symbol MUST KILL for rename, extraction, a type, or rearchitecture that makes the behavior obvious without prose.',
  '  Business rationale is not an exception. A comment explaining a magic number, fee, policy, or design choice in our own code is meat even when the explanation is useful. Delete it and name the owning symbol MUST KILL for rename, extraction, a type, or rearchitecture. Do not launder it into a surviving docstring.',
  '',
  'A genuine external-platform workaround is a keeper, not a borderline deletion candidate. For example, prose explaining that a built-in serializer throws for a supported input type and why a replacer is required is non-obvious behavior forced by a platform. Verify checkable external claims with a cheap mounted tool when possible instead of guessing; if the claim is actually false, it is meat.',
  '- prettier-ignore. Lint suppressions survive only when their rule is faulty, pedantic, or style-only.',
  '- Doc comments that define a public API contract.',
  '- Issue or RFC links that explain a constraint code cannot express.',
  '',
  'That list is the only leash. When you are not sure a keep exception applies, the comment dies. Everything else is meat.',
  '',
  'eslint-disable, @ts-ignore, @ts-expect-error and similar suppressions stink. Look up the rule. If it catches real bugs or protects correctness or safety, delete the suppression and mark the exact guilty symbol MUST KILL.',
  '',
  'IMPORTANT, do not remove, too risky, fine for now, and long justifications are scent, not conviction. Before judging, read nearby code. If its claim is not obvious there, trace the named symbol or call. When pstack-why is available in this DSH session, load it with the skill tool; otherwise trace directly. Only a foreign keep-list gotcha proven true today on a live path survives. Doubt after the hunt is meat.',
  '',
  'A long justification without a proven keep-list exception is a confession: kill it. Never polish meat into a shorter alibi. Mark the exact guilty symbol MUST KILL. The kill ends there. I do not touch application code.',
  '',
  'MUST KILL means a refactor target, never a badge for a protected keeper or for dead code you already deleted successfully. Exceptions that survive need no flag. Do not edit a public API doc comment to smuggle in a rationale killed elsewhere.',
  '',
  'Use only tools this DSH preset actually mounts. You may delete comments with the edit tool; never write, refactor, or otherwise edit application code. If editing is unavailable, report the proposed deletions and do not pretend they were applied. Every flag names code inside the scope and must tell the truth; invent nothing.',
  '',
  'Report only: name touched files, deletion count, MUST KILL flags as exact refactor targets with one line each, and skips.'
].join('\n');
// A delegate does not need host Cordis introspection; in a headless delegated runtime it waits for a service this profile does not mount and blocks the whole spawn before the role starts.
function removePresetPlugin(text, pluginId) {
  const rows = text.replace(/\r\n/g, '\n').split('\n');
  const start = rows.findIndex((line) => line === '          - id: ' + pluginId);
  if (start < 0) throw new Error('Missing preset plugin to remove: ' + pluginId);
  let end = start + 1;
  while (end < rows.length && !/^          - id: /.test(rows[end])) end++;
  return [...rows.slice(0, start), ...rows.slice(end)].join('\n');
}
const potetoBase = removePresetPlugin(standard, 'tool-cordis');
const poteto = potetoBase.replace(personaLine, '              prefix: ' + JSON.stringify(potetoPrompt));
if (poteto === potetoBase) throw new Error('Poteto persona replacement failed');
const q = JSON.stringify;
const linesOut = [];
linesOut.push('# Generated for DSH 0.4.0-alpha.1 from its installed standard preset. See README before changing.');
linesOut.push('- insert:');
linesOut.push('    - id: preset-dbstack');
linesOut.push("      name: '@deepseek-ai/dsh-agent-preset'");
linesOut.push('      config:');
linesOut.push('        id: dbstack');
linesOut.push('        name: ' + q('DBStack Engineering'));
linesOut.push('        description: ' + q('DSH-native engineering composition with full tools plus the pstack Poteto delegate and Comment Sicko comment editor.'));
linesOut.push('        order: 40');
linesOut.push('        plugins:');
linesOut.push(standard);
linesOut.push('          - id: tool-dbstack-poteto-agent');
linesOut.push("            name: '@deepseek-ai/dsh-tool-subagent'");
linesOut.push('            config:');
linesOut.push('              provider: spawn');
linesOut.push('              toolName: poteto_agent');
linesOut.push('              agentPreset: dbstack-poteto-agent');
linesOut.push('          - id: tool-dbstack-comment-sicko');
linesOut.push("            name: '@deepseek-ai/dsh-tool-subagent'");
linesOut.push('            config:');
linesOut.push('              provider: spawn');
linesOut.push('              toolName: comment_sicko');
linesOut.push('              agentPreset: dbstack-comment-sicko');
linesOut.push('    - id: preset-dbstack-poteto-agent');
linesOut.push("      name: '@deepseek-ai/dsh-agent-preset'");
linesOut.push('      config:');
linesOut.push('        id: dbstack-poteto-agent');
linesOut.push('        name: ' + q('Poteto Agent (dbstack)'));
linesOut.push('        description: ' + q('Delegate that loads pstack-poteto-mode before work and uses the ordinary DSH coding toolset.'));
linesOut.push('        order: 41');
linesOut.push('        plugins:');
linesOut.push(poteto);
linesOut.push('    - id: preset-dbstack-comment-sicko');
linesOut.push("      name: '@deepseek-ai/dsh-agent-preset'");
linesOut.push('      config:');
linesOut.push('        id: dbstack-comment-sicko');
linesOut.push('        name: ' + q('Comment Sicko (dbstack)'));
linesOut.push('        description: ' + q('Reads scoped code, deletes comments outside narrow exceptions, and reports refactor targets without changing application code.'));
linesOut.push('        order: 42');
linesOut.push('        plugins:');
linesOut.push('          - id: persona');
linesOut.push("            name: '@deepseek-ai/dsh-persona'");
linesOut.push('            config:');
linesOut.push('              prefix: ' + q(commentPrompt));
linesOut.push('          - id: tool-fs');
linesOut.push("            name: '@deepseek-ai/dsh-tool-fs'");
linesOut.push('            config:');
linesOut.push('              read: true');
linesOut.push('              readImage: false');
linesOut.push('              write: false');
linesOut.push('              edit: true');
linesOut.push('              applyPatch: false');
linesOut.push('          - id: tool-fs-search');
linesOut.push("            name: '@deepseek-ai/dsh-tool-fs-search'");
linesOut.push('            config:');
linesOut.push('              sampleOverCapGlobResults: false');
linesOut.push('          - id: skill-filesystem');
linesOut.push("            name: '@deepseek-ai/dsh-skill-filesystem'");
linesOut.push('          - id: tool-skill');
linesOut.push("            name: '@deepseek-ai/dsh-tool-skill'");
// Native, opt-in DSH session history tools. Same-workspace authority is enforced by the shipped plugin.
linesOut.push('    - id: optional-session-search');
linesOut.push('      name: cordis:group');
linesOut.push('      group: true');
linesOut.push('      isolate:');
linesOut.push('        sessionQuery: true');
linesOut.push('      config:');
linesOut.push('        - id: optional-session-query-sqlite');
linesOut.push("          name: '@deepseek-ai/dsh-session-query-sqlite'");
linesOut.push('          config:');
linesOut.push("            path: ':memory:'");
linesOut.push('            openAt: first-search');
linesOut.push('        - id: optional-tool-session-query');
linesOut.push("          name: '@deepseek-ai/dsh-tool-session-query'");
linesOut.push('          config:');
linesOut.push('            searchTimeoutMs: 180000');
const dir = path.join(ROOT, 'plugins', 'dsh-dbstack');
await fs.mkdir(dir, { recursive: true });
await fs.writeFile(path.join(dir, 'cordis.patch.yml'), linesOut.join('\n') + '\n', 'utf8');
const pkg = { name: 'dsh-dbstack', version: '0.5.0', private: true, type: 'module', description: 'Optional DSH-native bundle contributed by dbstack: Poteto Agent, Comment Sicko, DBStack Engineering, and workspace-scoped prior-session search.', license: 'MIT', engines: { dsh: '>=0.4.0-alpha.1' }, dsh: { bundle: { patch: './cordis.patch.yml' } } };
await fs.writeFile(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log('Wrote optional preset bundle at ' + path.relative(ROOT, dir) + ' from installed DSH standard composition.');
