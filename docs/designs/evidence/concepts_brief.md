# OpenCode 2 harness rebuild

- **Author:** Andresnator
- **Date:** 2026-12-18
- **Mode:** BRAINSTORM, seven lenses
- **Context file:** `concepts_context.md`

## Overview

### The concept

Delete the content of `agents-orchestrator`. Build a small harness for OpenCode 2 only. Bring these parts from the Pi harness `pi-orchestraitor`:

- `/ask`: explain the installed skills and recommend one.
- `/learn`: a lesson becomes a rule in `.ai/standards/` after the user approves. No guardrails.
- The skills teach, plan, lite, and brainstorm with lenses.
- Read-only agents with no conversation history, for the lenses and the reviews.
- A plugin that puts the active rules in the prompt of each agent.
- A simpler install method than the current bash installer.

### The main result

The concept is not ready to build. Only two steps can start now: a test of the OpenCode behavior, and a tag on the current repository.

The seven lenses agree on five problems:

1. Rule delivery to subagents is not confirmed. The lenses and the reviews run in subagents. (Closed after the review: the probe in section 2 confirmed it on OpenCode 2.6.1.)
2. `/learn` has no evidence of need, and it is the most expensive part.
3. "No guardrails" does not say if the write block on `.ai/standards/` stays. Without it, the approval is a promise of the model.
4. The Pi skills read result fields that the OpenCode delegation tool possibly does not have. A failed review can then look like an approval. (Narrowed after the review: the probe shows that a failed child reports `state="error"`, so the skills can read it.)
5. The concept states no problem, no user, no success measure and no stages.

### Reviewer status

| Lens | Status | Note |
| --- | --- | --- |
| `egm-design` | completed | It read some Pi modules in part only |
| `egm-codebase-details` | completed | It also read an OpenCode source clone on disk |
| `egm-zoom-out` | completed | |
| `egm-comprehension` | completed | |
| `egm-implementation-readiness` | completed | |
| `egm-structural` | completed | |
| `egm-inventive-catalyst` | completed | |

Each reviewer read its persona file. No reviewer ran code. All findings come from files on disk.

### The context file changed during the review

A new section appeared in `concepts_context.md` (lines 64 to 76) after the review started. Two reviewers read it: `egm-inventive-catalyst` and `egm-codebase-details`. The other five worked from the older text.

The new section changes one point:

- Before: no confirmed way for a plugin to add text to a system prompt.
- After: `ctx.session.hook("context")` with `event.system.push` is documented for the agent loop.
- Not changed: the documentation does not say that the hook runs for subagent sessions.

This brief uses the newer text. Where five lenses called the full injection "unverified", this brief limits that finding to subagent sessions.

### Evidence levels in this brief

| Label | Meaning |
| --- | --- |
| Documented | Stated in `concepts_context.md` |
| On disk | Supported by a file in one of the two repositories, written for an earlier OpenCode |
| Clone | Read from the OpenCode source clone at `pi-orchestraitor/.ai/absorb-src/opencode`, version 2.6.1. Not run, and not the released 2.5.1 |
| Unverified | None of the above |

## Analysis

### 1. Rule delivery to each agent and subagent

**Status of the central point.**

- Main session: documented. The `context` hook can add system text.
- Subagent sessions: confirmed on OpenCode 2.6.1 after the review. See "Probe results" in section 2.
- Clone: the hook runs for each primary request with the agent ID, and a child is an ordinary session. This suggests that one hook covers both. It is not proof.

**What does not move from Pi.** Pi uses two paths. The main session gets a prompt section (`extensions/standards.ts:39-44`). A child gets the rules from the Pi subagent runtime (`extensions/learn/inject.mjs:48-54`). The runtime is not ported, so the child path has no source.

**Fallbacks if the hook does not run in subagents, in order of preference.**

| Fallback | How it works | Weakness |
| --- | --- | --- |
| `execute.before` on the delegation tool | The plugin prepends the rules to the child prompt. The hook is documented | The tool name and the input field are unverified. The rules sit in the first user message, not in the system prompt |
| Native `instructions` config key | A project entry such as `.ai/standards/*.md` loads the rule files. No plugin code | Clone only. It loses the 800-token budget, the filter for retired rules and the cut of the `Why:` text |
| Compile at write time | `/learn` writes one file of active rules, or a marked block in `AGENTS.md` | Unverified that subagents load `AGENTS.md`. Two copies of a rule can drift |
| The skill pastes the rules in each brief | The skill writes the brief, so it can add the rules. `oc-review` does this today | It depends on the model |
| "Read `.ai/standards/`" pointers | The current repository method (`AGENTS.md:5-7`) | Pi rejected it as unreliable (`designs/learn-loop.md:34`). Last resort |

