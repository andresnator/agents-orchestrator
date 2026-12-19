# Consolidated Review Report

- **Target:** `docs/designs/opencode-harness-rebuild.md` (632 lines; not edited during the review)
- **Date:** 2026-12-18
- **Stages run:** 5, 6, 7, 8, 9. Ten reviewer runs, none failed.
- **Mode:** started interactive; the author left after stage 6, so stages 7 to 9 ran with no checkpoint and no resolution step. No fix is applied.
- **Stage reports:** `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `implementation_readiness_report.md`

## Verdict

The document is not ready for implementation. The foundation has support from all reviewers: the reset, the symbolic-link install, "never write `opencode.json`", and the frontmatter-only agents. The open work is in three groups:

1. One architecture decision that the reviewers ask the author to open again (rule delivery).
2. Behavior defects that hold with any decision.
3. Contradictions inside the document, most of them between the technical plan and the detailed plan (Z4).

Raw counts by stage (before cross-stage deduplication): stage 5: 0 Blocker / 10 Major / 9 Nit; stage 6: 1 / 18 / 17; stage 7: 1 / 21 / 24; stage 8: 0 / 6 / 4; stage 9: 3 / 17 / 16.

The reviewers ran no code. Each claim about OpenCode comes from the local documentation copy, unless the row says "probe".

## Decisions for the author first

These are architecture decisions. No reviewer can make them, and they change which tasks below stay.

| # | Decision | Source | Effect |
| --- | --- | --- | --- |
| A | Deliver rules with the native `instructions` array and defer the plugin `oc-rules`, or keep the plugin | `zoom_out_report.md` M1; `intermediate_zoom_out_report.md` Z1 | With native delivery, tasks T1, T5, T6, T7, T16, T17 go away or become one sentence. Conditions: a new topic file loads only "on the next config change"; the glob also delivers `README.md` and `glossary.md`; delivery to subagents is not tested |
| B | Stage order: delegation before rules, or rules before delegation | `zoom_out_report.md` M2 | The author chose "rules before delegation" at the draft gate. The reviewer asks to open it again because the rule problem has no observed case in OpenCode |
| C | Keep the nine command files, or use `@oc-skill` | `zoom_out_report.md` M5 | Depends on probe point 2 below |
| D | `review` keeps four Git shell commands, or gets no shell and reads a diff file that the main session writes | `intermediate_zoom_out_report.md` Z5; `critic_report.md` D1 | With no shell, `lens` and `review` have the same permissions; the reviewer cannot run `git log` or `git show` |
| E | `lens` and `review` deny by server name, or deny `*` and then allow | `zoom_out_report.md` M4 | Removes the names `context7_*` and `engram_*` from harness files |
| F | Keep the MCP section and the `general` model slot, or remove them | `intermediate_zoom_out_report.md` Z2, Z3 | No skill starts `general`; the problem statement does not name MCP |
| G | Do the IDSD format and the 80-line limit stay | `implementation_readiness_report.md` B1 | Controls the form of all nine skills |

## Probe before any edit

One short run on OpenCode 2.6.1 decides four points (`intermediate_zoom_out_report.md`, section 3):

1. Do configured `instructions` reach a subagent? (Decision A)
2. Does a linked command file run, and does `/review`, `/plan`, or `/ask` replace a built-in command? (Decision C)
3. What is the `state` of a success, and what does a subagent with no text return?
4. Does a `*` deny remove the MCP tools from `lens`? (Decision E)

A fifth point costs little in the same run: does `git diff --output=<file>` write a file from `review`? (Decision D)

## Consolidated tasks

Status word `unverified` means that no reviewer checked the point against a file. Citations are to the target unless a path is given.

### 🔴 Blocker

| ID | Task | Citation |
| --- | --- | --- |
| T1 | The size "limit" is not a limit. Change the NFR to say that the text is not bounded and use one term ("threshold"), or add a real cap. Goes away with native delivery (A) | "Token cost": "adds at most about 800 tokens" against "The plugin `oc-rules`": "the plugin still injects all of them" |
| T2 | Say what each of the nine skills does: one "What it does" column in the skills table, and one line that names the default lenses | "Skills and who starts them"; items 18, 19: "Port `jag-show-me`" |
| T3 | Close the open decision in item 8 and correct its reason (`jag-teach` has 67 lines, `jag-show-me` 91). Add one "port rules" table for the ported skills (Decision G) | Item 8: "Decide in this rewrite if the IDSD format and the 80-line limit stay" |
| T4 | Give `make check` one mechanism or make it smaller: no JSONC reader exists, the rule report needs stage 3 code in a stage 2 file, and it cannot reach another repository. Simplest form: links only | Item 21: "Read the global `opencode.json` or `opencode.jsonc`"; "The rule folder": "`make check`, run in a repository" |
| T5 | Make the delegation host test something that can run, or replace it with one probe plus manual checks: `oc-lite` and `oc-brainstorm` wait for the user before they delegate | Item 36: "Two cases through `opencode run`" |

### 🟡 Major: behavior

| ID | Task | Citation |
| --- | --- | --- |
| T6 | `review` can write a file with `git diff --output=<file>`. Change the goal wording to "Readers have no edit tool", or remove the shell (Decision D) | Goals: "Readers cannot edit files"; "Subagents and permissions": "`git diff *`" |
| T7 | The `/learn` approval shows nothing for a new or ignored file. CUJ 1: the skill shows the line, `git status --short` lists a new file, and the skill reports when `git check-ignore` matches | CUJ 1: "`git diff` shows only that change" |
| T8 | Result rule: say which background result counts, remove the retry of an error state, say what the skill does after "not run", and add `steps` to the two agent files | "The result rule"; Goals: "A failed subagent is never an approval"; Open Questions "Subagent failure cases" |
| T9 | The size warning and the error line depend on the model, and "one time" has no mechanism. Delete the lines and let `/learn` report the size, or use a channel that code controls | "The plugin `oc-rules`", "Limit" and "Errors" |
| T10 | The "shared with Pi" claim does not hold (rules below `## Retired`, continuation lines, ledger IDs, frontmatter, `observed:` suffix, `# Title` and `Applies when:` lines). State that sharing is one-way and not tested, or specify the parser cases | "The rule folder": "The line format is the Pi format"; Alternative N |
| T11 | The rule folder location can be wrong when OpenCode opens in a subdirectory. Goes away with native delivery (A) | "The rule folder": "The location comes from `ctx.location.directory`" |
| T12 | A plugin that fails to load removes all rules with no signal, because the links make the working tree the installed harness. State the risk; name `opencode plugin list` | "Install": "`git pull` updates the skills, agents and commands" |
| T13 | The README gives `engram setup opencode`, which the design suspects writes a key that OpenCode 2 refuses. Make it conditional on a test, or remove the MCP section (Decision F) | "MCP"; Open Questions "Engram setup" |
| T14 | Correct the default-model claim: a subagent with no model uses the parent model (`agents.mdx` line 229), so an unassigned `lens` runs on the main model four to seven times | "Subagents and permissions": "An agent with no assignment uses the OpenCode default" |
| T15 | Rule ID letter: no rule for a new file or for two files with the same first letter; the document's examples collide (`write-style.md`, `writing.md`) | "The rule folder": "The model assigns the rule ID" |
| T16 | "Primary agent" has no definition and no source in the hook event. Goes away with native delivery (A) | Item 23: `buildText(rules, { limit, primary, errors })` |
| T17 | A wrong agent mark hides rules with no signal; the mark is an allow-list only. Remove the mark (no rule set needs it), or validate IDs | "The rule folder": "A wrong agent ID in a mark hides the rules of that file" |
| T18 | Commands: a linked command file is not verified, a name collision replaces a built-in command with no error, and the body text is not given (Decision C) | Open Questions table, "Symbolic links"; items 20, 34 |

