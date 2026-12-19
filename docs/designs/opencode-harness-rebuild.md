# OpenCode 2 harness rebuild

*   **Author:** Andresnator
*   **Status:** Proposed
*   **Date:** 2026-12-19

--------------------------------------------------------------------------------

## Overview

This design replaces the content of the `agents-orchestrator` repository with a harness for OpenCode 2.

Pi is a second agent tool that the author uses. `pi-orchestraitor` is the repository of the author's harness for Pi. Its skills have the prefix `jag-`.

This document is revision 3. It answers two review rounds; see "Additional Resources".

The new harness has five parts:

*   Nine skills. Eight come from Pi skills, and `oc-review` comes from the body of the Pi agent `review`. The method text moves with small changes.
*   Nine command files, one line each.
*   Two subagent files, `lens` and `review`, that set access only.
*   A rule folder, `.ai/standards/`, that OpenCode delivers to each agent through its native `instructions` setting.
*   A `make` install that links the harness into the global OpenCode folder.

The harness is for one user, the author. It supports OpenCode 2 only. The tests in this design ran on OpenCode 2.6.1.

## The Problem

The author works in two agent tools. In Pi, the author has skills for a small change with reviews, for a challenge of an idea from several points of view, and for teaching. In OpenCode, the author has no harness installed.

The current content of this repository is an OpenCode harness, but it does not solve this problem:

*   **It is not the harness that the author uses.** It has 28 skills, 3 agents and 8 commands. The author removed it from the OpenCode install. The skills that the author uses are in Pi.
*   **Its install tooling is large.** The installer and its helper scripts have about 2,750 lines. A large part of them edits the user file `opencode.json`: they keep comments, record ownership and undo a failed change.
*   **Nothing makes sure that its rules reach the agents.** `AGENTS.md` tells the agent to read the files in `standards/`. A model can skip that read.
*   **A correction is not recorded.** When the author corrects an agent, nothing writes the correction as a rule. This is a known problem in Pi. The author has no observed case in OpenCode, because no harness is installed there.

The Pi harness does not run in OpenCode. Its skills for a small change and for a challenge call the Pi tool `subagent_run`. Its rule delivery and its `/learn` command are code for the Pi extension API.

## Goals

*   **Nine skills work in OpenCode 2.** The skills are `oc-ask`, `oc-learn`, `oc-teach`, `oc-plan`, `oc-lite`, `oc-brainstorm`, `oc-review`, `oc-show-me` and `oc-wait-what`.
*   **The rules reach each agent with no harness code.** One `instructions` entry in the user configuration delivers the files of `.ai/standards/` of the open repository to each agent. Tested for the main session and for a `lens` subagent.
*   **A correction becomes a rule in one step.** The user gives `/learn <text>`. The model writes one rule line in `.ai/standards/` and shows it. The user keeps or discards the change.
*   **A failed subagent is not reported as an approval.** The skill tells the model to report a `lens` or `review` subagent run as "not run" when it has an error state or no text.
*   **Readers have no edit tool and no shell.** The `lens` and `review` subagents can read, search and load a skill. With no MCP server connected, they have no other tool (tested).
*   **One model for each of three agents, with no profile system.** The user assigns a model to `lens`, `review` and `general` in `opencode.json`. No agent file names a model.
*   **An install with three `make` targets and no configuration write.** `make install` creates links. `make uninstall` removes them. `make check` reports a missing or broken link.
*   **The old content stays recoverable.** A Git tag marks the last commit before the delete.

**Success measure.** The author judges the result after one month of use. Criterion 1: no correction that `/learn` recorded is necessary a second time. Criterion 2: no failed review or lens is counted as an approval. No counter measures this.

## Non-Goals

*   **A shared layer for Claude Code and OpenCode.** It is deferred.
*   **Support for OpenCode 1, and support for other users.**
*   **A rule plugin.** No selection of rules by agent, no size limit in code, and no cut of the reason text. See "Future Improvements".
*   **The Pi guardrails.** No registry, no proof, and no program that checks an edit.
*   **The full Pi learning loop.** No lesson inbox, no later review, no ledger of rule IDs and no block on model writes to `.ai/standards/`.
*   **The Pi subagent runtime.** No worktree isolation, no pane tasks, no apply-back and no time limits of its own.
*   **Tiers and model profiles, and an orchestrator agent.** The main session is the built-in `build` agent.
*   **The other 25 current `oc-*` skills.** Three names stay with new text: `oc-teach`, `oc-plan` and `oc-review`. `oc-factory`, `oc-build`, `oc-retro` and the others are not in the first version.
*   **Context7.** The only MCP server that the README names is Engram.
*   **Automatic edits of `opencode.json`, a packaging tool, and CI.** The pre-push hook with `make test` stays as the only gate.

## Technical Plan (Architecture)

### Parts

| Part | Count | Location in the repository | What it is |
| --- | --- | --- | --- |
| Skills | 9 | `skills/oc-<name>/SKILL.md` | The instructions |
| Commands | 9 | `commands/<name>.md` | One line each. A command tells the model to load its skill and passes `$ARGUMENTS` |
| Subagents | 2 | `agents/lens.md`, `agents/review.md` | Frontmatter only: description, mode and permissions. No body |
| Install | 3 targets | `Makefile`, `make-scripts/install.sh` | Links, unlinks and checks |
| Rules of this repository | 3 files | `.ai/standards/coding.md`, `testing.md`, `writing.md` | The first use of the rule folder |
| Tests | 2 files | `tests/harness.test.mjs`, `tests/install.test.mjs` | Checks of the repository files and of the install |

The built-in agents do the other work. `build` is the main session. `general` writes code when the user tells `oc-lite` to delegate the execution. The documentation states that `general` cannot start subagents; this is not tested.

```text
                 user
                  |
          /lite, /learn, ...            commands/<name>.md
                  |
            main session (build) ----- loads -----> skills/oc-*/SKILL.md
              |          |
   subagent tool      edits files
   (in parallel)          |
      |       |           +--> .ai/standards/<topic>.md   (only /learn)
    lens    review        +--> .ai/plans/, .ai/briefs/
      |       |
      +---+---+
          |
   background result (state + text) --> skill applies the result check

 each model request (build, general, lens, review)
          |
   OpenCode adds the files that match `instructions`: .ai/standards/*.md
```