**A design point from two lenses.** Rules change only when `/learn` writes. A native instruction file is then enough, and the injection needs no plugin. The design lens prefers this as the primary design, not as a fallback.

**An existing plugin.** `opencode-rules` 2.0.0 delivers rule files through the `prompt` and `context` hooks. It reads fixed folders, not `.ai/standards/`. It does not state subagent support, and it calls its APIs experimental.

**Missing in the concept.**

- A definition of "active rule". In Pi it is a rule that is not retired, inside an 800-token limit.
- A way for the user to see which rules reached a prompt.
- A message when the standards folder cannot be read. Pi hides that error (`extensions/standards.ts:42`).

One cheap check exists. The Pi agents must cite a rule by its ID, or say that their context holds none (`agents/explore.md:8`). Keep that sentence.

### 2. The test before the build

Pi ran a probe before it wrote production code (`designs/learn-loop.md:441-450`). This concept has none. Five lenses ask for one.

Build one plugin outside the repository, on `@opencode/cli` 2.5.1. Add a rule with a known marker. Point a provider at a local endpoint that records the request body. Read the system text of the main request and of the child request.

The test must answer these questions:

1. Does the `context` hook run in a subagent session, and does the event name the agent?
2. What is the name of the delegation tool, and what is its input field? The clone says `subagent`; the context file and the current agents say `task`.
3. What does the tool return when a child fails, stops or returns nothing?
4. Do several delegation calls in one turn run at the same time?
5. Does the child request hold messages of the parent?
6. Does `edit: deny` also stop a write from the shell?
7. Does a path pattern work with `edit: ask`?
8. Does a plugin file in `plugins/` load with no config entry?
9. Can a plugin command end with no model turn, and does it get its argument text?
10. Can a server plugin ask the user a question?
11. Do subagents load `AGENTS.md`?

Record the OpenCode version with the results. Nothing in this repository was checked on 2.5.1. The installer floors are 1.17.15 and 2.0.28 (`installers/opencode.sh:12-13`).

#### Probe results (2026-12-18, after the review)

The author ran a probe on the installed OpenCode 2.6.1, with `opencode run --standalone --auto --format json`. The probe was one local plugin in `.opencode/plugins/probe/index.ts` of an empty Git repository. The plugin logged each hook event to a file. The lenses did not see these results. They replace the "unverified" label for questions 1 to 5, 8 and 11.

| Question | Result | Evidence |
| --- | --- | --- |
| 1 | Yes. The `context` hook runs in each subagent session. The event has `sessionID` and `agent` (`build` for the main session, `general` for the child) | The plugin pushed a rule with a code word into `event.system`. The main session and the subagent each gave the code word. The subagent used no tool |
| 2 | The tool is `subagent`. Its input is `{ agent, description, prompt }` | The hook log and the tool call in the run output |
| 3 | A start is not a result. The call returns `status: "running"` at once. The result comes later as a `<background-result kind="subagent" state="...">` message. An agent with a model that does not exist gave `state="error"` and the text `Model unavailable`. An agent name that does not exist failed the call at once with `Unknown agent` | Three calls in one run. Not tested: a child that stops, times out or returns no text |
| 4 | Yes. Two calls in one response started 5 ms apart and ran `sleep 8` at the same time | Timestamps in the hook log |
| 5 | No. The first request of a child had one message. A marker from the parent prompt was not in the child messages | The plugin searched `event.messages` of each session |
| 8 | Yes. A plugin under `.opencode/plugins/<name>/index.ts` loads with no config entry and no `package.json` | The plugin logged its load with the version |
| 11 | Yes. The text of the project `AGENTS.md` was in the request of each subagent | The plugin searched for a marker from `AGENTS.md` |

Two more results:

- **A plugin can block a write.** A `ctx.tool.hook("execute.before", ...)` callback that throws stops the `write` tool. The model gets the error text, and no file is written. Not tested: a write through the `shell` tool with a redirect.
- **The plugin needs no import.** A default export of a plain object `{ id, setup }` loads. The `@opencode/plugin` dependency is optional for a small plugin.

Questions 6, 7, 9 and 10 are still open. The approval form of `/learn` depends on 9 and 10.

Effect on the analysis:

- Section 1: the `context` hook is enough for the rule delivery. The fallback paths are not necessary.
- Section 6: a child starts with no parent history, so the cold-read review of lite keeps its value.
- The "reviewer rule" of `jag-lite` and `jag-brainstorm` must read the `state` of the background result, not the return value of the call.

### 3. `/learn` without guardrails

**No evidence of need.** The author has no repeated correction in OpenCode. The earlier Pi loop did not run. The Pi guardrail registry has zero entries. `/learn` merged in Pi a few days ago.

**Cost.** The Pi code is about 1,990 lines before tests. The cut is not a subset:

- `extensions/learn.ts:6-10` imports five guardrail modules.
- `learn/propose.mjs`, `learn/review.mjs` and `learn/registry-rows.mjs` import guardrail code.
- `learn/inject.mjs:2` imports one line from the subagent runtime.

No file in `learn/` or `standards/` imports the Pi package. The remaining logic is plain Node.

**The write block is not decided.** In Pi the block on model writes to `.ai/standards/` is separate from the guardrails (`extensions/standards.ts:69-79`). It makes "after the user approves" true in code. The concept does not say if "no guardrails" removes it. If it does, the model can edit a rule directly. A port must also cover the OpenCode `patch` tool.

**The approval step has no confirmed equivalent.** Pi uses a 413-line TUI questionnaire and confirm dialogs. The context file confirms commands and hooks only. Three forms are possible:

| Form | Cost | Weakness |
| --- | --- | --- |
| A plugin dialog | Highest. The primitive is unverified | Blocked until the test answers question 10 |
| The native permission prompt (`edit: ask` on `.ai/standards/**`) | Low. No approval code | Path patterns are unverified. The shell can still write |
| The model proposes, the user says yes, `git diff` shows the change | Lowest. One command file of about 15 lines | The approval is a convention |

**Parts of the Pi design that lose their base.**

- A repeated lesson escalates to a guardrail (`designs/learn-loop.md:129-133`). Without guardrails, a rule that fails can only be reworded.
- A rule retires only when a guardrail replaces it. The concept gives no way to remove a rule.
- Pi records `/learn <text>` with no model turn. A command file costs one turn.
- Pi shows "3 lessons pending" at session start. An equivalent is unverified.

**Two meanings of "lesson".** In `/learn` a lesson is one recorded correction. In teach a lesson is a teaching unit in `.ai/learning/`. A new user can type `/learn event sourcing` and record a correction by mistake.

**Storage is not stated.** In Pi the rules are per repository and tracked. The pending lessons are in the Git folder, in a file named `pi-lessons.jsonl`. A repository used with Pi and OpenCode would share the inbox, the ledger and the ID sequence.

### 4. Verdict per component of pi-orchestraitor

| Component | Verdict | Reason |
| --- | --- | --- |
| `jag-plan` (37 lines) | Keep, small text edit | No Pi tool. The current `oc-plan` (105 lines) has more modes |
| `jag-teach` (67 lines, 7 templates) | Keep, small text edit | No Pi tool. It names Context7. One lens asks if stage 1 needs it |
| `jag-ask` (67 lines) | Rewrite for OpenCode | It calls `skill_registry`, finds skills by the `jag-` prefix, and explains guardrails in about 30 lines |
| `jag-brainstorm` (43 lines) | Rewrite for OpenCode | It calls `subagent_run` and reads `status`. `references/lenses.md` and the brief template copy as is |
| `jag-lite` (70 lines) | Rewrite for OpenCode | It calls `subagent_run` and reads `status` and `diagnostic`. `references/cold-read.md` copies as is |
| `jag-standards` (64 lines) | Rewrite for OpenCode | It is the model half of `/learn`. The concept does not name it |
| `jag-retro` (90 lines) | Drop the Pi text | It needs `retro_sources`, which cannot move. The current `oc-retro` is the native base, if retro is in scope |
| `jag-rfc`, `jag-wait-what`, `jag-agent-docs` | Not decided | The wanted skills refer to them. Port them or cut the references |
| `standards/init`, `ledger`, `jsonl`, `sanity` (about 550 lines) and tests | Keep as a library | Plain Node |
| `learn/inbox.mjs`, `learn/inject.mjs` and tests | Keep, one edit each | Plain Node. The 800-token fit is in `inject.mjs` |
| `standards.ts`, `learn.ts`, `learn/propose`, `review`, `upkeep` | Rewrite for OpenCode | Pi extension API. About half of `learn.ts` is guardrail flow |
| `learn/registry-rows.mjs`, `standards/migrate.mjs` (361 lines) | Drop | They serve guardrails and older Pi installs |
| Guardrails (1,254 lines) | Drop | Author decision |
| Subagent runtime (30 modules, 6,624 lines) | Drop | Author decision. OpenCode has native delegation |
| Agents `explore` and `review` | Rewrite for OpenCode | The `review` body has the value. Clone: OpenCode has built-in `explore` and `general`, so the Pi names collide |
| Agents `implement` and `general` | Drop | Lite executes in the main session |
| Tiers and model profiles | Drop | No wanted skill passes a tier |
| `mcp.ts` (49 lines) | Rewrite as config entries | The codemode exposure and the child-deny default are Pi runtime behavior |
| Models UI, skill registry, UI modules | Drop | The questionnaire in `ui/questions.ts` has no confirmed equivalent |
| Prompts (`ask.md` and others) | Rewrite as OpenCode commands | `ask.md` calls `skill_registry` |
| `install-pi.mjs` | Drop | It calls `pi install` |
| `designs/learn-loop.md` (946 lines) | Keep as a source | It states the problem, the limit and the rule format |

