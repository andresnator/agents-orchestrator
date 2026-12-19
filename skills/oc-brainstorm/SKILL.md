---
name: oc-brainstorm
description: "Turn a vague idea into a confirmed hypothesis, then have subagents challenge it from several lenses at once and save a concept brief. Use when the user gives /oc-brainstorm with an idea that is not clear yet."
disable-model-invocation: true
license: MIT
---

# Brainstorm

Only the user starts this skill, for example `/oc-brainstorm a cache for the usage report`. Use it when the user does not know yet how to approach a topic.

## Intent

- **Goal:** The user has one concept brief in `.ai/briefs/` for an idea, after questions, a hypothesis that the user confirmed, and one challenge from each lens. No subagent starts before the user confirms the hypothesis.
- **Limits:** Write only the brief. It writes no plan and no code. Never edit code, stage, commit or push. Never overwrite a brief.
- **Fails if:** a subagent starts before the user confirms the hypothesis; a lens that did not count is used as an answer; a file other than the brief changes.
- **Done means:** the answer gives the path of the brief, the two or three main objections, and each lens that did not run. Then the skill stops.

One reader that judges an idea from every side gives a soft average. Here each subagent takes one lens and argues only that side, and all of them run at once, so no lens sees another's answer.

## Workflow

1. **Clarify.** Ask open questions in grouped rounds until the problem is clear: the problem and who has it, how people handle it today and why that fails, the constraints that cannot move, what is out of scope, and how success shows. Offer no options yet: options at this stage steer the user to your idea. Read the code or the docs when the answer is there, and do not ask for it. Done: you can state the hypothesis.
2. **Confirm the hypothesis.** State it in two or three sentences: the problem, the proposed approach, and the main constraint. Ask the user to confirm or correct it. Start no subagent before the user confirms: a lens run on a wrong hypothesis costs quota and anchors the session on it.
3. **Choose the lenses.** Read [references/lenses.md](references/lenses.md). Use the default set unless the user asks for all the lenses or names some. Say which lenses run before you start them.
4. **Run the lenses.** Say the agent and the number of lenses. Then, in one response, start one subagent with the `subagent` tool for each lens: the agent `lens`, and as `prompt` the confirmed hypothesis, the paths that matter, and the row of that lens. Ask each child for its two strongest objections with evidence (a `path:line` when the repository holds it), one alternative, and what would change its mind. Give no child the answer of another lens or your own opinion of the idea.
5. **Apply the lens check.** A subagent returns no result in the call: the result comes later as a background result with a `state` and a text. Write nothing until each lens that you started has a background result. A lens counts only when the first background result of its session has `state="completed"` and a text. Name a lens that does not count in the brief as **not run**, with the `state`, and ask the user if it must run again. Do not start it again by yourself. The partial text of a failed subagent is not an answer.
6. **Write the brief.** Fill [assets/brief-template.md](assets/brief-template.md) and save it to `.ai/briefs/YYYY-MM-DD-<name>.md` from the project root, with the local date and a lowercase name with hyphens. Create the directory if it is missing. Never overwrite a brief: on a collision, ask whether to update it or to use a new name. Check each objection against the code before you repeat it as a fact; mark what you did not check.
7. **Report and stop.** In chat give the path of the brief, the two or three main objections, and each lens that did not run. If the user changes the hypothesis, update the brief and offer to run the lenses again; the user decides. End with the step that fits: `/oc-plan` for a change that is clear now, or `/oc-lite` for a small change. Start none of them.

## Notes

- The brief records opinions of models. An objection without evidence is a question, not a finding.
- A lens gets the instruction files of the project and its rules, so a lens is not a reader from outside the project.

## Resources

- [references/lenses.md](references/lenses.md): the lenses and the default set.
- [assets/brief-template.md](assets/brief-template.md): the brief.

## Attribution

The lens list and the brief sections are adapted from EGM Brainstorm in the Elephant-Goldfish Model (Google LLC, Apache-2.0). The text is new.