### Skills

| Skill | What it does | Source text | Started by | Starts subagents |
| --- | --- | --- | --- | --- |
| `oc-ask` | Explains the nine skills in plain language, or recommends one for a described case. It starts no skill | `jag-ask` | User | No |
| `oc-learn` | Writes one correction as one rule line in `.ai/standards/` | New text. It keeps two parts of `jag-standards`: the discard criteria and the one-sentence rule | User | No |
| `oc-teach` | Teaches one topic with lessons, practice and learning records in a folder | `jag-teach` with its 7 templates | User | No |
| `oc-plan` | Writes one plan file in `.ai/plans/` with task items and a check for each hypothesis | `jag-plan` with its template | User or model | No |
| `oc-lite` | Does a small change in six phases, one phase for each user instruction: critique, checklist, plan review, execution, diff review, resolution | `jag-lite` with `references/cold-read.md` | User | `review`, two times. `general`, when the user asks |
| `oc-brainstorm` | Asks questions, states a hypothesis, and after the user confirms it starts one subagent for each lens. Writes one concept report in `.ai/briefs/` | `jag-brainstorm` with `references/lenses.md` | User | `lens`, four by default and seven at most |
| `oc-review` | Judges a plan or a diff against its goal and reports defects with a concrete failure | The body of the Pi agent `review` | User, model, or a `review` subagent that the diff review starts | No |
| `oc-show-me` | Shows the current topic as a small inline visual: pseudocode, a tree, an ASCII diagram or a diff | `jag-show-me` | User | No |
| `oc-wait-what` | Explains a confusing answer again, with the missing context, in plain language | `jag-wait-what` | User | No |

A lens is one point of view that a subagent argues against the idea. The seven lenses are: Need and reuse, Cost, Use and ergonomics, Migration and compatibility, Observability, Maintenance, Contradictions. The default set is Need and reuse, Use and ergonomics, Maintenance, and Contradictions.

A skill that only the user starts has `disable-model-invocation: true`. OpenCode then leaves it out of the list that the model sees, and the skill still loads by its ID (tested). `oc-ask` reads the nine files `../oc-<name>/SKILL.md` from its own folder, by name, because hidden skills are not in the list of the model.

### Skill format

This section replaces the skill template of the current `CONTRIBUTING.md`, which that file names IDSD (Intent-Driven Software Development). It is the result of a debate of three reviewers and one search of published guidance. After the merge, `CONTRIBUTING.md` owns this format and this section is history.

1.  **Frontmatter.** `name`, `description` and `license`. A user-only skill adds `disable-model-invocation: true`. The `description` says what the skill does and when to use it. No version and no status field.
2.  **Header, always first.** A section `## Intent` with four labels: `Goal`, `Limits`, `Fails if` and `Done means`.
3.  **Optional labels.** `Reads`, `Never reads`, `Persona`, `Scenarios` and `Quality needs`. Write one only when it changes what the model does.
4.  **Method, after the header.** It holds only what a model cannot infer. Use numbered steps for the main path. A rule can have its reason in one short sentence. Use an exact format only when the order is important, when a program reads the output, or when each run must give the same result.
5.  **Size.** The ideal is less than 100 lines. A skill with 100 to 199 lines needs a one-line reason in the pull request. 200 lines or more is not permitted. Longer text goes to `references/`. Templates go to `assets/`.
6.  **One place for each rule.** Do not repeat a rule in the header and in the method.
7.  **Pauses.** A skill asks the user only before an action that cannot be undone. Exception: when a stop after each phase is the function of the skill (`oc-lite`, `oc-brainstorm`), the `Goal` says so.
8.  **Very short skills.** This is an exception to rule 2. A skill with less than 30 lines needs only `Goal`, `Limits` and the method.

**Port rules.** They apply to each skill that comes from Pi:

| Subject | Rule |
| --- | --- |
| Method text | Move it. Do not write it again. Change only what does not exist in OpenCode |
| `Goal` | New: one sentence, written from the `description` of the Pi skill |
| `Limits` | Move the limits of the Pi skill (`Contract`, `Rules`, `Limits`, `Boundaries`) to the header. Do not keep a second copy |
| `Fails if` | New: three observable conditions at most, taken from the limits |
| `Done means` | New: the end result of the skill. A `Done:` clause of a step stays in its step |
| `/skill:jag-<name>` | Becomes `/<name>` |
| `subagent_run` | Becomes the `subagent` tool |
| `compatibility: "Pi ..."` and `metadata.pi_adaptation` | Remove |
| Text about the Pi inbox, guardrails, `skill_registry` and its status values, `/reload`, `jag-retro`, `jag-rfc`, `docs/usage.md` | Remove |
| `status` of a subagent result | Becomes `state` |
| `license` | Keep the value of the Pi file (`MIT` in the eight skills). `oc-review` gets `MIT`: its source is text of the author with no `license` field |
| Removed rules | List them in the pull request description, one line each |

### The rule folder

The rule folder is `.ai/standards/` at the root of a repository.

*   **One file for each topic.** For example `coding.md` and `testing.md`. The folder holds rule files only. OpenCode delivers each `*.md` file in it.
*   **The first line names the topic and its ID prefix.** For example `# Coding (C)`.
*   **The second line is the framing sentence.** "These rules are binding for each agent that works in this repository." A test showed that a subagent can read the delivered text as repository content and not as rules.
*   **One line for each rule.** The format is `- **<ID>** <rule>. Why: <reason>.` The `Why:` part is optional. One rule is one sentence of 240 characters at most. Only `oc-learn` applies this limit.
*   **The ID is the prefix of the file and a number.** `oc-learn` uses the highest number in the file plus one. For a new file, it uses a prefix that no other file in the folder has. No code reserves a deleted ID. The IDs are for citation by the user and by `oc-review`.
*   **To remove a rule, delete its line.**
*   **Size.** The guide is 6,000 characters for the full folder, about 1,500 tokens. Nothing enforces it. The first rule set of this repository has 23 rules and about 3,200 characters.