### 5. Verdict per component that exists only in agents-orchestrator

The author decided that the current content is not kept. This table records what that decision costs. It does not argue to reverse it.

| Component | Verdict | What the concept loses |
| --- | --- | --- |
| `oc-factory` (79 lines, `factory.sh` 561, test 507) | Drop | Parallel tasks in worktrees. Nothing in the concept replaces it |
| `oc-build` (99 lines) | Drop | Plan execution with resume and a deviations record. Lite has no resume |
| The IDSD format and the 80-line limit | Decision necessary | `CONTRIBUTING.md` requires them. `jag-retro` has 90 lines |
| `oc-review` (80 lines) | Use as a source | Its rule for a malformed judge reply (line 37) is the pattern the new reviewer rule needs |
| `oc-plan`, `oc-teach`, `commands/ask-me.md`, `agents/scout.md` | Use as a source | They are already in OpenCode form. One lens says that only brainstorm, lite and `/learn` are missing here |
| `oc-retro` and `/retro` | Decision necessary | Added recently (commit `6643510`). It needs no Pi tool |
| The other `oc-*` skills and commands | Drop | 28 skills and 8 commands in total |
| `agents/orchestraitor.md`, `agents/worker.md` | Drop | The primary agent routes to skills that will not exist |
| `installers/opencode.sh`, `installers/lib/common.sh` | Replace | See section 8 |
| `make-scripts/mcp.sh`, `scripts/jsonc-array.py` and tests | Keep until a replacement exists | Entries already written become foreign if the code goes first |
| `opencode-models-presets`, `opencode-skill-registry` (npm plugins) | Decision necessary | They give the `/models-profiles` screen and skill discovery for `/ask` |
| `tui-plugins/subagent-statusline/` | Drop | The only OpenCode 2 plugin code in the repository |
| `docs/lm-studio.md`, `docs/opencode-db-growth.md`, `docs/hot-reload.md` | Keep the facts in a notes file | `hot-reload.md` was validated on 1.17.15 only |
| `global/AGENTS.md` | Rewrite | It carries the "assume, note, continue" policy |
| `standards/`, `CONTRIBUTING.md`, `AGENTS.md` | Rewrite in the reset commit | See section 9 |

A further risk: a harness of 28 skills exists here, and its author does not have it installed. Without a use criterion, the rebuild can end the same way.

### 6. Agents, read-only access and models

**Agent count.** The wanted features use two Pi agents only: `explore` for lenses and `review` for reviews. A lens arrives as a table row in the instruction, so one agent serves all lenses.

| Option | For | Against |
| --- | --- | --- |
| One read-only agent | Smallest. The brief sets the lens or the review | One model for cheap lenses and for deep reviews |
| Two read-only agents: a fast one for lenses, a deep one for reviews | Each can have its own model. The skill picks the agent, and that is the tier | Two files with almost the same body |
| Built-in `explore` plus one new `review` agent | One new file | Clone only. The built-in agent is not under harness control |

No lens supports a custom primary agent or an implementer agent.

**Tiers.** The question disappears with one or two agents. `agent.<name>.model` in `opencode.json` is already the one place to change a model. `variant` can make the deep agent the same model at a higher effort. The per-task tier choice of Pi is lost.

**Models stay out of agent files.** The current rule is "no model in the agent file" (`docs/agent-models.md:3`). Keep it and ship a config fragment. Unverified: which model an agent with no assignment gets.

**"Read-only" is not true today.** `agents/scout.md:4-8` sets `"*": allow` and denies only `edit`, `task` and `question`. The shell can still write. Pi readers have no shell. The diff reviewer needs Git, so the author must decide if reviewers get the shell.

**"No conversation history" is unverified.** The context file does not say that a child session starts with no parent messages. The cold-read review of lite has no value if the child sees the parent history.

**The result rule must change.** Both delegating skills count a child only when `status` is `completed`. Clone: the native tool returns `status: "running"` and the result arrives later as a message. Replace the status check with a content rule: each child ends with a fixed last line. A reply without that line counts as "not run".

**Cost.** A brainstorm starts four children by default and seven at most. Each child pays for the system prompt, the rules and the tool schemas. The user has no view of which model runs. Print the agent and the model before the lenses start. Keep four lenses as the default.

**Names.** The prefix decides what `/ask` can find: `jag-ask` filters on `jag-`, `ask-me` filters on `oc-`. The concept fixes no prefix. `/ask`, `/learn` and `/plan` are generic names, and a collision with built-in commands is unverified. In Pi most skills are user-only (`disable-model-invocation: true`). An OpenCode equivalent is unverified. If the model can start lite, the "one phase per user instruction" rule is lost.

