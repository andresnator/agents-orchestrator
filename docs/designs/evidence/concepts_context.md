# Brainstorm context: OpenCode 2 harness rebuild

This file gives the facts that the reviewers cannot find on the web. The author collected them on 2026-12-18.

## Confirmed hypothesis

Delete the content of `agents-orchestrator` and build a small harness for OpenCode 2 only. Bring the best parts of the Pi harness `pi-orchestraitor`:

- `/ask`: explain the installed skills and recommend one.
- `/learn`: record a lesson, then make it a rule in `.ai/standards/` after the user approves. No guardrails.
- Skills: teach, plan, lite, brainstorm with lenses.
- Read-only agents with no conversation history, for the lenses and the reviews.

A plugin must put the active rules in the prompt of each agent. A simpler method replaces the installer (about 1,400 lines of bash), for example `make`.

Open questions: how many agents and which model each agent uses, and the install method.

## Decisions of the user

- The target is OpenCode 2 only. A shared layer with Claude Code is deferred.
- The user has no harness installed in OpenCode now, and has no real case of a repeated correction there.
- `/learn` does not create agents. It creates standards only.
- The current repository can be deleted. The installer is open to debate.
- The user wants a simple harness with few skills.

## Paths to read

| Path | Content |
| --- | --- |
| `/Users/andresnator/Projects/agents-orchestrator` | The current OpenCode harness: 3 agents, 28 `oc-*` skills, 8 commands, the installer |
| `/Users/andresnator/Projects/agents-orchestrator/installers/opencode.sh` and `installers/lib/common.sh` | The installer (802 and 579 lines) |
| `/Users/andresnator/Projects/agents-orchestrator/make-scripts/mcp.sh` | Adds Context7 and Engram to the global OpenCode config |
| `/Users/andresnator/Projects/agents-orchestrator/docs/agent-models.md` | How models are assigned to agents today |
| `/Users/andresnator/Projects/pi-orchestraitor` | The Pi harness used as reference |
| `/Users/andresnator/Projects/pi-orchestraitor/designs/learn-loop.md` | The design of `/learn` in Pi |
| `/Users/andresnator/Projects/pi-orchestraitor/extensions/learn.ts`, `extensions/learn/`, `extensions/standards.ts`, `extensions/standards/` | The code of `/learn` and the standards in Pi |
| `/Users/andresnator/Projects/pi-orchestraitor/skills/jag-ask`, `jag-teach`, `jag-plan`, `jag-lite`, `jag-brainstorm`, `jag-standards`, `jag-retro` | The skills that the user wants |
| `/Users/andresnator/Projects/pi-orchestraitor/agents/` | The four Pi agents: `explore`, `review`, `implement`, `general` |
| `/Users/andresnator/Projects/pi-orchestraitor/docs/subagents.md` | Subagents, tiers (`fast`, `balanced`, `deep`), model profiles and MCP access in Pi |
| `/Users/andresnator/Projects/pi-orchestraitor/extensions/mcp.ts` | MCP defaults in Pi: Context7 and Engram, schemas kept out of the prompt, denied to children by default |

## Facts about Pi that affect the port

- `/learn`, the rule injection and the write block are code against the Pi extension API. They cannot be copied. They need a new OpenCode plugin.
- The Pi design says that the earlier loop did not run: two retro reports, one not processed, and no guardrail in the registry. `/learn` merged a few days ago, so it has little use evidence.
- `jag-brainstorm`, `jag-lite` and `jag-retro` call the Pi tools `subagent_run` or `retro_sources`. The "reviewer rule" of `jag-lite` reads the fields `status` and `diagnostic` of `subagent_run`.
- `jag-brainstorm` starts four subagents by default and up to seven.
- The Pi subagent runtime has about 30 modules (worktrees, panes, apply-back, limits). OpenCode has native delegation with the `task` tool.
- In Pi, a tier maps to a model. In OpenCode, a model is assigned to an agent with `agent.<name>.model` and `variant` in `opencode.json`.