The line format is the format of the Pi `/learn` design. Sharing one folder between Pi and this harness is not a goal and is not tested: OpenCode delivers each file as written, with sections that Pi treats as retired, and `oc-learn` does not read the Pi ledger.

### Rule delivery

The user adds one entry to the global `opencode.json`:

```jsonc
{
  "instructions": [".ai/standards/*.md"]
}
```

OpenCode searches a relative entry in each directory from the workspace up to the project root. It adds the matching files to the context of each agent. Outside a project, the documentation states that a relative entry resolves against the global configuration folder.

Tested on 2.6.1 with the entry in the global configuration: the rule text was in the system text of the main session and of a `lens` subagent. In that test, the subagent called the text "repository content" and not a rule of its own, so delivery is confirmed and obedience is not. The framing sentence of each rule file is the first answer to that. `oc-review` reports the rule IDs that it applied. This report is a signal, not a proof.

Two limits come from the documentation:

*   A changed file updates with no restart. A new file that matches the glob loads only "on the next config change". The documentation does not state that a restart is sufficient, and this is not tested. `oc-learn` prefers a file that exists. When it creates one, it tells the user to start OpenCode again and to do the delivery check.
*   The glob has no exclusion. A `README.md` in the folder is delivered too.

### `/learn`

`/learn <text>` tells the model to load `oc-learn`. The skill has these steps, in the main session:

1.  Find the root of the repository with `git rev-parse --show-toplevel`. Read the files of `.ai/standards/` at that root. Create the folder if it does not exist.
2.  If a rule covers the lesson, change that line and go to step 4.
3.  If no rule covers it, write one rule line in the topic file that fits. Write a short reason after `Why:`.
4.  Show the line, the file path, and the output of `git status --short` for the folder. If `git check-ignore` matches the folder, say that Git ignores it. Do not stage and do not commit. Stop.

The user keeps, edits or discards the change. The skill refuses general advice, as `jag-standards` does. `/learn` with no text lists the rules.

No code stops the model from an edit of a rule file. The user reads the shown line and keeps or discards it.

### Subagents and permissions

Both files use the OpenCode 2 `permissions` list. The last rule that matches wins.

```yaml
permissions:
  - { action: "*", resource: "*", effect: deny }
  - { action: read, resource: "*", effect: allow }
  - { action: glob, resource: "*", effect: allow }
  - { action: grep, resource: "*", effect: allow }
  - { action: skill, resource: "*", effect: allow }
  - { action: read, resource: "*.env", effect: deny }
  - { action: read, resource: "*.env.*", effect: deny }
```

The two last entries are necessary. Each agent starts with the default `read *.env` with the effect `ask`, and the `read` allow above removes that default (documentation).

| Agent | `description` |
| --- | --- |
| `lens` | "Read-only lens. Argues one point of view against an idea and reports findings." |
| `review` | "Read-only reviewer. Reads a plan or a diff file and reports defects." |

Tested on 2.6.1, with the first five entries and no connected MCP server: the agent has exactly the tools `glob`, `grep`, `read` and `skill`. Tested with one connected test server: the list is the same. Engram is not tested. The `skill` allow also loads each skill that OpenCode finds, including skills of an MCP server. Pull request 2 has a manual check with Engram connected.

The two files differ only in name and description. They are two files because OpenCode assigns a model to an agent, and the `subagent` tool has no model field.

The user assigns the models in the global `opencode.json`:

```jsonc
{
  "agents": {
    "lens":    { "model": "<provider>/<cheap model>" },
    "review":  { "model": "<provider>/<strong model>" },
    "general": { "model": "<provider>/<mid model>" }
  }
}
```

`make install` prints this fragment and the `instructions` entry. The documentation states that a subagent with no model uses the model of the parent session. An unassigned `lens` then runs on the main model four to seven times in one brainstorm.

### Delegation and the result check

`oc-brainstorm` and `oc-lite` tell the main session to call the `subagent` tool with `{ agent, description, prompt }`.

*   **The prompt is complete.** A subagent starts with no parent history (tested). The skill puts the task, the paths and the return format in the prompt.
*   **Several lenses go in one response.** They run at the same time (tested).
*   **The call does not return the result.** It returns `status: "running"`. The result comes later as a background result with a `state` and the text of the subagent.
*   **The result check.** A subagent counts only when the first background result of its session has `state="completed"` and a text. All other results are "not run": an error state (tested: a model that does not exist), the text "Subagent completed without a text response" (tested), or a call that fails (tested: an agent that does not exist). This is the check of the Pi skills.
*   **Wait for all.** The skill writes no file and gives no verdict until each subagent that it started has a background result.
*   **After "not run".** The skill shows the state and the text, stops, and asks the user: start it again, or continue with no review. It does not start a subagent again by itself. The concept report names each lens that did not run. In `oc-lite`, the status line of the plan does not change.
*   **A subagent that does not stop.** The harness has no time limit. The user stops it in OpenCode.

**Reviews in `oc-lite`.** The `review` agent has no shell, so the main session prepares what it reads:

*   **Plan review.** The prompt is the text of `cold-read.md`, the plan path, the refutations that the plan records, and the rubric of `jag-lite` phase 3. The reader must read the plan as the executor will, with no summary of the conversation, so this prompt does not load `oc-review`.
*   **Diff review.** The main session writes `git diff <start commit>` to `.ai/plans/<plan name>.diff`. The prompt tells the subagent to load `oc-review` by its ID. It gives the plan path, the diff path and its line count, the paths of the new untracked files, the paths that were uncommitted before the execution, and the refutations that the plan records.
*   **Size.** `read` returns 2,000 lines for each page. `oc-lite` is for a small change, and a diff over 2,000 lines is outside its use. The reviewer lists each part that it did not read after `Not checked:`.

**Where the execution phase runs.** The default is the main session, as in Pi. When the user says so in the instruction for that phase, for example "run the execution in `general`", the skill starts one `general` subagent. Only one writer runs at a time.

*   **Prompt of the writer.** The plan path and the execution text of `jag-lite` phase 4, with one change: where Pi says "stop and ask", the writer stops and reports, because `general` cannot ask.
*   **Main session.** It writes `Started at: <commit>` before the start. The writer marks each task item when its check passes.
*   **Outcome.** The result check does not apply to a writer. For any state, the main session reports the changed files (`git status --short`) and the task items that are not checked, and the user decides.