### 7. MCP configuration

**What exists.** `make-scripts/mcp.sh` (201 lines) adds Context7 and Engram to the global config.

Defects and risks in it:

- On a new config it writes the 1.x shape `mcp.<name>`, also on OpenCode 2 (lines 53-65).
- No agent restricts MCP. Each child pays for each schema.
- `engram setup opencode` writes its own plugin and a TUI statusline, outside any harness manifest. It also writes an `enabled` key that the 2.x schema rejects.
- No check that a server connects.
- No rule says when to use Engram and when to use `/learn`. Both answer "remember this".

What it does well: it never replaces an entry that it did not write, and it never writes the Context7 key.

**What Pi does better.** It keeps the schemas out of the prompt, gives children no MCP by default, and blocks Engram writes from pane tasks. No OpenCode equivalent is confirmed. "How to improve it" has a partial answer only.

**Improvements that the lenses support.**

1. Write only the 2.x shape `mcp.servers`. That removes the 1.x branch.
2. Deny MCP to the lens and review agents. A lens with Engram gets project history by another path. The mechanism is unverified, and a deny can leave the schema in the prompt.
3. Give Context7 to one reader agent only. The main session delegates document lookups. This costs one delegation per lookup.
4. Leave Engram to its own setup command. Keep `--tools=agent`.
5. Keep MCP outside the core install, as an optional target or a README fragment.

Only teach uses Context7. None of the six features uses Engram. One lens says that MCP setup does not belong in this harness.

### 8. Install method

**The size is wrong in the concept.** The install tooling is about 2,750 lines, not 1,400:

| File | Lines |
| --- | --- |
| `installers/opencode.sh` | 802 |
| `installers/lib/common.sh` | 579 |
| `scripts/jsonc-array.py` | 686 |
| `scripts/orchestration-permissions.sh` | 353 |
| `make-scripts/mcp.sh` | 201 |
| `make-scripts/mini.sh` | 88 |
| `make-scripts/default-agent.sh` | 46 |

**The size comes from requirements, not from bash.** The Makefile is already the entry point. The lines serve JSONC edits that keep comments, an ownership manifest, plugin registration, a transaction with rollback, version gates and uninstall. `make` removes none of this if the harness still writes `opencode.json`.

**The three options.**

| Option | For | Against |
| --- | --- | --- |
| Current installer | It works. It has rollback, manifest, status and uninstall | Its size. No test covers `installers/opencode.sh`. Most of it protects parts that will not exist |
| `make` with symlinks | About 10 lines for the links. Uninstall removes a link only when it points into this repository, so no manifest is necessary | Symlinks cannot merge `opencode.json`. No rollback. A plugin that fails to load is silent |
| APM | Lockfile and drift audit | It skips hooks for OpenCode and has no model mapping. A second mechanism is still necessary. It adds Python and a draft schema |
| Rulesync | It covers models, permissions and a global mode | It adds an intermediate format for one target. Its value is the second target, which is deferred |

**Result.** Six lenses prefer `make` with symlinks. No lens supports a packaging tool now. Consider Rulesync again when the Claude Code target returns.

**The condition.** `make` stays small only under one rule: the harness never writes a user config file. Model and MCP settings are then a printed fragment that the user pastes. `make doctor` reports what is missing. If the author wants an automatic merge, one small Node script or `jsonc-array.py` must stay.

**Unverified points for the install.**

- Does a plugin file in `plugins/` load with no registration? If not, the config edit returns.
- Can plugin code be a symlink? The current installer copies TUI sources.
- Which folder holds skills? The current installer links to `skills/`; APM writes `.agents/skills/`.
- Global scope, project scope, or both? A project-scope install possibly needs no install step.

A plugin needs a restart after each change. `--reload` does not reload plugin code.

### 9. The delete step and the repository governance

A literal delete breaks the repository's own rules:

- `make test` fails on an empty tree (`make-scripts/test.sh:9`). `Makefile:6` lints globs that will match nothing.
- `.githooks/pre-push` runs `make test`, so each push is blocked.
- No `.github/` folder exists. The hook is the only gate.
- `AGENTS.md` orders a read of `CONTRIBUTING.md` before each change.
- `CONTRIBUTING.md` fixes "three agents and no more", the `oc-` prefix, the IDSD format, the 80-line limit and "do not track `.ai/`".
- `.gitignore:7` ignores `.ai/`. This repository cannot use its own `/learn`.
- `standards/glossary.md` defines terms of the deleted harness.
- `concepts_context.md` is not tracked and would be lost.

"Standards" has three meanings now: `standards/` (contributor rules, not installed), `global/AGENTS.md` (installed rules), and `.ai/standards/` (rules that `/learn` writes). Commit `588dbd2` made `standards/` repository-only. The concept reverses that with a different folder and a different rule format.

