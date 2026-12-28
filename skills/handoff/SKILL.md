---
name: handoff
description: Draft a temporary handoff document so a fresh DSH session can continue this work.
disable-model-invocation: true
---

## DSH execution boundary

This skill is user-invoked. If the user supplied a focus, tailor the handoff to that next-session purpose. Use only the current visible conversation and artifacts actually readable in this session; never invent history or claim to have inspected unread files.

- Draft the document first and show the exact destination. Write only to the operating-system temporary directory (`$env:TEMP`/`%TEMP%` or `os.tmpdir()` on Windows; `$TMPDIR` or `/tmp` elsewhere), never into the repository. Check the real environment and select a new timestamped or uniquely named file; do not overwrite an existing handoff without confirmation. If filesystem tools are unavailable, provide the document in the reply and say it was not saved.
- Do not write secrets into a temporary file just because it is outside the workspace. Follow the redaction payload below as an instruction to inspect and omit sensitive information; this is not an automatic DLP scanner or a guarantee that redaction was complete. Ask the user to confirm any uncertain sensitive item before writing.
- Suggested skills use the DSH `skill` tool by exact model-invocable name when that tool is actually available. Do not tell a model to call user-invoked skills on the user’s behalf; list those as things the user may explicitly choose. Name only skills present in this session or the packaged set.

## Handoff document

Write a handoff summarizing the current conversation so a fresh agent can continue. Start with the actual local date/time from the system clock when written; state clearly that every claim was true at that time and may since have changed. Tell the next agent to verify live state (branches, pull requests, issues, files or environment) before acting on it.

Include a **Suggested skills** section that names the relevant model-invocable DSH skills and why each helps, or states that none are needed. Reference existing specs, plans, ADRs, issues, commits and diffs by real path or URL rather than duplicating them. Record only paths/URLs that exist in the evidence available here.

Include:
- the user’s goal and current status, clearly separating verified facts, user statements and open uncertainty;
- decisions, constraints and why they were made;
- work completed versus work not done;
- concrete next steps, blockers and any approvals still required;
- sources needed to resume without assuming access to this session.

**Redact** API keys, passwords, tokens, personal data and other sensitive information before writing. Do not copy environment variable dumps, credentials or raw private transcripts wholesale. If a safe handoff is not possible without exposing sensitive data, stop and give a redacted placeholder or ask what may be included.

Return the saved path, or state exactly that only an unsaved draft was provided. This skill sends nothing, changes no tracker or repository and does not create a new session or invoke `/handoff`.
