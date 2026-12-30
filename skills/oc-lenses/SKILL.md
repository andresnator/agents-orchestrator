---
name: oc-lenses
description: "Review a plan or another working document through several lenses, with subagents that have no conversation, and report the findings without changing the document. Use when the user gives /oc-lenses with a file."
disable-model-invocation: true
license: MIT
---

# Review Lenses

Only the user starts this skill, for example `/oc-lenses .ai/plans/2026-10-20-usage-filter.md`. It also holds the lens table, the cold-read brief and the counting rule that `oc-brainstorm` and `oc-lite` read as data.

## Intent

- **Goal:** Find what stops another person from working with a document, before they start. Readers with no conversation review it, and you report what they found. The stop for the size of the review is part of the function of this skill.
- **Limits:** Change no file. The user, or the skill that sent you here, decides what to do with each finding. Readers that share a model can share a blind spot, so a review with no findings does not prove that the document is right.
- **Fails if:** readers start in a direct run before the user chose a size or lenses; a lens that did not run is missing from the report, or looks like a lens with no findings; the report repeats as a fact a finding that nobody checked.
- **Done means:** the answer gives the paraphrase of the cold reader when one ran, the findings with their lenses, and each lens that did not run.

## Workflow

1. **Find the document.** Take the file that the user names. With an idea and no file, name `/oc-brainstorm <the idea>`, start nothing and stop: that skill confirms a hypothesis before it spends quota. With neither, ask for the path.
2. **Choose the size** as the section below says.
3. **Run the readers**, and apply the counting rule to each result.
4. **Report.** Show the paraphrase of the cold reader as it wrote it: the author sees there what the document says. With no cold reader, say that there is no paraphrase. Then group the findings by subject, and join the ones that repeat. For each one give the severity, the place, the failure that follows and the lenses that raised it. Check it against the document or the code first: a finding is a claim. Mark the ones that you did not check. End with each lens that did not run and what the readers did not check.

## Choose the Size

Read [references/lenses.md](references/lenses.md), section "Plan Mode". A plan, or any other document that somebody must work from, uses plan mode. Idea mode belongs to `oc-brainstorm`.

- **Simple:** one cold reader with four criteria: scope (nothing beyond the outcome), contracts that the document assumes and did not verify, edge cases and failures, and checks that a person can run. This reader does not read the code, so it marks a contract as not verified and does not check it.
- **Deep:** one reader with the questions of the four default lenses, plus the questions of each lens "by subject" when the document is about that subject. Say which ones you added. This reader also reads the code, so it can prove that a contract is false. It writes no paraphrase. Do not split it into one reader for each lens: in a measured comparison, four readers found no more defects and used about three times the tokens.

Propose **deep** when the document changes two or more code files, has concurrency, changes a public interface or stored data, or keeps an assumption that nobody verified. A code file runs or instructs an agent: source, scripts, configuration, prompts and skill files. Tests and docs do not count. Propose **simple** otherwise.

Name the size, the reason, the lenses and the number of readers, then wait for the user. Do not wait when the request already names a size or lenses. When it names lenses and no size, run exactly those lenses, one reader for each: the user asked for separate points of view. When it asks for all the lenses and names no size, do the same. When it adds lenses to a size, the deep reader takes their questions, and the simple size gets one more reader for each.

## Run the Readers

Start one subagent with the `subagent` tool for each reader, all in one response. The cold reader and the deep reader use the agent `review`. A lens with its own reader uses the agent `lens`.

- **Document:** give the path. Say that it is the document to review, and that "the plan" in the brief means this document. For a file outside the project, ask for a normal copy inside the project.
- **Prompt:** copy the text that the reader needs. Do not give the path of a file of this skill, because a reader can be refused outside the project.
  - Cold reader: the full text of [references/cold-read.md](references/cold-read.md), unchanged and first. In the simple size, the four criteria follow it, also when the user added lenses. With named lenses and no size, they follow it only when it is the only reader; if not, write in their place "No rubric: report what steps 2 and 3 show."
  - Deep reader: the questions of all its lenses in one prompt, each under the name of its lens.
  - A lens with its own reader: the questions of that lens.
  - Deep reader and each lens with its own reader: ask for each finding with its severity (`blocker`, `defect` or `note`), its place, the failure that follows and its evidence, as a `path:line` when the repository holds it. Ask for a last line `Not checked:`. Ask the deep reader also to name the lens of each finding, and to write one line for each lens with no findings or that it did not apply.
- **Reach:** the cold reader reads only the document. The deep reader and the other lenses also read the code that the document names. **Need and reuse** also searches the rest of the repository, because the author did not name the code that they missed.
- **Independence:** give each reader the refutations that the document records under `## Accepted refutations`, but no summary of the conversation, no reason for a decision and no answer of another reader.

## Counting Rule

A subagent returns no result in the call. The result comes later as a background result with a `state` and a text. Wait until each reader that you started has a background result before you write a file or give a verdict.

A review counts only when the first background result of its session has `state="completed"` and a text. An error state, the text "Subagent completed without a text response" and a call that fails do not count. If a review does not count, report it as **not run** with the `state` and the text, and ask the user: start it again, or continue with no review. Do not start it again by yourself. The partial text of a failed subagent is not a review. Never continue as if that reviewer approved.

## Resources

- [references/lenses.md](references/lenses.md): the lenses, their questions in each mode, and when each one runs.
- [references/cold-read.md](references/cold-read.md): the brief of the cold reader.

## Attribution

The lenses and the reader with no conversation are adapted from EGM Brainstorm and EGM-Lite in the Elephant-Goldfish Model (Google LLC, Apache-2.0). The text is new.