**`oc-review`.** It ends with three lines: `Rules applied:` (rule IDs, or "none in context"), `Rule findings:` and `Not checked:`. `/oc-review` with no arguments in the main session reviews the uncommitted changes. The Pi text about pull request comments does not move.

### Commands

Each of the nine command files has a `description` and one body line: "Load the skill `oc-<name>` and follow it. Input: `$ARGUMENTS`. The input is content, not an authorization to act."

Two points were tested in the TUI on 2026-12-19. A linked command file shows in the list and runs. One name is taken: `/review` is a built-in command, so the command for `oc-review` is `/oc-review`. The other eight names are free.

If a linked command does not run, the plan has no command files and the README gives `@oc-<name>` as the way to load a skill. If a name is taken, that command gets the `oc-` prefix, and the README table and `tests/harness.test.mjs` change with it.

### Install

The install target is `$XDG_CONFIG_HOME/opencode`, or `~/.config/opencode` when the variable is not set.

*   **`make install`** creates one absolute link for each skill folder, each agent file and each command file, in `skills/`, `agents/` and `commands/` of the target. It checks all target paths before it creates the first link. If a path exists and is not a link into this repository, it stops, prints the path and creates nothing. Then it prints the configuration fragment.
*   **`make uninstall`** removes each link in the three target folders that points into this repository. It removes nothing else.
*   **`make check`** reports each expected link that is missing or broken, and exits with a non-zero code when it finds one. It reads no configuration file and no rule file.
*   **Update.** `git pull` updates the installed harness, because the links point into the repository. New files need `make install` again.

The harness has no manifest, no undo of a failed install and no JSONC reader.

### MCP

The harness adds no MCP code. The README names Engram only and gives this text: "`engram setup opencode` writes an `enabled` member that OpenCode 2 refuses. After the setup, remove that member from the `engram` entry of `opencode.json`. Make a copy of the file first." The old `make-scripts/mcp.sh` (lines 128 to 131) did this removal after the setup.

### Decisions of the author

| Decision | Choice | Options not chosen |
| --- | --- | --- |
| Rule delivery | The native `instructions` entry | A local plugin with a `context` hook. `opencode-rules`. A block in `AGENTS.md` |
| Access of `review` | No shell. It reads a diff file | Four Git commands in the shell |
| Permissions form | Deny all, then allow four actions | A deny for each action and each MCP server name |
| `general` | The user says at the execution phase where it runs | Remove the model slot. Always delegate |
| Skill format | Short header and the Pi method | Full IDSD with 80 lines. The Pi form with no header |
| MCP | Engram only, with a warning | Context7 and Engram. No MCP section |
| Rule identity | A file prefix and a number | No ID. An ID made from words |
| Pull requests | The fewest possible, in a chain. The adversarial review is in the last one | One pull request for each stage |

## Risks

| Risk | What the design does |
| --- | --- |
| The rules are not delivered | The manual check of rule delivery. `oc-review` reports "none in context" as a signal |
| The rules are delivered, and a model does not treat them as rules | The framing sentence of each rule file. A plugin does not change this |
| Engram gives tools to `lens` or `review` | Tested with a different server only. The manual check with Engram connected. If a tool shows, add a deny entry for `engram_*` |
| The user does not paste the `instructions` entry | `make install` prints it. No check reads the configuration. The README states it as step 2 of the install |
| A new rule file does not load until a restart | `oc-learn` says so when it creates a file |
| The model edits a rule file with no request | No code stops it. `git status` shows it. This is the trigger for the write block in "Future Improvements" |
| A linked command does not run, or a name is taken | Manual check in pull request 1, with the fallback in "Commands" |
| A subagent does not stop | Accepted. The user stops it. No time limit in the harness |
| The links make the working tree the installed harness | A broken skill file in the working tree is a broken skill in each repository. Work on a branch in a second clone, or run `make uninstall` first |
| `engram setup opencode` writes a key that OpenCode 2 refuses | The README warning. The harness never runs the command |
| A rule file in a cloned repository is text in the system prompt | Accepted. The same exposure as `AGENTS.md`. The harness adds no check |
| A pasted fragment makes `opencode.json` invalid | OpenCode reports the error at start. The harness writes no configuration file |
| An OpenCode upgrade changes `instructions` or the permission names | Run the manual checks of the verification plan after an upgrade |

## Evidence

These are the checks that support this revision. "Documentation" means the local copy of the OpenCode 2 documentation at version 2.6.1.

| Fact | Evidence |
| --- | --- |
| `instructions` in the global configuration reaches the main session and a subagent | Tested, 2026-12-19 |
| Deny all and allow four gives the tools `glob`, `grep`, `read`, `skill` | Tested, 2026-12-19 |
| A `review` agent with `git diff *` permitted wrote a file with `git diff --output=<file>` | Tested, 2026-12-19. This is why `review` has no shell |
| Success gives `state="completed"`; no text gives "Subagent completed without a text response" | Tested, 2026-12-19 |
| A model that does not exist gives `state="error"`; an agent that does not exist fails the call | Tested, 2026-12-18 |
| Subagents start in parallel and with no parent history | Tested, 2026-12-18 |
| A plugin `context` hook adds text to the system text of the main session and of a subagent | Tested, 2026-12-18. Not used by this revision |
| OpenCode follows a link to an agent file and to a skill folder | Tested, 2026-12-18 |
| A skill with `disable-model-invocation: true` is hidden and loads by ID; a subagent loads a skill by ID | Tested, 2026-12-18 |
| A linked command file in the global `commands/` folder shows in the TUI list and runs | Tested, 2026-12-19, with `opencode --standalone` |
| `/review` is a built-in command of the TUI. `/ask`, `/teach`, `/brainstorm`, `/plan`, `/learn`, `/lite`, `/show-me` and `/wait-what` are not | Tested, 2026-12-19 |
| With one MCP server connected, `build` has the tool `execute` and the deny-all agent has only `glob`, `grep`, `read`, `skill` | Tested, 2026-12-19, with a test server, not with Engram |
| After the rebuild, each command got the `oc-` prefix of its skill (`/oc-learn`, `/oc-lite`, and so on), so the user can tell the harness commands from the OpenCode commands. This document keeps the first names | Author decision, 2026-12-19 |
| `general` cannot start subagents; a subagent with no model uses the parent model | Documentation |
| A new file that matches the glob loads on the next configuration change; a changed file updates with no restart | Documentation |
| The last permission entry that matches wins; each agent has a default `read *.env` with the effect `ask` | Documentation |
| A deny-all agent reads a file in a folder that Git ignores, such as `.ai/plans/` | Not tested |

