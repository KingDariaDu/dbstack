---
name: pstack-poteto-help
description: "Help choose among the DSH-adapted pstack skills and explain their current scope. Use when asked how to apply pstack, which skill fits, or what Poteto mode includes."
user-invocable: true
---

# Poteto help for DSH

Answer the question about choosing or using an adapted pstack skill. Do not perform the engineering task merely because the user asks which method would fit. Offer the concrete next request they could make.

## What is available in v0.3

The package installs 83 skills: 21 curated local skills, all 60 adapted upstream pstack skills (each named with the pstack- prefix), and two benny workflows. The 60 upstream skills are 24 principles plus 36 other skills. The 24 principles are concise decision guides: proof over claims, root causes, data and domain shape, verifiable units, guarded context, structural enforcement, and similar judgment calls. Use them by naming the relevant principle when it would change a decision, not as ritual citations. Runtime discovery/load is verified for the entry points; check the coverage ledger for the six partial skills.

Core entry points:

- Shape and plan: pstack-architect for competing designs; pstack-figure-it-out for an auditable workflow on a large task; pstack-blast-radius to find and prove what a change could break.
- Understand and decide: pstack-how for a subsystem walkthrough; pstack-why for the reasons behind an existing shape; pstack-technical-writing for rigorous documents; pstack-sharpen only when the user explicitly asks to deepen a request before acting.
- Build and check: pstack-tdd for reproduce-first behavior work; pstack-benchmark-checklist before trusting a performance number; pstack-typescript-best-practices for typed boundaries; pstack-reflect to route durable lessons from a conversation into a skill.
- Writing and cleanup: pstack-unslop for clearer prose, code, or interfaces; pstack-no-comments for a scoped comment audit; pstack-no-prose for replacing enforceable prose with checks; pstack-correct for repeated agent mistakes.
- Long work: pstack-poteto-mode for the overall working style when explicitly requested; pstack-show-me-your-work for an append-only decision trail; pstack-poteto-help is this guide.

v0.3 adds:

- Parallel analysis and challenge: pstack-arena for comparable candidate attempts, pstack-swarm for breadth-first search across approaches, pstack-interrogate for an adversarial evidence-seeking review, pstack-reframe for finding the right problem, and pstack-bro for a brief plain-language explanation. Delegate only where the host exposes real subagents and the user authorizes it.
- Verification and durable guidance: pstack-create-verification-skill, pstack-maintain-verification-skill, pstack-create-formal-verification-skill, pstack-maintain-formal-verification-skill, and pstack-statechart for TLA+/Lean state modelling when its external toolchain is really available. pstack-teach explains one idea; pstack-in-your-own-words checks understanding.
- Personal flows and reporting: pstack-automate-me drafts an explicitly requested personal mode skill; pstack-recall reconstructs bounded evidence; pstack-ketchup gives a read-only catch-up; pstack-ketchup-video attempts a captioned video only when a real renderer is available; pstack-make-bot-ui gives fail-closed webhook UI guidance. Their partial residuals still apply.
- Native roles: the optional dsh-dbstack preset bundle, if explicitly installed and activated, adds DBStack Engineering with poteto_agent (delegates using the slim pstack-poteto-mode) and comment_sicko (scoped comment audit/edit role). Do not assume those tools exist in an ordinary session.
- Automation: pstack-benny-triage and pstack-benny-reproduce are explicit user-selected workflows, not an unattended Slack bot or tracker writer.

The local curated skills in the same dbstack pack keep their own names. In particular dbstack sharpen and tdd are not replaced by pstack-sharpen or pstack-tdd. The local de-slop is an interface-polish workflow, not the absent Cursor /deslop. The two sharpen skills have different scope.

## How to invoke

Describe the work and name a pstack skill if you want that method. The descriptions tell DSH when a skill is relevant; explicit mention is the clearest way to select one. Skills can compose: for example pstack-architect before editing, pstack-tdd during a bug fix, and pstack-blast-radius before calling it safe. Do not load all of them for every task.

## Limits you should say plainly

- v0.3 still ships a slim DSH-native pstack-poteto-mode, not the original 45-file Poteto bundle. The 19 playbooks, worker and complaint helper, and Bun/GitHub watch-pr automation are not ported. The Poteto Agent preset being loadable does not change that residual. Do not promise those workflows or claim them as run.
- Native role presets address the original Poteto Agent and Comment Sicko roles only inside the optional bundle; their activation and tool composition are verified, not full behavioral equivalence or a model run. Swarm is an explicitly invoked skill using available delegation tools. The benny pack is only partially adapted into two user-invoked workflows: no unattended Slack trigger, status posting, tracker adapter, or wake route is wired. Cursor-only references such as control-cli, control-ui, and autopilot are not bundled.
- pstack-no-comments, pstack-show-me-your-work, pstack-correct, and pstack-figure-it-out are adapted where the upstream depended on Cursor features. They use only tools the current DSH session really provides and state missing review or evaluation rather than fabricating it.
- Coverage describes source adaptation and runtime discovery/activation, not proof that every model follows every method. Read the repository coverage ledger for per-item status and residuals; ketchup visuals, video production, cross-chat recall, auto-applied model setup, and Cursor-like bot infrastructure are not promised by the mere existence of a skill.

If asked to do the work itself, start after answering the routing question, or use the relevant method directly. Never answer with a Cursor-specific slash command or model list. This is the dbstack adaptation of the Poteto help entry point.
