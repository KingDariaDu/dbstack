---
name: pstack-poteto-help
description: "Help choose among the DSH-adapted pstack skills and explain their current scope. Use when asked how to apply pstack, which skill fits, or what Poteto mode includes."
user-invocable: true
---

# Poteto help for DSH

Answer the question about choosing or using an adapted pstack skill. Do not perform the engineering task merely because the user asks which method would fit. Offer the concrete next request they could make.

## What is available in v0.2

The package installs 42 DSH-visible pstack entry points, each named with the pstack- prefix. The 24 principles are concise decision guides: proof over claims, root causes, data and domain shape, verifiable units, guarded context, structural enforcement, and similar judgment calls. Use them by naming the relevant principle when it would change a decision, not as ritual citations.

Core entry points:

- Shape and plan: pstack-architect for competing designs; pstack-figure-it-out for an auditable workflow on a large task; pstack-blast-radius to find and prove what a change could break.
- Understand and decide: pstack-how for a subsystem walkthrough; pstack-why for the reasons behind an existing shape; pstack-technical-writing for rigorous documents; pstack-sharpen only when the user explicitly asks to deepen a request before acting.
- Build and check: pstack-tdd for reproduce-first behavior work; pstack-benchmark-checklist before trusting a performance number; pstack-typescript-best-practices for typed boundaries; pstack-reflect to route durable lessons from a conversation into a skill.
- Writing and cleanup: pstack-unslop for clearer prose, code, or interfaces; pstack-no-comments for a scoped comment audit; pstack-no-prose for replacing enforceable prose with checks; pstack-correct for repeated agent mistakes.
- Long work: pstack-poteto-mode for the overall working style when explicitly requested; pstack-show-me-your-work for an append-only decision trail; pstack-poteto-help is this guide.

The local curated skills in the same dbstack pack keep their own names. In particular dbstack sharpen and tdd are not replaced by pstack-sharpen or pstack-tdd. The local de-slop is an interface-polish workflow, not the absent Cursor /deslop. The two sharpen skills have different scope.

## How to invoke

Describe the work and name a pstack skill if you want that method. The descriptions tell DSH when a skill is relevant; explicit mention is the clearest way to select one. Skills can compose: for example pstack-architect before editing, pstack-tdd during a bug fix, and pstack-blast-radius before calling it safe. Do not load all of them for every task.

## Limits you should say plainly

- v0.2 ships a slim DSH-native pstack-poteto-mode, not the original 45-file Poteto bundle. The 19 playbooks, worker and complaint helper, and Bun/GitHub watch-pr automation are not ported. Do not promise those workflows or claim them as run.
- The original pstack agent roles, swarm workflow, and benny Cursor automation need DSH-native equivalents in later work. Cursor-only external references such as control-cli, control-ui, and autopilot are not bundled.
- pstack-no-comments, pstack-show-me-your-work, pstack-correct, and pstack-figure-it-out are adapted where the upstream depended on Cursor features. They use only tools the current DSH session really provides and state missing review or evaluation rather than fabricating it.
- Coverage describes source adaptation and runtime discovery, not proof that every model follows every method. Read the repository coverage ledger for per-item status and residuals.

If asked to do the work itself, start after answering the routing question, or use the relevant method directly. Never answer with a Cursor-specific slash command or model list. This is the dbstack adaptation of the Poteto help entry point.