Before the delete, run the current uninstall if a manifest exists. Only that code removes its config entries.

### 10. Contradictions and how to remove them

| Contradiction | Resolution | Status |
| --- | --- | --- |
| Rules in each prompt, but more prompt text costs tokens | Port the 800-token fit, which replaces the largest group with a file name and IDs | Plain Node, portable |
| Free writes, but real approval | The native permission prompt on the rule folder is the approval | Path patterns unverified |
| No write checks, but rules can be wrong | Check at use time: the review agent reports rules that conflict. Keep the 240-character limit and the no-links rule | Prompt only |
| A small harness, but several lenses | One agent; the lens is a row in the brief | Used in Pi today |
| Tiers, but a model per agent | Two agents with the same body and different models | Documented config keys |
| A simple install, but a config merge | Split by kind: symlinks for files, a printed fragment for config | Depends on plugin auto-load |
| No history, but the task must be known | The parent writes the hypothesis to a file and passes the path to each lens | Used in Pi today |
| Delete everything, but keep what was learned | Tag the last commit. Carry a short notes file with the facts | Some facts can be stale for 2.5.1 |

One open design point: should lenses get the rules? Pi notes that rules make a lens less of an outside reader (`skills/jag-brainstorm/SKILL.md:33`).

### 11. What the concept does not state

- The problem. Nothing says what fails for the user today.
- The user. One person, or other people who install it.
- A success measure, for example "used in N real changes in 30 days".
- A size budget for "small": the count of skills, agents, commands and plugin lines.
- The text that the user types for each of the six features.
- The scope of the rules: project only, or also global.
- A table of each `.ai/` folder: path, tracked or ignored, and who writes it.
- Install, update and uninstall behavior.
- A test strategy. The plugin needs pure modules under `node --test`, a thin adapter, and one host test outside `make test`.

## Goals vs. Non-Goals

### Goals

- A harness for OpenCode 2 only, with few skills.
- `/ask`: explain the installed skills and recommend one.
- `/learn`: a lesson becomes a rule in `.ai/standards/` after the user approves.
- The skills teach, plan, lite and brainstorm with lenses.
- Read-only agents with no conversation history, for lenses and reviews.
- The active rules reach the main agent and each subagent.
- A failed lens or review is reported as "not run", not as an approval.
- An install method that is smaller than the current tooling.
- A documented way to set the model of each agent.
- A documented MCP configuration for Context7 and Engram.

### Non-Goals

- A shared layer for Claude Code and OpenCode.
- The Pi guardrails: registry, proofs and escalation.
- The Pi subagent runtime: worktrees, panes, apply-back and limits.
- Tiers as a runtime concept.
- `/learn` that creates agents. It creates standards only.
- The current `oc-*` skill set as a product. Parts can serve as source text if the author permits.
- A packaging tool in the first stages.

### Not decided

These items are neither goals nor non-goals until the author decides:

- The write block on `.ai/standards/`.
- Retro, `jag-standards`, RFC and wait-what.
- A standalone review skill. The concept names "reviews" but lists no review skill.
- Automatic edits of `opencode.json`.
- MCP setup inside the harness.

## Alternatives Weighed

### Rejected by the author

| Alternative | Reason |
| --- | --- |
| A shared abstraction layer for Claude Code and OpenCode now | Rejected by author: OpenCode is the urgent case; unification is deferred |
| Port the Pi guardrails | Rejected by author: wants `/learn` without guardrails |
| Port the Pi subagent runtime | Rejected by author: OpenCode has native delegation |
| Keep the current repository content | Rejected by author: rebuild from the best of Pi |

### Open alternatives from the lenses

| Alternative | For | Against | Source lenses |
| --- | --- | --- | --- |
| Stage 1 with markdown only: no plugin, no config writes, a rules file loaded natively, `/learn` as a command file | Cheapest. It produces the use evidence that is missing. Target under about 500 lines | Each capture costs a model turn. Approval is a convention. It depends on native loading in subagents | zoom-out, design |
| Rules through the native `instructions` key in place of a plugin | No plugin code. Files reload on change | Clone only. No token budget and no filter for retired rules | codebase-details, design |
| Use `opencode-rules` for delivery and build only `/learn` | Less code to own | Fixed folders, experimental APIs, no stated subagent support | inventive-catalyst |
| Two delivery points with one builder: the `context` hook and `execute.before` on the delegation tool | It works if the hook does not reach subagents | Double injection if both run. Needs a marker | inventive-catalyst, structural |
| Port plan, teach, ask and the read-only agent from the `oc-*` files, not from `jag-*` | Those files are already in OpenCode form | It touches the author's decision on current content. The author must say if "not kept" forbids this | zoom-out |
| Use the built-in `explore` and add only `review` | One new agent file | Clone only | codebase-details |
| `/learn` in one step with no inbox | It drops the inbox, the session notice and the main-checkout rule | It interrupts the task | inventive-catalyst |
| README table in place of `/ask` | No token cost for four skills | The author asked for `/ask` | zoom-out |
| Four lenses only; delete Cost, Migration and Observability | Those three aim at services with load and users | Less coverage | zoom-out |
| APM or Rulesync as the installer | Lockfile, drift audit, model feature | See section 8 | all lenses reject for now |