## Facts about OpenCode 2 from its documentation

Source: Context7, library `/anomalyco/opencode`, read on 2026-12-18.

- A server plugin can register `ctx.tool.hook("execute.before", callback)`. The callback can replace the tool input or fail the call.
- A plugin can register `ctx.tool.hook("execute.after", callback)` to read or change a result.
- A plugin can add a command with `ctx.command.transform((editor) => editor.add({name, description, execute}))`. The executor can call `ctx.session.prompt`.
- A plugin can change agents with `ctx.agent.transform`, for example the description and the mode of an agent.
- Not confirmed: that a plugin can add text to the system prompt of each agent and of each subagent session. This is the central part of the Pi design.
- OpenCode 2 is published on npm as `@opencode/cli`. Version 2.5.1 was current on 2026-12-15.
- OpenCode 2.x reads MCP servers from `mcp.servers.<name>`. It also reads the 1.x shape `mcp.<name>`.
- Plugin code does not reload with `--reload`. A restart is necessary.

## Update: the rule injection is documented, and plugins exist

The author added this section after the review started. It replaces the "Not confirmed" line above.

- OpenCode 2 documents `ctx.session.hook("context", callback)`. The callback can do `event.system.push({ type: "text", text })`, delete tools and change options. It runs "for the agent loop, including tool-driven continuations". The change affects only the outgoing model call.
- The v1 migration table maps `experimental.chat.system.transform` to this hook.
- The documentation does not state that the hook runs for subagent sessions. A test must confirm it.

| Plugin | Facts |
| --- | --- |
| `opencode-rules` 2.0.0 (frap129, MIT) | For OpenCode 2. It reads rule files from `~/.config/opencode/rules/` and `.opencode/rules/`. Frontmatter sets conditions: `globs`, `keywords`, `tools`, `model`, `agent`, `command`, `branch`. It delivers rules as synthetic messages through the `prompt` and `context` hooks. It adds no command, has no lesson capture and no approval step, and does not write rule files. It does not state subagent support. It says that its APIs are experimental. Dependencies: `yaml`, `minimatch` |
| `akm-opencode-v2` (itlackey/akm-plugins, MPL-2.0) | The OpenCode 2 package of AKM. The 1.x package captures corrections and preferences from chat messages, sends proposals to a review queue, and puts rules in the system prompt. It needs the `akm` CLI and Node.js 22.15 or newer. Each tool call starts a subprocess of about 0.4 to 0.5 seconds. It has 154 published versions since March 2026. The author did not read the v2 README |
| `opencode-autolearn`, `@plur-ai/opencode`, `opencode-skill-evolution` | Other plugins that learn from corrections. The author did not examine them |

## Packaging tools that the author examined

The user first asked for one source for Claude Code and OpenCode. That goal is deferred, but the tools are also install options.

| Tool | Relevant facts |
| --- | --- |
| APM (Microsoft, Apache-2.0, Python) | For the `opencode` target it writes agents to `.opencode/agents/`, commands to `.opencode/commands/`, skills to `.agents/skills/`, and MCP. It skips hooks for OpenCode. It has no model mapping and no per-target override of agent fields. It has a lockfile `apm.lock.yaml`, `apm audit` for drift, and `apm install -g` for user scope. Its manifest schema is "Version 0.3 (Working Draft)" |
| Rulesync (MIT, Node) | Targets `claudecode` and `opencode` (OpenCode 2.x): rules, MCP, commands, subagents, skills, hooks, permissions, and a `models` feature for OpenCode only. It has a global mode. Its README does not state per-target frontmatter |
| Ruler (MIT, Node) | Rules, MCP, skills, subagents. It writes `opencode.json` and `.opencode/agents/`. Subagents and skills are experimental. The project calls itself "Beta Research Preview" |
| Exuno, before AgentSync (GPL-3.0, Rust) | One source in `.ai/src/`. Project scope by default. Native OpenCode skills, commands and subagents are not confirmed |
