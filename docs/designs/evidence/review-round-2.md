# Consolidated Review Report (round 2)

- **Target:** `docs/designs/opencode-harness-rebuild.md`, revision 2 (617 lines)
- **Date:** 2026-12-19
- **Stages run:** 5, 6, 7, 8, 9, with no checkpoint. Nine reviewer runs, none failed. One `egm-style` run covered the full file for stages 7 and 9.
- **Stage reports:** `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `implementation_readiness_report.md`. The round-1 reports are in `review-round-1/`.

## Verdict

No Blocker in any stage. Round 1 had five. The architecture has no open objection. The open work is two groups: seven behavior defects that small text changes close, and missing statements in the implementation plan.

| Stage | Round 1 (Blocker / Major / Nit) | Round 2 |
| --- | --- | --- |
| 5 Zoom out | 0 / 10 / 9 | 0 / 8 / 6 |
| 6 Comprehension | 1 / 18 / 17 | 0 / 7 / 8 |
| 7 Critic | 1 / 21 / 24 | 0 / 15 / 14 |
| 8 Intermediate zoom out | 0 / 6 / 4 | 0 / 0 / 5 |
| 9 Readiness | 3 / 17 / 16 | 0 / 10 / 8 |

The reviewers ran no code.

## Consolidated tasks

### 🔴 Blocker

None.

### 🟡 Major: behavior

| ID | Task | Citation |
| --- | --- | --- |
| R1 | Add deny entries for `read *.env` and `read *.env.*`: the `read` allow removes the default `ask` for `.env` files | "Subagents and permissions": `{ action: read, resource: "*", effect: allow }` |
| R2 | Remove the claim about `execute`; a deny of `execute` lists MCP tools as direct tools. Write the goal as what was tested and add a manual check with Engram connected | "It has no `execute` tool, which is the entry to MCP servers"; Goals: "They can do nothing else." |
| R3 | Replace the last-line check with `state="completed"` and text that is not empty: the line guards no observed failure and adds one | "The result rule": "`RESULT: complete`" |
| R4 | The skill writes nothing until each started subagent has a background result | "Delegation and the result rule" |
| R5 | A separate outcome for a `general` writer: the main session reports the changed files and the task items that are not checked. State the prompt of the writer and the `Status:` value after "not run" | "Where the execution phase runs": "The result rule applies." |
| R6 | Add to the diff prompt the paths that were uncommitted before the execution and the recorded refutations | "Reviews in `oc-lite`" |
| R7 | `oc-learn` uses `.ai/standards/` at the Git root; mark steps 2 and 3 as alternatives | "`/learn`": "Create the folder if it does not exist." |
| R8 | Split the first risk into "not delivered" and "not obeyed". Start each rule file with one framing sentence, to try before a plugin | Risks row 1; "Rule delivery": "repository content" |

### 🟡 Major: implementation plan

| ID | Task | Citation |
| --- | --- | --- |
| R9 | Item 6 reuses only `absolute_path` and `link_state`; state the "broken" test, the "points into this repository" test, and the case of a link to a different source | Item 6: "Reuse from the tag" |
| R10 | Item 1 removes Context7 only; `mcp-remove` removes Engram too. Put the `enabled` fix of `mcp.sh` in the README | Item 1: "the `mcp` remove target" |
| R11 | Item 2: the round-1 reports are in `review-round-1/`; give an instruction for the reports of the two rounds | Item 2: "the five stage reports at the root" |
| R12 | One port-rule row for each header label, and what happens to the inline "Done:" clauses | "Port rules"; item 8 |
| R13 | `oc-review` has no `license` value in its source | Item 22; "Port rules": "Keep the value of the Pi file" |
| R14 | Say that `oc-learn` is new text and list what it keeps from `jag-standards` | Item 21; Skills table: "`jag-standards`, reduced" |
| R15 | Notices: give a rule for names of skills that are not ported and for links that do not exist here | Item 19: "Replace each `jag-` name" |
| R16 | Item 11: list each source item that does not become a rule, or remove "One rule line for each source item" | Item 11 |
| R17 | Define the adversarial review: the tool, the meaning of a blocker, and who accepts a fix | Item 26: "Run one adversarial review" |
| R18 | Move the agent files and their two checks to pull request 2, and make the exit check of pull request 1 agree with the verification table | Plan table; "Verification Plan" |
| R19 | Run the two command checks in the TUI before pull request 1 is written | "Commands"; Evidence: "A linked command file runs: Not tested" |

### 🟡 Major: claims and wording

| ID | Task | Citation |
| --- | --- | --- |
| R20 | Correct the claims that are stronger than the evidence: "each subagent", "must start OpenCode again", "cannot damage the configuration", "with no migration" | "Rule delivery"; Alternatives D and K |
| R21 | Add the hook test to the Evidence table or remove "ran no other check than these" | "Evidence"; Alternative F |
| R22 | One meaning for "brief" (prompt against concept brief) | "Delegation and the result rule" |
| R23 | Size rule: "A skill with 100 to 199 lines needs a one-line reason"; remove the reason for 91 lines; name the five skills of pull request 1; "the other 25 skills" | "Skill format" 5; item 17; plan table; Non-Goals |

### Accepted as a risk, one sentence each in the document

- A diff over 2,000 lines is outside the use of `oc-lite` (critic D6).
- No time limit and no write block: each is a risk row (F1, F2).
- The size guide: the first rule set of 23 rules is near 3,200 characters.

### 🟢 Nit

About 35 nits are in the stage reports: the Parts table, the Status field, bold paragraphs as headings, passive voice, `Makefile` details (`FORCE`, `all`, `NODE`, `hooks`), the glossary selection, the command descriptions, and manual checks for `/learn` with no text and `/review` with no arguments.

## Conflicts between reviewers

- **The line `RESULT: complete`.** Zoom-out asks to remove it; the critic adds steps to the rule. Stage 8: the additions are compatible only if the line goes.
- **`steps` and `edit` with `ask`.** The inventive catalyst proposes them; stage 8 rejects them as native settings that are not tested.
- **Commands.** Zoom-out offers `@oc-<name>` as the default; stage 8 keeps the commands, because `/learn <text>` needs one.

## Traceability matrix

| Task | Raw findings |
| --- | --- |
| R1 | design-2-M1 |
| R2 | design-2-M2, design-2-N4, structural-2-3, style-2-2, comprehension 4 |
| R3 | zoom-out Z2, stage 8 change 1 |
| R4 | design-2-M3 |
| R5 | design-2-M4, structural-2-9, ready-2-M7 |
| R6 | design-2-M5, ready-2-M6, zoom-out nit |
| R7 | design-2-M7, structural-2-5 |
| R8 | zoom-out Z1, structural-2-4, style-2-3 |
| R9 | zoom-out Z3, ready-2-M2, code-2-1 |
| R10 | zoom-out Z4, code-2-9 |
| R11 | ready-2-M1, code-2-2, structural-2-6 |
| R12 | ready-2-M3 |
| R13 | ready-2-M4, code-2-3 |
| R14 | zoom-out Z6, ready-2-M5, code-2-11 |
| R15 | ready-2-M8, code-2-4 |
| R16 | code-2-5 |
| R17 | ready-2-M9, comprehension 5 |
| R18 | stage 8 N2, comprehension 6, 7 |
| R19 | zoom-out Z5 |
| R20 | style-2-1, 2-5, 2-6, 2-7 |
| R21 | structural-2-2, style-2-4 |
| R22 | comprehension 3, style-2-9 |
| R23 | style-2-13, 2-14, design-2-N1, comprehension 8, code-2-10 |