### 🟡 Major: stages and the reset

| ID | Task | Citation |
| --- | --- | --- |
| T19 | Describe the reset one time. Step 2 deletes `make-scripts/` and `docs/`, which hold the new install and this design. Keep the item 4 list and delete steps 2-4 | "The reset of the repository"; items 2-6 |
| T20 | `make install`, `uninstall`, and `check` call `install.sh` one stage before it exists. Move the targets to stage 2, or merge stages 1 and 2 | Item 5; item 21 |
| T21 | No rule reaches an agent between stage 1 and stage 3, and the migration has no rule list. Move the rules in the reset commit and list them | Items 4, 7, 29: "that are still true" |
| T22 | `make test` can fail on a missing folder in stages 1 and 2 (`find plugins`, `set -euo pipefail`; Git keeps no empty folder) | Items 6, 10: "the folders are empty" |
| T23 | Correct the counts: "4 make scripts" (three), "six skills" in stage 2 (five), "Two cases" (four), "nine Pi skills" (eight plus one agent body), "two model levels" (three models) | Item 4; stage table; item 36; Overview; Goals |
| T24 | `test-host` is added in stage 3 and runs a stage 4 file; no stage 4 item changes the `Makefile` | Item 30; Verification Plan |
| T25 | The check before the delete has no method. Use `installers/opencode.sh status`, the `.agents-orchestrator-manifest` file, and the remove targets | Item 4: "Check that the global OpenCode folder holds no link or entry" |
| T26 | Stage 0 contradicts itself, and the five review reports at the root have no instruction | Item 3: "(Delete after the design is saved)" |