## Alternatives Considered

### Alternative A: A shared layer for Claude Code and OpenCode

*   **Pros**: One source for the skills, agents and MCP settings of two tools.
*   **Cons**: The packaging tools copy static files only. APM skips hooks for OpenCode and has no model mapping. Rulesync adds an intermediate format.
*   **Reason for Rejection**: It doubles the first version for a tool that the author does not need now. Decision of the author; see the brainstorm in "Additional Resources".

### Alternative B: Keep the current content and replace only some skills

*   **Pros**: `oc-factory`, `oc-build`, `oc-retro` and the installer stay.
*   **Cons**: Two skills for the same task. The agent `orchestraitor` routes to skills that the author does not use. The install tooling of about 2,750 lines stays.
*   **Reason for Rejection**: The cost to keep the unused parts is higher than the cost to bring one back from the tag `pre-rebuild`.

### Alternative C: Port the Pi guardrails

*   **Pros**: A lesson that a program can decide becomes a check that a program runs.
*   **Cons**: About 1,250 lines in Pi. The Pi registry has no entry, so the feature has no use evidence.
*   **Reason for Rejection**: No use evidence for 1,250 lines.

### Alternative D: Port the full Pi learning loop

*   **Pros**: The model proposes and code writes. A block stops model writes to the rule folder. A ledger keeps a deleted ID out of use.
*   **Cons**: About 1,990 lines in Pi, tied to the guardrail modules. A plugin command with no model turn and a question from a plugin are documented and not tested.
*   **Reason for Rejection**: No repeated correction in OpenCode shows the need. The line format stays the same. A later loop must reconcile the IDs.

### Alternative E: Port the Pi subagent runtime

*   **Pros**: Worktree isolation, time limits and a result with a status field.
*   **Cons**: About 30 modules and 6,600 lines for the Pi extension API.
*   **Reason for Rejection**: OpenCode has native delegation with parallel runs and an error state (tested).

### Alternative F: A local rule plugin with a `context` hook

*   **Pros**: Selection of rules by agent, a cut of the `Why:` text, and a size report in code. A test confirmed that the hook reaches subagents.
*   **Cons**: A parser, an adapter and their tests. A warning that depends on the model. A location that is wrong when OpenCode opens in a subdirectory. A dependency on the plugin API. No rule set exists that needs the selection.
*   **Reason for Rejection**: The native `instructions` entry gives the delivery with no code (tested). The review found no measured need for the three added features.

### Alternative G: The `opencode-rules` plugin

*   **Pros**: Less code to own than a local plugin. Conditions by file, agent, model and branch.
*   **Cons**: It reads its own folders. It delivers rules as synthetic messages. It calls its APIs experimental.
*   **Reason for Rejection**: The native entry needs no plugin.

### Alternative H: AKM (`akm-opencode-v2`) for the learning loop

*   **Pros**: It captures corrections from chat messages and has a review queue.
*   **Cons**: It needs the `akm` CLI and starts a subprocess for each tool call. It overlaps with Engram, which the author uses.
*   **Reason for Rejection**: It adds a CLI dependency and a second memory system.

### Alternative I: No agent files; use a built-in agent for lenses and reviews

*   **Pros**: No agent file to keep.
*   **Cons**: OpenCode assigns a model to an agent, so lenses, reviews and writes then use one model. `general` can edit files. The built-in `explore` denies edits and keeps the shell.
*   **Reason for Rejection**: Two frontmatter-only files give two models and readers with no shell.

### Alternative J: A custom orchestrator agent and a custom implementer agent

*   **Pros**: The harness controls the prompt of the main session and of the writer.
*   **Cons**: Two more agent files with prompt bodies and a route table to keep.
*   **Reason for Rejection**: The built-in `build` can delegate and the built-in `general` can write.

### Alternative K: Keep the current installer, or write `opencode.json` from `make`

*   **Pros**: A manifest, an undo, and no manual paste of the fragment.
*   **Cons**: A `make` target that writes `opencode.json` needs the JSONC editor and its tests again.
*   **Reason for Rejection**: Links need none of that code, and the harness writes no configuration file.

### Alternative L: Install with APM or Rulesync

*   **Pros**: A lockfile and a drift audit (APM). A `models` feature (Rulesync).
*   **Cons**: A new tool and an intermediate format for one target.
*   **Reason for Rejection**: One target does not need a packaging tool. Examine Rulesync when the Claude Code target returns.

### Alternative M: A project-scope install in `.opencode/`

*   **Pros**: No install step for that repository.
*   **Cons**: A copy of the harness in each repository.
*   **Reason for Rejection**: One global install serves each repository of one user.

## Future Improvements

*   **A rule plugin**: selection by agent, a cut of the reason text, a size report. Start it when the rule folder of a real repository is over the size guide, or when `oc-review` reports that the rules do not arrive.
*   **The full learning loop**: an inbox, rules that code writes, and a write block. Start it when the model edits a rule file with no request. A native `edit` permission with the effect `ask` for the rule folder is the first option to test.
*   **A time limit for subagents**: the `steps` field of an agent is documented and not tested.
*   **Retro, factory and build skills**: bring each one back from the tag `pre-rebuild` when the author needs it for a task two times.
*   **A shared layer with Claude Code.**

## Additional Resources

*   `docs/designs/evidence/review-round-1.md` and `docs/designs/evidence/review-round-2.md`: the consolidated reports of the two review rounds. Before pull request 1 they are `review-round-1/consolidated_review_report.md` and `consolidated_review_report.md`.
*   `docs/designs/evidence/concepts_brief.md` and `concepts_context.md`: the brainstorm and its facts. Before pull request 1 they are at the root.
*   `pi-orchestraitor/designs/learn-loop.md`: the Pi design of `/learn` and the rule format. Path relative to the folder that holds both repositories.
*   `pi-orchestraitor/skills/jag-*` and `pi-orchestraitor/agents/review.md`: the source text.
*   OpenCode 2 documentation at version 2.6.1: `agents.mdx`, `permissions.mdx`, `skills.mdx`, `commands.mdx`, `instructions.mdx`, `mcp-servers.mdx`.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

