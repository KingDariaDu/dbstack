---
name: pstack-setup-pstack
description: "Configure persistent DSH model routes for pstack roles from actually advertised subagent providers and reasoning efforts. Writes the user-level always-applied AGENTS.md managed block plus structured pstack-routes.json only after explicit approval. Use for pstack models, pstack budget, or changing which routes reviewers and workers use."
user-invocable: true
---

# Configure pstack routes in DSH

DSH has no per-role model registry. This adapter uses two real native surfaces: the user-level `AGENTS.md` is always-applied instructions, and `pstack-routes.json` is the structured table those instructions tell agents to apply when they delegate. The bundled helper validates each real route against the catalog you actually observed with `list_subagent_models`, preserves all unrelated AGENTS instructions, and updates only its own marked block.

Run the helper from this skill’s directory: `node scripts/pstack-routes.mjs <command> …`. It uses only Node built-ins, makes no network or model calls, and never writes provider credentials. `--confirm-user-approved` is your attestation that the user approved the displayed table; it is not a cryptographic consent mechanism. Never pass it on a guess or just to make a test pass.

## 1. Discover only what the host advertises

1. Call `list_subagent_models` with no arguments to see authorized providers. Do not infer routes from Cursor defaults, model branding, a subscription, or environment variables.
2. For each relevant provider, call `list_subagent_models` with `provider`. Then call it with `provider` and each advertised model to see that model’s reasoning efforts. Report only values actually returned. Discovery is not permission to spend: do not run a subagent or probe a paid route to test it.
3. Save a scratch catalog JSON (for example under the OS temporary directory) for the helper. Shape:

```json
{
  "source": "list_subagent_models",
  "capturedAt": "<actual UTC ISO timestamp of this discovery>",
  "providers": [
    { "id": "<provider id returned>", "models": [
      { "id": "<model id returned>", "efforts": ["<effort returned>"], "defaultEffort": "<default returned>" }
    ] }
  ]
}
```

`name`, `defaultEffort` and effort labels are optional catalog detail; `source`, `capturedAt`, `providers[].id`, `models[].id` and nonempty `efforts` are required for validation. Include every provider/model you offer the user, and no unreturned ones. If a field was not shown, omit that optional field. If the tool is unavailable or errors, report that and stop: do not invent a persistent DSH route table.

## 2. Read current state and build a table

Run `status --home <DSH_HOME> --json`. Use the host’s actual home (`DSH_HOME` or `~/.dsh`). `unconfigured` means there is no saved table. `configured` means the saved config matches the managed block; show the current choices as the starting point. For `stale-agents-block`, `missing-config`, `invalid-config` or other failures, report the exact state before changing anything; do not hand-edit the managed block. A missing role is not filled with Cursor defaults.

The DSH table has all nine upstream role names:

- single route: `feature, refactoring`; `bug-fix`; `perf-issue`; `hillclimb`; `judgment and prose`; `swarm workers`
- ordered pools: `arena runners`; `arena cross-judge pool`; `interrogate reviewers`

Ask for the budget label `large`, `medium`, or `small` (state the current label when one exists). It is recorded for provenance. DSH providers do not share Cursor’s slug/effort ladder, so never mechanically rewrite `xhigh`/`high`/`medium` into invented model slugs. The user chooses each actual advertised provider, model, and reasoning effort; don’t raise reasoning or fan-out without asking.

Offer these choices using advertised values only:

- `inherit-parent` (alias `auto` is normalized to it) omits provider/model/reasoning effort and uses the current parent. In `arena runners` or `interrogate reviewers` a pool entry still occupies one seat and counts toward fan-out.
- an actual route object exactly `{ "provider": "…", "model": "…", "reasoning_effort": "…" }`, with every value present in the observed catalog.
- For `arena cross-judge pool`, at least one entry must be an actual advertised route because `inherit-parent` never judges. At run time choose the first actual entry from a vendor other than the parent’s. The helper rejects an all-inherited judge pool.
- `swarm workers` is one default route for every worker unless a race or comparison explicitly assigns another route per arm.

For an unconfigured home, a conservative proposal is `inherit-parent` for the ordinary roles and matching pool seats, with an actual advertised route for the cross-judge pool when one is available. This is a proposal, not an already-applied rule. Re-runs start from the saved choices; do not reset them silently. Drop retired or unknown roles rather than copying Cursor-only settings.

Build the scratch approved config with this exact structure:

```json
{
  "schemaVersion": 1,
  "budget": "medium",
  "routes": {
    "feature, refactoring": { "provider": "…", "model": "…", "reasoning_effort": "…" },
    "bug-fix": "inherit-parent",
    "perf-issue": "inherit-parent",
    "hillclimb": "inherit-parent",
    "judgment and prose": "inherit-parent",
    "arena runners": ["inherit-parent"],
    "arena cross-judge pool": [{ "provider": "…", "model": "…", "reasoning_effort": "…" }],
    "swarm workers": "inherit-parent",
    "interrogate reviewers": ["inherit-parent"]
  }
}
```

Each single role takes exactly one route; each pool accepts an ordered nonempty array. Every object is validated against the observed catalog; unknown fields, duplicate seats, invented providers/models/efforts and missing roles are refused. Real routes are never stored in pool order sorted or deduplicated for you.

## 3. Validate and get explicit approval

1. Run `node scripts/pstack-routes.mjs validate --config <approved.json> --catalog <advertised.json>`. This is read-only. Correct a rejected choice with values from the actual tool output, or ask the user to choose again; do not patch around validation.
2. Show every role, ordered pool entries and the budget label, plus the exact DSH home and the two paths to be changed. Ask whether to apply as shown or change specific roles. This is a persistent change to user instructions, so do not apply merely because the user asked to inspect models.
3. Apply only after explicit approval of that displayed table:

```text
node scripts/pstack-routes.mjs apply --home <DSH_HOME> --config <approved.json> --catalog <advertised.json> --confirm-user-approved --json
```

The helper atomically updates only `<!-- dbstack:pstack-routes:begin -->` … `<!-- dbstack:pstack-routes:end -->` in `<DSH_HOME>/AGENTS.md`, keeping all unrelated text and line endings, and writes `<DSH_HOME>/pstack-routes.json`. It prints `changedCount`; a repeat of the same approved input must report `0` and rewrite nothing. It never edits DSH installation files or permission files.

## 4. Verify, report, and reverse

Run `status --home <DSH_HOME> --json` and require exit `0` with `status: configured`. Report the home, revision and whether files changed; do not print the full instructions back. The block is now always-applied DSH user guidance for subsequent turns/sessions and tells every pstack caller to read the structured table and pass exact subagent arguments. This is instruction-level activation, not dispatcher-level interception: the helper does not run a model, prove a future agent obeyed, or force a provider that stopped advertising a route. If a call rejects a saved route, the caller must stop that seat and report rather than silently substitute another or downgrade/upsell.

To change choices, read current state, build and approve a new table, validate and apply again; repeated runs are idempotent. To remove only this policy, show what will be removed, get approval, then run `remove --home <DSH_HOME> --confirm-user-approved --json`. It preserves unrelated AGENTS instructions and removes only the structured file and the marked block.

## Optional next step

After setting or declining routes, offer the adapted verification-authoring skills (`pstack-create-verification-skill`, `pstack-create-formal-verification-skill`) only if relevant. Creating a skill or scheduled automation requires its own explicit request; this skill never triggers either.