---
name: pstack-ketchup
description: "Catch the user up on what changed in this chat since their last message and list every decision only they can make, with enough evidence in the reply to decide. Use for ketchup or catch me up."
user-invocable: true
---

# Ketchup for DSH

Your window starts at the user's last authored message before this request, not at your last status update. Tool notices, subagent completions, and automated events are not user messages. Work from what is visible in the current conversation and artifacts this chat produced. Assume the user remembers their last message and not what happened after it.

## Gather, read-only

Keep this turn read-only: do not edit code, start a job or app, or post anything. Checking artifacts and rendering an optional picture into a temporary directory outside the project are allowed. Reconcile your work, returned subagent reports, presented files, and checks against current facts available to you. Do not claim live verification you did not perform. If a number or status is stale or uncertain, say so or omit it unless it matters to a decision.

An **action item** is a choice or action only the user can take: approval, product choice, an irreversible step, granting access, or choosing among options. Include those raised earlier if still pending. Work you can still do is not their action. Never invent filler. For each call record what it affects, your recommendation and the evidence, the relevant risk, and a link only if the artifact exists. One approval can cover several items; group it and still give each item its own risk, riskiest first.

## Reply shape

1. Open with one sentence saying what waits on them, or that nothing does.
2. Briefly say what changed, in plain words. Favor what it means for the user over internal names. Keep it short; omit changes that affect nothing they care about. Include captured visuals first when genuine screenshots/videos/diagrams exist. Never fabricate a screenshot or a rendered diagram.
3. Give one short line per requested outcome: what came of it and whether it is done, running, failed, blocked, or not checked. A result that still waits on the user is not done. Name a real bug found and fixed along the way.
4. At most three short bullets for context that changes what they know or must do. Then one line for useful work you can still do yourself.
5. List the action items. For each: the call, your pick, what it gets them, the evidence, and the risk even if low (“Low risk: only colors change”). Say when waiting has a cost beyond delay. For an option decision, give every viable option its gain and cost and any current state instead of a separate risk line. Never rely on a link alone; the reply must be enough to decide. Do not pad with a choice just to look useful.

Use plain, conversational wording. Keep changes brief; let the reply grow with the number of decisions, never omit an item to meet a word count. Use the `pstack-bro» voice as a model, not its task.

## Visuals

If a picture makes the change clearer, prefer a real captured artifact. When that does not exist and the relationship is a small flow, the bundled deterministic diagram renderer below can turn known facts into an honest **diagram, not a screenshot**. A table is not a picture. A useful diagram has a real relationship: a dependency chain, a sequence, or a before/after state. Do not draw status lists or generic boxes. Keep it to at most six boxes and eight short words per label. Say “No screenshot yet” if a visible change matters but no capture exists. Embed only artifacts that exist. If nothing changed and nothing waits, say so and stop.

### Bundled small-diagram renderer

This skill ships `scripts/ketchup-visual.mjs», a zero-dependency Node CLI using an already installed Edge/Chrome in headless mode for SVG-to-PNG. It does not install a browser. Use the script path relative to this skill directory; examples below assume that directory is the current directory.

1. Check availability: `node scripts/ketchup-visual.mjs preflight --json». Discovery uses `KETCHUP_BROWSER» or standard Windows Edge/Chrome paths. With no rasterizer, omit the picture and use the normal text reply; do not emit an SVG or an image link as a substitute PNG.
2. Describe only facts you have. `schemaVersion» is 1. Allowed fields are `title», `orientation» (auto, horizontal, vertical), `nodes» 2–6 of `{id,label}», `edges» 1–15 of `{from,to}», and optional `highlight» box ids. The title is at most 12 words/96 characters; each label is at most 8 words/64 characters. Unknown fields are rejected. Boxes must be connected by a directed acyclic flow; cycles, duplicates, self-edges, and status lists are rejected. The renderer adapts type size and rejects layouts that cannot stay legible.
3. `node scripts/ketchup-visual.mjs validate --spec facts.json --json» checks only the facts structure and layout. Nothing is written.
4. `node scripts/ketchup-visual.mjs render --spec facts.json --out "$tmp/diagram.png" --svg "$tmp/diagram.svg" --json» writes both formats. In PowerShell set `$tmp» to a new directory outside the repository. Existing outputs need an intentional `--force». A successful result reports the actual PNG dimensions, browser, orientation, layers, and font size. Inspect the PNG before showing it to the user. A deterministic diagram must not be called a screenshot or live evidence.

Minimal facts input:

```json
{
  "schemaVersion": 1,
  "title": "Advice becomes a managed policy",
  "orientation": "horizontal",
  "nodes": [
    { "id": "discover", "label": "Discover available routes" },
    { "id": "approve", "label": "User approves policy" },
    { "id": "apply", "label": "Write user AGENTS.md" }
  ],
  "edges": [{ "from": "discover", "to": "approve" }, { "from": "approve", "to": "apply" }],
  "highlight": ["approve"]
}
```

A real PNG rendered from the v1.4 verified facts, not a captured screen:

![Advice becomes a managed policy: discover routes, obtain user approval, write the managed block](assets/managed-routes.png)

The matching [SVG source](assets/managed-routes.svg), [facts input](examples/managed-routes.json), and PNG bytes are in this skill. For narrated captions around a sequence of diagrams, use the sibling `pstack-ketchup-video» skill; it consumes actual PNGs and enforces its own timing.
