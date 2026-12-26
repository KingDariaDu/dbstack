---
name: pstack-teach
description: "Explain what a piece of work is, how it works, and why it is built that way in one plain account at the user's pace, without changing it. Use for teach me this or help me understand this change or subsystem."
user-invocable: true
---

# Teach for DSH

The goal is understanding, not a change or a report about your process. Read the conversation to infer why the user asks and what they already know. Do not quiz them to establish prerequisites. Decide the few things worth understanding and put depth where their question is.

## Ground the account

Start by reading the relevant code or diff yourself. Use the adapted `pstack-how` to follow how the thing works and `pstack-why` to recover the reasons and confidence behind its shape. Invoke them when the host exposes skill loading; if one is unavailable, reconstruct only what the evidence supports and label uncertainty. For a small change one may be enough; for a subsystem use both, in parallel when that is efficient. Do the explanations belong to those investigations rather than invented backstory. Keep confidence hedges: when the history is unknown, say unknown.

## Explain it

- Lead with the smallest complete answer: name the thing in plain terms and say what it does here. Then build outward to mechanism, reasons, edge cases and links to adjacent ideas, in the order the user needs them.
- Use concrete causal language: what problem this solves, how the parts act on each other, and a walk through one real action (a request, click, render, save). A list of functions and constants is reference, not teaching.
- Do not print generic framing labels such as “key insight” or “TL;DR”. Avoid motivational closers and jargon the reader has not met. Introduce a term when it earns its place and keep using that name.
- This is a conversation. Stop after enough to answer; offer to go deeper or follow a thread only at the end. No quizzes, pacing instructions, or dramatic reveals.

## Show it

Open the real diff, code, or captured artifact when that is clearer than prose. For a flow with three or more moving parts, build the picture in short successive diagrams: first A→B, then redraw adding C, then the return edge. A single all-at-once diagram is reference, not a guided explanation. Prefer Mermaid or a small text sketch when those render in the host. Use an image-generation or drawing tool only when the host really exposes one; do not claim to have generated an image when you have not. A simple idea needs no picture.

## Quality bar

Use plain, tight sentences and concrete mechanisms; `pstack-unslop` is useful for a final edit when available. Don't over-explain, invent metaphors, or turn the answer into a lecture. If history is missing or a claim cannot be grounded, say it plainly. Reply with the explanation itself, not “I ran how and why”.
