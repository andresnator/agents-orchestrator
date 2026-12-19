---
name: oc-wait-what
description: "Re-explain a confusing answer with the missing context in plain language. Use when the user does not understand the last answer or a named point."
disable-model-invocation: true
license: MIT
---

# Re-explain

## Intent

- **Goal:** Re-explain the supplied point, or the most recent relevant answer when no point is supplied, so that the user understands it.
- **Limits:** Return an inline explanation only. Do not continue the original task, change task status, delegate, write files, compact or switch sessions, or infer approval to act. Stop after the re-explanation.

## Method

Pause and re-explain the point. If there is no prior answer or passage available, ask for it. Restore the missing premise or context before the conclusion; use plain, short sentences in the user's language. Preserve conditions, caveats, negations, evidence and uncertainty. Define unavoidable technical terms and add a small example only when it helps; do not merely shorten the answer. Redact sensitive material.

Reuse canonical domain vocabulary already available; narrowly inspect its authoritative document only when useful. Respect existing `CONTEXT.md`/`CONTEXT-MAP.md` (including `.ai/domain/`) or `GLOSSARY.md`/`GLOSSARY-MAP.md` conventions. Missing glossaries are fine: explain without one. Do not create or update domain documents just to clarify an answer.