### 🟡 Major: the port

| ID | Task | Citation |
| --- | --- | --- |
| T27 | Decide the plan-review brief: `cold-read.md`, `oc-review`, or both. Their last lines conflict with `RESULT: complete` | Item 32; "Delegation and the result rule" |
| T28 | `oc-review`: the malformed-reply rule is for a coordinator, `Standards read:` asks for file names that injected rules do not have, and `/review` has no default scope | Item 31 |
| T29 | Pi text with no instruction: `/skill:jag-rfc`, the inbox and guardrail sections of `jag-ask`, `/skill:jag-<name>`, the `compatibility` lines, `status` against `state` | Items 15-19, 32, 33 |
| T30 | Notices: add `jag-teach`, `jag-wait-what`, `jag-ask`, `jag-plan`, and the old `oc-review`; create the three `licenses/` files; create the file in stage 2 | Item 35 |
| T31 | Give the `description` text of `lens` and `review`, and the path that `oc-ask` reads (`../oc-*/SKILL.md`) | Items 13, 14, 15 |
| T32 | Name the code to reuse from the tag `pre-rebuild` (table in `implementation_readiness_report.md`) | Item 4; item 21; item 22 |

### 🟡 Major: claims and structure

| ID | Task | Citation |
| --- | --- | --- |
| T33 | Mark each row of the "Answered" table as `Tested`, `Documentation`, or `Not tested`, and move the command-link and `opencode mcp` rows to the open list | Open Questions: "Answered by a second test" |
| T34 | Calibrate claims that are stronger than the evidence: "`general` cannot start subagents" (documentation only), "Its rules do not reach the agents", "The Pi harness cannot be copied", "Most of these lines", "small" as a rejection reason | "Parts"; "The Problem"; Alternative H |
| T35 | The success measure has no baseline. Use "no correction that `/learn` recorded is necessary a second time" and "no failed review is counted as an approval" | Goals, last paragraph |
| T36 | Each of the 14 rejections says "Rejected by author" with no trade-off in the reason line. Move the deciding "Cons" into the reason | "Alternatives Considered" |
| T37 | Risks have no mitigation in one place. Add an "if false" clause to each open question that stays | "Open Questions"; "Non-Functional Requirements" |
| T38 | Define Pi and `pi-orchestraitor` in one sentence; define "lens"; expand STE and IDSD | Overview; CUJ 2; items 7, 8 |
| T39 | "Additional Resources" and "Future Improvements" must be H2; delete Alternative N or the "Decisions of the author" block (same content) | Lines 376, 384; "Decisions of the author in this section" |
| T40 | State each fact one time: the detailed items refer to the technical plan and add only the file path | `intermediate_zoom_out_report.md` Z4 |

### 🟢 Nit

