---
name: pstack-automate-me
description: "Turn the user's recurring working conventions into or update a personal DSH mode skill. Use for automate me, create or refresh my -mode skill, or capture how I want agents to work."
user-invocable: true
---

# Automate me for DSH

This is a guided authoring flow, not a blind style transplant. Output one small personal `-mode` skill in the single-level DSH skill layout: `~/.dsh/skills/<handle>-mode/SKILL.md` or `<project>/.dsh/skills/<handle>-mode/SKILL.md`. Read an existing mode first and update in place unless the user asks to start over. Ask which handle they want if unclear; do not assume a name.

## Evidence and scope

The current conversation and direct user answers are always available. Use other transcripts only when the user asks, and only a workspace-scoped source explicitly provided or described by the host. Do not hunt through unrelated sessions, credentials, private memory, or another project's chats. If a transcript source is unavailable or not authorized, say so and use direct questions instead of mining.

Look for repeated, operational preferences across independent examples: response length/format, when to act autonomously, how to investigate, when to delegate, what “done” means, code/prose discipline, process, and skill-authoring habits. A rule stated once and later contradicted is noise. Patterns seen across separated examples are candidates; do not elevate a single incident.

## Ask directly

Use `ask_user_question` for one or two bounded multiple-choice questions with concrete options, then a final open question for anything those missed. Start broad (which areas matter), follow up only where useful. Do not dump twenty questions or ask the user to write the skill for you.

## Write the mode skill

1. Cluster only the findings that matter to how this user wants work done. Common sections are response style, autonomy, investigation, delegation, prose/code discipline, verification/review, process, and skills. Omit a section when the user has no distinct non-default rule there.
2. Keep it short and operational. Rewrite sentences until every line gives a rule an agent can follow; use `pstack-unslop` if available when polishing. Avoid aphorisms, fabricated citations, and copied content from another mode.
3. Address the agent neutrally (“the user” or imperatives), never in the voice of the author. Reference another installed skill by name where appropriate instead of pasting its body.
4. Frontmatter: unique kebab-case `name`, one short trigger-focused `description` mentioning the handle/mode and how this user wants work done, and `user-invocable: true`. Set `disable-model-invocation: true` for explicit-only mode use; leave it off only if the user wants the mode to apply automatically.
5. Preserve an existing skill's unaffected sections. If the user asked to use only recent changes, read the relevant evidence since the last update instead of reinterpreting the whole history.
6. Show the draft and ask whether it sounds like them and what is missing. Iterate before saving. On approval, write exactly the chosen skill path with the host's file tools (or `create_skill` when its destination and the user's request fit). Do not silently enable automatic invocation, commit, or push. If editing a git checkout, leave the change visible and let the user decide how to land it.

## Do not use

For a task-specific skill or one narrow workflow, author that skill directly; not every useful skill is a personal mode. This flow does not mine history without authorization or claim an unsaved draft is active. If saving is not authorized or possible, return the draft and say where it would go.
