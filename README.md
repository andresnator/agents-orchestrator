# agents-orchestrator

A harness for OpenCode 2: skills, commands, and the rules of a repository delivered to each agent. It is for one user, and it was tested on OpenCode 2.6.1.

## Install

1. Run `make install`. It links each skill, each command and the two subagent files into `~/.config/opencode/` (or `$XDG_CONFIG_HOME/opencode/`). It writes no configuration file.
2. Paste the fragment that it prints into your global `opencode.json`:

   ```jsonc
   {
     "instructions": [".ai/standards/*.md"],
     "agents": {
       "lens":    { "model": "<provider>/<cheap model>" },
       "review":  { "model": "<provider>/<strong model>" },
       "general": { "model": "<provider>/<mid model>" }
     }
   }
   ```

3. Start OpenCode again.
4. Run `make check`. It reports each link that is missing, broken or stale. A stale link points to a file that this repository does not have now; `make install` removes it.

`make install` stops and changes nothing when a path exists that is not a link into this repository. Run it again after `git pull` adds a skill or a command.

`make uninstall` removes each link that points into this repository, and nothing else.

## Commands

| Command | Skill | Use it to |
| --- | --- | --- |
| `/oc-ask [situation]` | `oc-ask` | See what each skill does, or get a recommendation for a situation |
| `/oc-teach <mission>` | `oc-teach` | Learn one topic with lessons, practice and learning records in `.ai/learning/<topic>/` |
| `/oc-plan <change>` | `oc-plan` | Get a short plan with steps and checks in `.ai/plans/` |
| `/oc-show-me [point]` | `oc-show-me` | See the current topic as a small inline visual |
| `/oc-wait-what [point]` | `oc-wait-what` | Get a confusing answer explained again in plain language |
| `/oc-pr [comparison]` | `oc-pr` | Get a pull request body with the reason, the observed evidence and the merge risk |
| `/oc-humanize <text or file>` | `oc-humanize` | Remove AI-writing patterns from a text, with no new facts and a list of the claims that it cut |
| `/oc-learn <correction>` | `oc-learn` | Record one correction as one rule line in `.ai/standards/`. With no text, list the rules |
| `/oc-retro [session id]` | `oc-retro` | Review a session and its subagents, and get ranked proposals for the harness, with evidence, in `.ai/retro/` |
| `/oc-lite <change>` | `oc-lite` | Do a small change in six phases, with a review of the plan and a review of the diff |
| `/oc-brainstorm <idea>` | `oc-brainstorm` | Have subagents challenge an idea from several lenses, and get a concept brief in `.ai/briefs/` |
| `/oc-lenses <file>` | `oc-lenses` | Have subagents with no conversation review a plan or another document, in a simple or a deep size. It changes no file |
| `/oc-daily` | `oc-daily` | Get a standup note in Spanish from the sessions and pull requests of your last day of work |
| `/oc-review [scope]` | `oc-review` | Get the defects of a change. The name has a prefix because `/review` is a command of OpenCode |

## Rules of a repository

The `instructions` entry makes OpenCode deliver each file of `.ai/standards/` of the open repository to each agent. The format of a rule file is in [CONTRIBUTING.md](CONTRIBUTING.md). This repository uses the folder for its own rules.

A new rule file loads only after a configuration change. Start OpenCode again after you add one.

`/oc-learn <correction>` writes one rule line and shows it with `git status --short`. It does not stage and does not commit: you keep, edit or discard the line. No code stops a model from an edit of a rule file, so read the shown line.

## Subagents and models

`/oc-lite`, `/oc-brainstorm` and `/oc-lenses` start the subagents `review` and `lens`. They can read, search and load a skill. They have no edit tool and no shell, and the `read` tool refuses `.env` files. The `grep` tool can still print lines of a `.env` file when a search names that file. These are permission entries of OpenCode, not a sandbox.

A subagent with no model in `opencode.json` uses the model of the main session. One brainstorm starts four to seven `lens` subagents, so give `lens` a low-cost model.

`/oc-lite` does its execution phase in the main session. Say "run the execution in `general`" in that phase to give the work to a `general` subagent.

A subagent that fails or returns no text is reported as "not run". The skill then stops and asks you.

## Daily note

`/oc-daily` needs Node.js 24 or later. It covers your last day before today with a request of yours, in the last 14 days. You fill in "Qué voy a hacer" and "Bloqueos".

| Source | When it is read |
| --- | --- |
| OpenCode, Claude Code, Pi | When the program has session data on this computer |
| GitHub, GitLab | When `gh` or `glab` is installed. Merge requests count as pull requests |

The line "Fuentes:" names each source and what it gave. "No se pudo leer" is a failure, not a quiet day. A program that is not installed is not in the line.

- The text of your sessions goes to the model of the current session, also when a different provider wrote it. Code hides known formats of secrets first, and it cannot know every format.
- The note has no output and no arguments of tools. It writes no file.
- A day with only pull requests does not count as a day of work.
- A long day is cut, so the model can miss small tasks. Check the note before you use it.

## Things to know

- **The links point into this clone.** A broken skill file in the working tree is a broken skill in each repository. Work on a branch in a second clone, or run `make uninstall` first.
- **Engram.** `engram setup opencode` writes an `enabled` member that OpenCode 2 refuses. After the setup, remove that member from the `engram` entry of `opencode.json`. Make a copy of the file first.
- **The old harness.** The Git tag `pre-rebuild` has the content before the rebuild: `git checkout pre-rebuild`.

## Development

`make test` runs the shell syntax check and the unit tests. `make help` lists the targets. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [design](docs/designs/opencode-harness-rebuild.md).

Third-party sources are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