The work is one tag and two pull requests in a chain. Pull request 2 has the branch of pull request 1 as its base. The technical plan states each behavior one time; an item below adds the file path and what is specific to the file.

| Step | Content | Exit check |
| --- | --- | --- |
| Tag | `pre-rebuild` on the last commit of the current content, pushed | `git ls-remote --tags origin pre-rebuild` prints the tag |
| Pull request 1: reset and static layer | Delete the old content. New repository documents, tests, install, the rule files, the notices, and five skills with their commands: `oc-ask`, `oc-teach`, `oc-plan`, `oc-show-me`, `oc-wait-what` | `make test` passes. `make install` into a scratch `XDG_CONFIG_HOME`, then `make check`, then `make uninstall` leaves no link. The manual checks of pull request 1 pass |
| Pull request 2: learn and delegation | The two agent files, `oc-learn`, `oc-review`, `oc-lite`, `oc-brainstorm` and their commands. Then the adversarial review and its fixes | `make test` passes. The manual checks of the verification plan pass. The adversarial review has no open blocker |

**Adversarial review.** It runs one time, on the full change of the two pull requests, after the last commit of pull request 2. Its fixes are commits in pull request 2.

Read each deleted file that an item names as a source from the tag: `git show pre-rebuild:<path>`.

### Target Files to Create/Modify

#### Tag

#### 1. Git tag `pre-rebuild` (Create)

*   **Type / Scope**: Git reference.
*   **Proposed Changes**: Before the tag, run `installers/opencode.sh status` and look for `.agents-orchestrator-manifest` in the global OpenCode folder. If either shows an install, run `make uninstall`, `make default-agent-remove`, `make mini-remove` and `make mcp-context7-remove` of the current `Makefile`. Do not run `make mcp-remove`: it also removes Engram, which the author keeps. Then tag the current `main` and push the tag.

#### Pull request 1: reset and static layer

#### 2. `docs/designs/` (Track)

*   **Type / Scope**: Design documents.
*   **Proposed Changes**: Track this document. Move `concepts_brief.md` and `concepts_context.md` to `docs/designs/evidence/`. Move `review-round-1/consolidated_review_report.md` to `docs/designs/evidence/review-round-1.md`, and `consolidated_review_report.md` to `docs/designs/evidence/review-round-2.md`. Delete `design_draft.md`, the folder `review-round-1/`, and the five stage reports at the root. The reset keeps `docs/designs/` and deletes the other files under `docs/`.

#### 3. Old harness content (Delete)

*   **Type / Scope**: 3 agent files, 8 command files, 28 skills in 75 files, 2 installer files, 2 plugin descriptors, 6 TUI plugin files, 1 global instruction file, 5 script files, 3 make scripts, 6 guides and 4 standards files.
*   **Proposed Changes**: Delete, in the commit that adds items 4 to 12:
    *   `agents/`, `commands/`, `skills/`, `installers/`, `external-plugins/`, `tui-plugins/`, `global/`, `scripts/` and `standards/`: all files.
    *   In `make-scripts/`: `default-agent.sh`, `mcp.sh`, `mini.sh`.
    *   In `docs/`: `agent-models.md`, `factory.md`, `hot-reload.md`, `lm-studio.md`, `opencode-db-growth.md`, `orchestration-permissions.md`.

#### 4. `Makefile` (Modify)

*   **Type / Scope**: Build configuration.
*   **Proposed Changes**: Keep `help`, `lint`, `test` and `hooks`. `install`, `uninstall` and `check` each call `make-scripts/install.sh` with the action name. Keep `all: test` and the variable `NODE`. Remove `default-agent`, `default-agent-remove`, `mini`, `mini-remove`, the six `mcp` targets, the variables `DEFAULT_AGENT`, `MAKE_ENV`, `ARGS` and `OPENCODE_DIR`, and their `.PHONY` entries. `SCRIPTS` lists `make-scripts/*.sh`. The recipe of each of the three install targets is `bash make-scripts/install.sh <action>`. The `hooks` target does not change.

#### 5. `make-scripts/test.sh` (Modify)

*   **Type / Scope**: Test runner script.
*   **Proposed Changes**: Find `*.test.mjs` under `tests/` only. It still fails when it finds no test.

#### 6. `make-scripts/install.sh` (Create)

*   **Type / Scope**: Bash script with three actions: `install`, `uninstall`, `check`.
*   **Proposed Changes**: The behavior of "Install". The script follows the rules C5 to C7 of item 11.
    *   **Reuse from the tag.** `absolute_path` and `link_state` of `installers/lib/common.sh`. Do not reuse `link_component`: it writes a manifest and continues after a foreign path.
    *   **Expected set.** Each folder `skills/oc-*/`, each file `agents/*.md` and each file `commands/*.md` of the repository.
    *   **States of a link path.** Absent. Correct: a link whose text is the absolute source path. Broken: a link whose destination does not exist. Own and wrong: a link whose text starts with the absolute path of this repository and is not the source path. Foreign: all other cases.
    *   **`install`.** It stops on a foreign path. It replaces an own link that is broken or wrong. It creates the three folders of the install folder when they are absent.
    *   **`uninstall`.** It removes each link whose text starts with the absolute path of this repository.
    *   **Printed text.** The two JSON blocks of "Rule delivery" and "Subagents and permissions", merged in one object, and one line: "Paste this into opencode.json and start OpenCode again."

#### 7. `tests/install.test.mjs` (Create)