## Key Decisions & Staging for Next Steps

### Decisions that the author made after the review

| Decision | Reason |
| --- | --- |
| The rule delivery uses the `context` hook of one local plugin | The probe confirmed it for the main session and for subagents on OpenCode 2.6.1 |
| `/learn` starts as one skill, with no inbox and no write block | No real case in OpenCode justifies the full loop. The model writes the rule in `.ai/standards/`. The author approves it in `git diff` |
| The rule format is the same that a later full loop can use | A change to capture, proposal and code-written rules stays possible without a migration |
| Each rule reaches all agents by default. A rule can have an optional mark, for example `agents: review` | Pi removed its role indexes (decision D10 of its design). A wrong mark hides a rule with no signal |
| The plugin has a size limit for the injected rules. Over the limit, it gives a warning and does not cut rules silently | The warning is the signal to start to mark rules by agent |

| No orchestrator agent. The main session is the built-in `build` agent, and the skills say when to delegate | The `subagent` tool is available to the main session. A route table in an agent file is not necessary |
| The built-in `general` agent writes code on demand | It has `edit`, `write` and `shell`. One writer at a time, because it shares the working tree. Deny `subagent` to it so that delegation stays one level deep |
| Two new subagents, `lens` and `review`, as files with frontmatter only: description, mode and permissions that deny edits. No prompt body | The instructions stay in the skills, in one place. The agent file sets only the access and the model slot |
| Models stay in `opencode.json`: a cheap model for `lens`, a strong model for `review`, a mid model for `general` | OpenCode assigns a model to an agent and has no tiers. Two slots give two cost levels. The `subagent` tool has no model field |

| The install is global only, with symbolic links. `make install` links `skills/`, `agents/`, `commands/` and `plugins/` into `~/.config/opencode/`. `make uninstall` removes the links | A `git pull` updates the harness. The repository must stay in its place. The install per project and the filter by skill status are dropped |
| The harness never writes `opencode.json`. `make install` prints the model fragment for `lens`, `review` and `general`. `make check` reports missing links and missing model assignments | Most of the current install tooling (about 2,750 lines) exists to edit the user config safely |
| Context7 and Engram are added with OpenCode commands and `engram setup opencode`, if a test confirms them | This removes `make-scripts/mcp.sh` and `scripts/jsonc-array.py` |

| The first version has seven skills: `ask`, `learn`, `teach`, `plan`, `lite`, `brainstorm` and `review` | The author asked for six. `lite` needs the review instructions, and the agents have no prompt body, so `review` is a skill |
| A Git tag marks the current repository before the delete | `oc-factory`, `oc-build` and the other `oc-*` skills stay recoverable. Other skills enter later, one at a time, when a real case asks for one |

| The author added two skills: `show-me` and `wait-what`. The first version has nine skills | Both answer inline only. They write no file, start no subagent and need no plugin. `jag-show-me` has 642 words and `jag-wait-what` has 168 |

The skill list answers question 16: `wait-what` is in. Retro, `jag-standards` and RFC are out of the first version.

The author also accepted these defaults for the smaller questions (1, 2, 7, 8, 9, 14, 15, 17, 19, 20, 21, 24 and 25):

| Topic | Default |
| --- | --- |
| User | The author only. No support for other installers |
| Success | After one month, the author repeats fewer corrections, and `lite` and `brainstorm` run with no delegation failure. No counter exists: this is the judgment of the author |
| Remove a rule | Delete the line by hand, or ask the model. No ledger of IDs |
| Format of `.ai/standards/` | The Pi format: one line for each rule, one file for each topic. A repository with the two harnesses shares the rules |
| Name | `/learn` keeps its name |
| Shell | `lens` has no shell. `review` has the shell, with a limit to read-only Git commands if OpenCode permits it |
| Who starts a skill | Only the user starts `lite`, `brainstorm`, `teach`, `show-me` and `wait-what`. The model can load `plan` and `review` |
| Prefix | The skills keep the `oc-` prefix |
| Source text | The `jag-*` skills of Pi. The `oc-*` text is a second source where it is better |
| Rules of `CONTRIBUTING.md` | Keep "no model in the agent file" and English STE. Examine IDSD and the 80-line limit during the rewrite |
| `standards/` of this repository | Move it to `.ai/standards/`. This repository is the first user of the plugin |
| MCP | Context7 and Engram. `lens` and `review` get no MCP. Not verified: that a deny also removes the tool schemas from the prompt |
| CI | None. The pre-push hook with `make test` stays |

