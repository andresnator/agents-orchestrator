---
name: oc-learn
description: "Write one correction as one rule line in the .ai/standards/ folder of the repository. Use when the user gives /oc-learn with a correction, a rule or a standard."
disable-model-invocation: true
license: MIT
---

# Learn

Example: `/oc-learn tests go in tests/, not beside the source`.

## Intent

- **Goal:** One correction of the user becomes one rule line in `.ai/standards/`, and the user sees the line. With no text, the user sees the list of rules.
- **Limits:** Change only files in `.ai/standards/` at the root of the repository, and only one rule line for each run. Do not stage and do not commit. Do not change any other file.
- **Fails if:** more than one rule line changes; a second rule covers a lesson that a rule covers already; a file is staged or committed.
- **Done means:** the answer shows the rule line, the file path and the output of `git status --short` for the folder. Then the skill stops.

## Method

1. Find the root of the repository with `git rev-parse --show-toplevel`. Read the files of `.ai/standards/` at that root. Create the folder if it does not exist.
2. With no text from the user, list the rules by file and stop.
3. Refuse the lesson, and say why, when it is general advice, when a check or a test enforces it already, or when it is true only for one task. A rule is specific to this repository.
4. If a rule covers the lesson, change that line and go to step 6.
5. If no rule covers it, write one rule line in the topic file that fits. Prefer a file that exists.
6. Show the line, the file path, and the output of `git status --short` for the folder. If `git check-ignore` matches the folder, say that Git ignores it. Stop.

## The rule line

- Format: `- **<ID>** <rule>. Why: <reason>.`
- The rule is one imperative sentence in English, of 240 characters at most, with no link.
- The `Why:` part is optional. Write it only when the rule does not explain itself: one sentence that says what goes wrong without the rule.
- The ID is the prefix of the file and a number. Use the highest number in the file plus one.

## A new topic file

- The first line names the topic and its ID prefix, for example `# Testing (T)`. Use a prefix that no other file in the folder has.
- After one empty line, write: "These rules are binding for each agent that works in this repository."
- OpenCode loads a new rule file only after a configuration change. Tell the user to start OpenCode again, and then to ask an agent for the new rule.