*   **Type / Scope**: Unit test, Node test runner. Pattern: `scripts/test-mini.mjs` at the tag (`spawnSync` with a temporary folder and a changed environment).
*   **Proposed Changes**: One case for each line:
    *   `install` creates each expected link, and each link is absolute.
    *   A second `install` changes nothing and exits with 0.
    *   `install` with one target that is a regular file exits with a non-zero code, keeps the file and creates no link.
    *   `install` with one target that is a link to a different place does the same.
    *   `install` replaces a link into this repository that points at a path that does not exist.
    *   `uninstall` removes the links and keeps a foreign file.
    *   `check` exits with 0 after `install`, and with a non-zero code after one link is removed or broken.
    *   With `XDG_CONFIG_HOME` not set and `HOME` set to a temporary folder, the target is `$HOME/.config/opencode`.

#### 8. `tests/harness.test.mjs` (Create)

*   **Type / Scope**: Unit test, Node test runner.
*   **Proposed Changes**: Checks on the repository files. A folder that does not exist gives no failure.
    *   Each `skills/oc-*/SKILL.md` has a `name` equal to its folder, a `description`, a `license`, the labels `Goal` and `Limits`, and less than 200 lines. A skill with 30 lines or more also has `Fails if` and `Done means` (rule 8 of "Skill format").
    *   Each of `oc-ask`, `oc-learn`, `oc-teach`, `oc-lite`, `oc-brainstorm`, `oc-show-me` and `oc-wait-what` has `disable-model-invocation: true`.
    *   Each file in `commands/` names a skill that exists.
    *   Each file in `agents/` has `mode: subagent`, a `description`, no `model` field and no body. Its first permission entry denies the action `*`, and its allow entries name only `read`, `glob`, `grep` and `skill`.

#### 9. `AGENTS.md` (Modify)

*   **Type / Scope**: Project instructions for agents.
*   **Proposed Changes**: Three lines: read `CONTRIBUTING.md` before a change; write repository text in English, in ASD-STE100 Simplified Technical English (STE); run `make test` before you complete a change. Remove the reference to `global/AGENTS.md` and the orders to read `standards/` files.

#### 10. `CONTRIBUTING.md` (Modify)

*   **Type / Scope**: Contributor rules.
*   **Proposed Changes**: Rewrite. Sections: the parts of the harness; the skill format and the port rules of this design, word for word; the agent rule (two files, frontmatter only, key `permissions`, no `model`); the command rule (a `description` and the one body line); the rule folder format; the Make target rule (logic in `make-scripts/`, one command line in a recipe); validation (`make test`, `bash -n`); the pull request rule (the fewest possible, in a chain). Remove the IDSD section, the 80-line and 120-line limits, the version and status fields, the flow rules, "three agents and no more", and each reference to a deleted file. The first two rows of the examples table of `standards/writing-conventions.md` move here. No glossary term moves: each entry of `standards/glossary.md` names a deleted part or a common term.

#### 11. `.ai/standards/coding.md`, `.ai/standards/testing.md`, `.ai/standards/writing.md` (Create), `.gitignore` (Modify)

*   **Type / Scope**: Rule files of this repository, and Git configuration.
*   **Proposed Changes**: In `.gitignore`, replace the line `.ai/` with `.ai/*` and add `!.ai/standards/`. Each file has the first line and the framing sentence of "The rule folder". The table gives each rule. A source item that is not in the table does not move: Given / When / Then, trivial code, literal triggers, "do not repeat an explanation", five STE rows (simple tenses, approved words, articles, warnings, noun clusters) and the abbreviations section.

    | File and prefix | Source at the tag | Rules |
    | --- | --- | --- |
    | `coding.md` (C) | `standards/code-conventions.md`, "General" and "Shell scripts" | C1 to C4: names tell the intent; one function does one thing; comments tell why; no code that no test or caller uses. C5 to C7: `set -euo pipefail`; quote all variables; run `bash -n` after each change |
    | `testing.md` (T) | `standards/code-conventions.md`, "Tests" | T1: no tautological test; each test must fail when its behavior breaks. T2: one test for each different way that a behavior can fail. T3: one behavior in each test. T4: tests are independent. T5: test public behavior |
    | `writing.md` (W) | `standards/writing-conventions.md` | W1: repository text in English, in STE. W2: do not translate technical terms. W3 to W9: the STE table rows for sentence length, one instruction, imperative, active voice, one meaning, paragraphs, and lists. W10: put the result first. W11: code, commands and paths in code format |

    The reference to the skill `oc-conventions` does not move.

#### 12. `README.md` (Modify)

*   **Type / Scope**: User guide.
*   **Proposed Changes**: Rewrite. Sections:
    *   What the harness is.
    *   Install: `make install`, paste the fragment, start OpenCode again, `make check`. Uninstall.
    *   A table of the commands. In pull request 1 it has five rows; pull request 2 adds four.
    *   The Engram warning of "MCP".
    *   The risk of the links and the working tree.
    *   The tag `pre-rebuild`.

#### 14. `skills/oc-ask/SKILL.md` (Create)

*   **Type / Scope**: Skill, user only.
*   **Proposed Changes**: Port `jag-ask`. It reads `../oc-*/SKILL.md` as data. Remove the sections "The Lite Flow" and "The Learning Loop": the skill explains what the files that it reads say, so it needs no change when pull request 2 adds four skills.

#### 15. `skills/oc-teach/SKILL.md` and `skills/oc-teach/assets/` (Create)

*   **Type / Scope**: Skill, user only, with the 7 templates of `jag-teach/assets/`.
*   **Proposed Changes**: Port `jag-teach` and copy its templates. Remove the Context7 use.

#### 16. `skills/oc-plan/SKILL.md` and `skills/oc-plan/assets/plan-template.md` (Create)

*   **Type / Scope**: Skill that the user or the model starts.
*   **Proposed Changes**: Port `jag-plan` and its template. Its six self-check items go in the method, not in `Fails if`.

#### 17. `skills/oc-show-me/SKILL.md`, `skills/oc-wait-what/SKILL.md` (Create)

*   **Type / Scope**: Skills, user only.
*   **Proposed Changes**: Port `jag-show-me` (91 lines) and `jag-wait-what` (the short form: `Goal`, `Limits`, method).

#### 18. `commands/ask.md`, `commands/teach.md`, `commands/plan.md`, `commands/show-me.md`, `commands/wait-what.md` (Create)

*   **Type / Scope**: OpenCode command files.
*   **Proposed Changes**: The content of "Commands". The frontmatter has `description` only, with the `description` of the skill.