All 25 questions of the list below now have an answer. The analysis sections above record the state before these decisions.

Not verified for the install: that `~/.config/opencode/plugins/` loads a plugin with no config entry, that OpenCode follows symbolic links for each folder, and that `opencode mcp` can add a server. These answer questions 18 (in part), 22 and 23.

Not verified for the agent decisions: the exact permission names on OpenCode 2.6.1 (the current agents deny `task`, and the tool is now `subagent`), a shell limit to read-only Git commands for `review`, and that a subagent loads a skill reliably.

These decisions answer questions 3, 4, 5, 6, 10, 11, 12, 13 and part of 14 of the list below.

### Decisions that the author must make

**Before the test.**

1. What problem does the rebuild solve, and what result shows success?
2. Is the harness for one person or for other installers?

**About `/learn`.**

3. Does "no guardrails" also remove the write block on `.ai/standards/`?
4. Which approval form: a plugin dialog, the native permission prompt, or a yes plus `git diff`?
5. Is `/learn` one step, or capture now and review later with an inbox?
6. Does stage 1 ship with a plugin, or with a command file and no plugin?
7. How does the user remove a rule, and what happens to a lesson that repeats?
8. Is `.ai/standards/` one format shared with Pi in the same repository, or a separate format?
9. Does `/learn` keep its name next to teach, which also uses "lesson"?

**About rule delivery.**

10. Which path: the `context` hook, the native `instructions` key, or `opencode-rules`?
11. If the hook does not reach subagents, is a static rules file acceptable?
12. Do lenses get the rules, or only the reviewer?

**About agents and models.**

13. One read-only agent, two, or the built-in `explore` plus `review`? Which model for each?
14. Do review agents get the shell?
15. May the model start a skill itself?

**About scope.**

16. Are retro, `jag-standards`, RFC, wait-what and a standalone review in scope?
17. Does "content not kept" forbid the `oc-*` files as source text for the port?
18. Which current parts stay: `mcp.sh` with `jsonc-array.py`, the two npm plugins?
19. Which rules of `CONTRIBUTING.md` stay: the agent limit, no hardcoded models, IDSD, the 80-line limit, the prefix?
20. Which prefix, and which typed names for the six features?
21. Does this repository track `.ai/standards/` and move its own `standards/` there?

**About install and MCP.**

22. May the harness write `opencode.json`, or does it only print a fragment and check?
23. Is the install global, per project, or both?
24. Is Engram part of this harness? Do the read-only agents get MCP?
25. Is real CI wanted? None exists today.

### Stages

Each stage ends with a check that a person can run.

| Stage | Work | Exit check |
| --- | --- | --- |
| 0. Freeze | Tag the last commit. Run the current uninstall if a manifest exists. Track `concepts_context.md` and this brief | The tag exists. No link in the OpenCode config folder points into the repository |
| 1. Test | The probe plugin and the eleven questions of section 2 | A result table with the OpenCode version. Each question has an answer |
| 2. Decide | The decisions above | Each has an answer in the design document |
| 3. Reset | One commit: delete the content, fix `Makefile` and `test.sh`, rewrite `AGENTS.md`, `CONTRIBUTING.md` and `standards/` | `make test` passes. A push succeeds |
| 4. Static layer | The read-only agents, plan, teach, `/ask`, `make install`, `make uninstall`, `make status` | Install into a scratch target. The skills run. Uninstall leaves no link |
| 5. Delegation | Brainstorm and lite, with the new result rule | A forced child failure is reported as "not run" |
| 6. Rule read path | The rule format and the chosen delivery path | The marker rule is in the main request and in the child request |
| 7. `/learn` write path | Capture, proposal, approval | A "no" writes nothing. A "yes" changes one rule file |
| 8. Config | Model fragment, MCP, `make doctor` | A second run changes nothing |

Stage 7 can be removed if stage 6 shows no use. Stage 8 is last because it can change the user config. Back up the config file first.

### Triggers for deferred items

| Deferred item | Evidence that starts it |
| --- | --- |
| Injection plugin, if stage 1 ships without one | A subagent breaks a written rule two times or more |
| Write block in code | The model edits the rule file without a request, one time or more |
| Inbox and later review | Lessons are lost because capture interrupts work |
| Second agent or a model per role | A measured cost or quality problem with one model |
| Lenses five to seven | A brief misses an objection that one of them would raise |
| MCP automation | A second machine or a second user |
| Packaging tool | The Claude Code shared layer returns |
| Retro | An explicit need |