About 60 nits stay in the stage reports. The groups: term consistency ("prompt" / "system prompt" / "system text"; "lens" with three meanings; "brief" with two); sentences over 25 words; "In the next session" against the read on each event; the modification-time cache with no measured need; install edge cases (partial install, old links after a rename); missing alternatives (project-scope install, `explore` for lenses, with the note that `explore` keeps the shell); rule files in a cloned repository as a prompt-injection path; `Makefile` details in item 5; `AGENTS.md:3` reference to a deleted file.

## Where the reviewers disagree

- **Plugin: remove or extend.** The zoom-out reviewers ask to defer the plugin (M1). The inventive catalyst and the design critic propose additions to it (F2 to F6, D3, D5 to D7). Stage 8 judges the additions as scope that the standard does not accept. Decision A settles it.
- **Retry.** Zoom-out N3 and D4 ask to remove it; the inventive catalyst accepts one retry as a real trade-off.
- **`explore` for lenses.** Stage 5 asks why `lens` is not `explore`. Stage 8 corrects this: `explore` keeps the shell, so it is weaker than `lens`.
- **Success criterion.** The style reviewer proposes "no lens or review ends as 'not run'". Stage 8 rejects it: a "not run" report is the correct result for a failed subagent.
- **`git add -N`** (design critic, for T7) conflicts with the skill step "Do not stage".

## Traceability matrix

| Task | Raw findings |
| --- | --- |
| A | zoom-out M1; stage 8 Z1, section 3 change 1 |
| B | zoom-out M2 |
| C | zoom-out M5; comprehension 6; critic C4, N5, N6; readiness M7 |
| D | critic D1; comprehension 36; stage 8 Z5; readiness N6 |
| E | zoom-out M4; comprehension 21 |
| F | stage 8 Z2, Z3; comprehension 4, 11, 22; critic N1, C2 |
| G | readiness B1 |
| T1 | zoom-out N2; comprehension 5; critic B1 |
| T2 | comprehension 1, 3 |
| T3 | readiness B1 |
| T4 | zoom-out M3; comprehension 13, 30; critic D9; readiness B2 |
| T5 | readiness B3; stage 8 Z6; zoom-out N4 |
| T6 | critic D1; comprehension 35, 36; readiness N6 |
| T7 | critic D2; catalyst F1; stage 8 Z9 |
| T8 | zoom-out N3; comprehension 14, 15; critic D4 |
| T9 | zoom-out M3; catalyst F3; comprehension 16; critic D3 |
| T10 | catalyst F4; critic D5; readiness M4 |
| T11 | critic D6; readiness M13 |
| T12 | critic D7; catalyst F6 |
| T13 | critic D8; comprehension 22 |
| T14 | critic D9 |
| T15 | comprehension 18; critic N2; readiness M5 |
| T16 | comprehension 12; critic N3; readiness M6 |
| T17 | catalyst F2, F5; critic N4 |
| T18 | zoom-out M5; comprehension 6; critic C4, N5; readiness M7 |
| T19 | zoom-out M6; comprehension 8; critic S4 |
| T20 | comprehension 10; readiness M2; stage 8 Z7 |
| T21 | zoom-out M6; comprehension 9; readiness M8 |
| T22 | readiness M3 |
| T23 | comprehension 4, 7; critic C1, C2; readiness M1, B3 |
| T24 | comprehension 31; readiness M2 |
| T25 | readiness M15 |
| T26 | comprehension 32; readiness M17 |
| T27 | readiness M10 |
| T28 | readiness M9 |
| T29 | readiness M11 |
| T30 | readiness M12 |
| T31 | readiness M14, M16; zoom-out N5 |
| T32 | zoom-out N6; readiness reuse table |
| T33 | critic C4; structural N3 |
| T34 | critic C5, C6, C7 |
| T35 | zoom-out M2; critic C3; stage 8 Z8 |
| T36 | critic S1 |
| T37 | critic D10; stage 8 section 1 |
| T38 | comprehension 2, 3, 19, 20 |
| T39 | critic S3, N15 |
| T40 | stage 8 Z4; zoom-out N7 |

## Order of work that the reviews support

1. Run the probe (five points).
2. Decide A to G.
3. Apply the tasks that stay. T19 to T26 and T33 to T40 do not depend on a decision.
4. Run the critic and the readiness reviewers again on the changed document. One clean round is not sufficient for convergence; the loop asks for two.