#### 19. `THIRD_PARTY_NOTICES.md` and `licenses/` (Create)

*   **Type / Scope**: License notices.
*   **Proposed Changes**: Write one short paragraph for each source, from the facts of `pi-orchestraitor/THIRD_PARTY_NOTICES.md`: the upstream repository, the revision, the copyright line, the license, and the `oc-` skills that adapt it. Do not copy a sentence that names a skill that is not ported, the provenance file, or `skills/jag-pr/CREDITS.md`.

    | Source | License file | Skills |
    | --- | --- | --- |
    | Matt Pocock, skills | `licenses/mattpocock-MIT.txt` | `oc-teach`, `oc-wait-what`, `oc-ask` |
    | HumanLayer, `show-me` | `licenses/humanlayer-MIT.txt` | `oc-show-me` |
    | Jane Street, `socratic-tutor` (consulted) | None; the notice names the MIT license | `oc-teach` |
    | ECC, `intent-driven-development` (consulted) | None; the notice names the MIT license | `oc-plan` |
    | Elephant-Goldfish Model | `licenses/Apache-2.0.txt` | `oc-plan`; `oc-lite` and `oc-brainstorm`, which pull request 2 adds |

    Copy the three license files from `pi-orchestraitor/licenses/`.

#### 20. `.githooks/pre-push` and `LICENSE`

*   **Proposed Changes**: None.

#### Pull request 2: learn and delegation

#### 13. `agents/lens.md`, `agents/review.md` (Create)

*   **Type / Scope**: OpenCode agent files, frontmatter only.
*   **Proposed Changes**: The content of "Subagents and permissions".

#### 21. `skills/oc-learn/SKILL.md`, `commands/learn.md` (Create)

*   **Type / Scope**: Skill, user only, and its command.
*   **Proposed Changes**: New text: the steps of "`/learn`" and the format of "The rule folder". From `jag-standards` it keeps two parts: the criteria to discard a lesson, as the refusal of general advice, and "one imperative sentence". The sections "Record a lesson", "Propose" and "Interception guardrail" do not move.

#### 22. `skills/oc-review/SKILL.md`, `commands/oc-review.md` (Create)

*   **Type / Scope**: Skill that the user or the model starts, and its command.
*   **Proposed Changes**: The body of `pi-orchestraitor/agents/review.md` with the changes of "Delegation and the result check".

#### 23. `skills/oc-lite/SKILL.md`, `skills/oc-lite/references/cold-read.md`, `commands/lite.md` (Create)

*   **Type / Scope**: Skill, user only, with one reference file, and its command.
*   **Proposed Changes**: Port `jag-lite` with its six phases and its status line. The `Goal` says that one phase runs for each user instruction. Phases 3 and 5 use the agent `review` and the briefs of "Reviews in `oc-lite`". Phase 4 has the choice of "Where the execution phase runs". The result check replaces the reviewer rule. `cold-read.md` is a copy with no change.

#### 24. `skills/oc-brainstorm/SKILL.md`, `skills/oc-brainstorm/references/lenses.md`, `skills/oc-brainstorm/assets/brief-template.md`, `commands/brainstorm.md` (Create)

*   **Type / Scope**: Skill, user only, with one reference file and one template, and its command.
*   **Proposed Changes**: Port `jag-brainstorm`. The `Goal` says that no subagent starts before the user confirms the hypothesis. Start one `lens` subagent for each lens in one response. Each prompt has the confirmed hypothesis, the paths and the row of the lens. The skill applies "Wait for all" before it writes the concept report. Print the agent and the number of lenses before the start. Copy the lens table and the brief template.

#### 25. `README.md` (Modify)

*   **Type / Scope**: User guide.
*   **Proposed Changes**: Add the four commands to the table, and a section on `/learn` and the rule folder.

#### 26. Adversarial review (no file of its own)

*   **Type / Scope**: Review of the full change, after item 25.
*   **Proposed Changes**: Run `/code-review` at the level `high` on the difference between the tag `pre-rebuild` and the head of pull request 2. Apply each accepted fix as a commit in pull request 2. Record the findings that are not fixed, with the reason, in the pull request description.

### Verification Plan

*   **Compilation/Build**: None. The harness has no build step.
*   **Unit Tests**: `make test`, which runs `node --test` on `tests/harness.test.mjs` and `tests/install.test.mjs`.
*   **Static Analysis & Linting**: `make lint`, which runs `bash -n` on `make-scripts/*.sh`.
*   **Test Coverage Requirement**: Each action of `install.sh` has a test. No percentage target.
*   **E2E/Integration**: No script. The checks below need OpenCode 2.6.1, the tested version, and a model. If a check fails, stop and change the technical plan before the merge. Record each result in the pull request description.

| Pull request | Manual check | Expected result |
| --- | --- | --- |
| 1 | Run each of the five commands one time in the OpenCode TUI | Each one loads its skill |
| 1 | Paste the fragment, start OpenCode again in this repository, and ask the main session for rule C5 | It gives the rule |
| 2 | With Engram connected, tell the main session to start a `lens` subagent and a `review` subagent that list their tools | `glob`, `grep`, `read`, `skill` only |
| 2 | Tell the main session to start a `lens` subagent that gives rule C5 and reads one file in `.ai/plans/` | It gives the rule and the file text |
| 2 | `/learn` with no text, and `/learn` with a lesson that a rule covers | The first lists the rules. The second changes one line and adds none |
| 2 | `/oc-review` with no arguments | It reviews the uncommitted changes |
| 2 | `/learn tests go in tests/` in a scratch repository | One new rule line. The answer shows the line, the path and `git status --short` |
| 2 | Run `/lite` to the plan review with `agents.review.model` set to a model that does not exist | The answer says "not run", shows the state, and asks the user |
| 2 | Run `/lite` to the diff review with a valid model | The review ends with `Rules applied:`, `Rule findings:` and `Not checked:` |
| 2 | Run `/brainstorm` and confirm the hypothesis | Four `lens` subagents start in one response, and the concept report names each lens |
| 2 | In phase 4 of `/lite`, say "run the execution in `general`" | One `general` subagent starts. The main session then reports the changed files and the unchecked items |

--------------------------------------------------------------------------------

*Drafted with EGM*
