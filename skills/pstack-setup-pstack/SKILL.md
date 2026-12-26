---
name: pstack-setup-pstack
description: "Inspect available DSH model routes and choose an explicit, user-approved per-role routing table for pstack workflows. Use for pstack models, pstack budget, or changing which routes reviewers and workers use. Do not claim persistent always-applied rules."
user-invocable: true
---

# Configure pstack routes for DSH (advisory, not always-on)

The Cursor original writes a persistent model rule. DSH may expose model routes per subagent call instead of a built-in role registry. This adapted skill is therefore **partial**: it discovers what the running host offers and records a user-approved convention; it does not install a hook or make every future pstack call obey it. Do not pretend a note is an active policy.

## Discover

1. Call `list_subagent_models` only when it is available. It may require a provider to list models or a provider plus model to list reasoning efforts. Report only routes and effort levels the tool actually returns. Never hardcode Cursor model families, invent slugs, or assume a model is included in a subscription. Availability of a route is not authorization to spend on it.
2. Ask whether the user wants a single inherited parent route or specific advertised alternatives for roles such as arena candidates, judge, swarm workers, interrogators, and verification. Do not probe paid routes merely to test them.
3. Discuss budget/cost in plain terms: delegation spends extra tokens, a larger candidate count or higher reasoning effort increases it, and different providers may have separate billing. Use only routes the user chooses. `inherit-parent` means omit explicit provider/model args and let the host use the inherited route.

## Proposed table

Produce a short table with one line per role or pool: ordered available routes, `inherit-parent` where chosen, reasoning effort (advertised labels only), and a fallback rule. Remind the user that a worker route is applied only when a call's arguments actually pass it; if a call rejects a route or reasoning value, stop that seat or use a user-approved fallback and report it. Never silently downgrade to a more expensive model. If the host lacks per-role routing controls, say so: the only honest configuration is default inheritance, or manual per-call choices.

## Save only on request

Show the table and ask for approval. If the user asks to keep it, a concise Markdown note in project docs (for example `docs/dsh-pstack-routes.md`) is safe; explicitly tell them it is reference, not an always-applied rule. Use the workspace's appropriate docs location rather than inventing an auto-loaded config. Do not edit DSH installation files or adapt permission files. When a later workflow runs, its coordinator reads and applies the chosen table per call, subject to current tool availability.

## Optional next step

After saving or declining, offer the adapted verification authoring skills (`pstack-create-verification-skill`, `pstack-create-formal-verification-skill`) if relevant. Creating a skill or scheduled automation still requires its own explicit user request. This skill does not trigger either by itself.
