---
name: oc-lite
description: "Take a small change from an idea to a reviewed diff in six phases: critique, checklist, plan review, execution, diff review, resolution. Use when the user gives /oc-lite with a change that touches two or more files."
disable-model-invocation: true
license: MIT
---

# Lite Change Flow

Only the user starts this skill, for example `/oc-lite add a --since flag to the usage report`. The author of a plan reads it with the whole conversation in mind and misses its gaps, so a reader with no conversation checks the plan before any code changes, and another checks the diff after.

## Intent

- **Goal:** A small change goes from an idea to a reviewed diff. One phase runs for each user instruction: end each phase by naming the next one and the words that start it, then stop.
- **Limits:** A phase result, a clean review or the status line never starts the next phase: the user decides when the work goes on, and a reader's approval is advice. Never commit, stage, push or publish. Start a subagent only where a phase says so.
- **Fails if:** a phase starts with no user instruction; a review that did not count is reported as an approval; an assertion is weakened, skipped or deleted to make a check pass.
- **Done means:** the status line of the plan is `resolved`, and the answer reports each check of the plan with its result.

## Notes

- The flow composes what the harness has: `oc-plan` writes the plan, `review` subagents read, and the main session implements.
- For a change that touches one file and has no open question, say that the flow costs more than it gives and offer to do the change directly. The user chooses.
- A diff of more than 2,000 lines is outside the use of this flow: a reader gets 2,000 lines for each read.

## Phases

| Phase | The user says | Status after |
| --- | --- | --- |
| 1. Critique | the change, with the skill | none: no plan file exists |
| 2. Checklist | "checklist" | `checklist written` |
| 3. Plan review | "review the plan" | `plan reviewed` |
| 4. Execution | "execute" | `executing` |
| 5. Diff review | "review the diff" | `diff reviewed` |
| 6. Resolution | an answer for each finding | `resolved` |

1. **Critique.** Read the files the change touches, and their callers or tests. Challenge the approach: say what can break, what the request leaves open and, when two approaches are real, the trade-off of each with your recommendation. Edit nothing. If the user asks to implement now, ask for the checklist first. Done: the user knows the risks and the open decisions.
2. **Checklist.** Load `oc-plan` and write the plan with the decisions of the critique. Then add the status line. Choose the size of the plan review with the rule in [Choose the Size](../oc-lenses/SKILL.md#choose-the-size); a `hypothesis` in the plan is an assumption that nobody verified. Write the size under the status line as `Plan review: simple` or `Plan review: deep`. For deep, recommend the review; for simple, say that direct execution is also reasonable. Done: the plan path, the size with its reason and both choices are in the answer.
3. **Plan review.** Run the size that the plan names. An instruction with "simple review" or "deep review" selects that size: write it in the line first. With no `Plan review:` line, propose a size as phase 2 says, wait, and write the accepted size. With `executing`, do not start it: say that the execution started, and ask if the user wants the diff review. Start the readers that [Choose the Size](../oc-lenses/SKILL.md#choose-the-size) and [Run the Readers](../oc-lenses/SKILL.md#run-the-readers) give for that size. Give the child no summary of the conversation and no reason for a decision: it must read the plan as the executor will. Apply the counting rule below. Show the paraphrase, which only the simple size gives, and the findings as the child wrote them, then go to phase 6 for the findings.
4. **Execution.** Only after an explicit instruction. On the first execution of a plan, write `Started at: <commit>` with the current `HEAD`, and list the uncommitted paths that were already there. If the plan has a `Started at` line, keep the line and the list. The main session does the work, unless the user says to run the execution in `general`: see "Execution in `general`". Implement only the unchecked task items and mark each one done when its check passes. If a failure repeats, a fix causes a new failure, or a fix needs a file or a decision outside the plan, stop and ask. Never weaken, skip or delete an assertion to make a check pass. Done: each item is checked, and the answer reports each check of the plan with its result.
5. **Diff review.** The `review` agent has no shell. Write the output of `git diff <starting commit>` to `.ai/plans/<plan name>.diff`. Then start one subagent with the agent `review`. Its `prompt` tells it to load the skill `oc-review`, and gives the plan path, the diff path and its line count, the new untracked files, the paths that were uncommitted before execution, and the refutations that the plan records. Apply the counting rule. Show the findings, then go to phase 6.
6. **Resolution.** For each finding propose one answer: **fix**, or **refute** with evidence that the reviewer can read (a `path:line`, a test, a line of the plan). Check each finding against the code first: a finding is a claim. The user can change each answer. After the user decides:
   - Plan review: change the task items for each fix and set the status to `checklist written` if items changed, else `plan reviewed`.
   - Diff review: add each fix as a new unchecked task item and set the status to `executing`. With no fix left, set `resolved`.
   - Record each accepted refutation in the plan under `## Accepted refutations`, with its evidence, so a later review does not raise it again.

## The Status Line

The plan file holds the phase, so the flow survives a compaction and a new session. This skill writes the line; `oc-plan` does not.

- Place: under the plan title, one line `Status: <value>`. Execution adds `Started at: <commit>` under it.
- Values: `checklist written`, `plan reviewed`, `executing`, `diff reviewed`, `resolved`.
- Which plan: the path that the user names. With no path, list the plans in `.ai/plans/` whose status is not `resolved` and ask.
- No status line: the plan was written outside this flow. Ask if the flow takes it at `checklist written`.
- A value that is not in the list: stop and ask.
- A new session: read the line, name the next phase and wait. With `executing`, the next phase is execution while a task item is unchecked, and the diff review when all are checked.
- Execution can start from `checklist written` when the user asks: the plan review is a recommendation.
- Write `plan reviewed` only when a review counted and the user closed its findings. A review with a blocker leaves `checklist written`.
- Limits: this skill cannot see an edit that the user makes to the plan by hand after a review. Two sessions that work on one plan can overwrite the line.

## Counting Rule

Apply the [counting rule](../oc-lenses/SKILL.md#counting-rule) of `oc-lenses` to the plan review and to the diff review. When a review does not count, leave the status line as it is and stop.

## Execution in `general`

When the user says so in the instruction for phase 4, start one subagent with the agent `general`. Run only one writer at a time.

- Write `Started at: <commit>` before the start.
- The `prompt` gives the plan path and the rules of phase 4. Where phase 4 says "stop and ask", the writer stops and reports, because it cannot ask.
- The writer marks each task item when its check passes.
- The counting rule does not apply to a writer. For any state, report the output of `git status --short` and each task item that is not checked. The user decides the next step.

## Resources

`oc-lenses` owns these files. Read them as data:

- [../oc-lenses/SKILL.md](../oc-lenses/SKILL.md): the sizes, how to run the readers and the counting rule.
- [../oc-lenses/references/cold-read.md](../oc-lenses/references/cold-read.md): the brief of the simple plan review.
- [../oc-lenses/references/lenses.md](../oc-lenses/references/lenses.md): the questions of the deep plan review, in "Plan Mode".

## Attribution

The phases and the reader with no conversation are adapted from EGM-Lite in the Elephant-Goldfish Model (Google LLC, Apache-2.0). The text is new.
