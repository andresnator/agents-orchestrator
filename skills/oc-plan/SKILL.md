---
name: oc-plan
description: "Draft a short, verifiable plan for a change before implementing it. Use when the user asks for a plan, or when a change needs its steps and checks written down first."
license: MIT
---

# Plan

## Intent

- **Goal:** Write one plan for the requested outcome with `assets/plan-template.md`. Keep it as short as the change allows; it states intent and checks, not a script for the executor.
- **Limits:** Only the plan file may change; never edit code, stage, commit or push while planning. The plan runs only after an explicit user instruction. Never overwrite an existing plan without explicit user authorization. Do not move existing plans.
- **Fails if:** a file other than the plan changes; an existing plan is overwritten with no authorization; a required behavior has no check with a pass condition.
- **Done means:** the plan file exists at the destination, and the answer gives its path.

## Rules

- Use short complete sentences. Keep paths, symbols, commands and technical terms exact. Omit empty sections and filler.
- Unless the user specifies a destination, save the plan to `.ai/plans/YYYY-MM-DD-<descriptive-name>.md` relative to the project root. Use the local date at creation time and a lowercase, hyphen-separated descriptive name. Example: `.ai/plans/2026-10-20-apply-model-profile-on-session-start.md`.
- Create the destination directory if missing and check the destination before writing. On a collision, ask whether to update the plan or choose a new name.
- Write each step as a task item (`- [ ]`), small and verifiable, so the executor can mark it done. Name files or skills only when they help the executor.
- Write in English.
- After you save the plan, name `/oc-lenses <plan path>` as an optional review, and do not start it. When `oc-lite` loaded this skill, do not name it: that flow has its own plan review.

## Self-check

- Every claim is evidenced or marked as an open question.
- Every `hypothesis` in Evidence names the check that settles it.
- Business requirements cite the user or a product document, not code.
- Required behavior avoids "correctly", "securely", "fast", "robust" or "intuitive" unless it states observable evidence; otherwise mark it as human review.
- Every required behavior has a check with a pass condition and the evidence the executor reports; "tests pass" alone is not a check.
- Risks contain only real rollback conditions or execution hazards.

## Resource

- `assets/plan-template.md`
