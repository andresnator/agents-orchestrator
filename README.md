# agents-orchestrator

A harness for OpenCode 2: skills, commands, and the rules of a repository delivered to each agent. It is for one user, and it was tested on OpenCode 2.6.1.

## Install

1. Run `make install`. It links each skill and each command into `~/.config/opencode/` (or `$XDG_CONFIG_HOME/opencode/`). It writes no configuration file.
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
4. Run `make check`. It reports each link that is missing or broken.

`make install` stops and changes nothing when a path exists that is not a link into this repository. Run it again after `git pull` adds a skill or a command.

`make uninstall` removes each link that points into this repository, and nothing else.

## Commands

| Command | Skill | Use it to |
| --- | --- | --- |
| `/ask [situation]` | `oc-ask` | See what each skill does, or get a recommendation for a situation |
| `/teach <mission>` | `oc-teach` | Learn one topic with lessons, practice and learning records in `.ai/learning/<topic>/` |
| `/plan <change>` | `oc-plan` | Get a short plan with steps and checks in `.ai/plans/` |
| `/show-me [point]` | `oc-show-me` | See the current topic as a small inline visual |
| `/wait-what [point]` | `oc-wait-what` | Get a confusing answer explained again in plain language |

## Rules of a repository

The `instructions` entry makes OpenCode deliver each file of `.ai/standards/` of the open repository to each agent. The format of a rule file is in [CONTRIBUTING.md](CONTRIBUTING.md). This repository uses the folder for its own rules.

A new rule file loads only after a configuration change. Start OpenCode again after you add one.

## Things to know

- **The links point into this clone.** A broken skill file in the working tree is a broken skill in each repository. Work on a branch in a second clone, or run `make uninstall` first.
- **Engram.** `engram setup opencode` writes an `enabled` member that OpenCode 2 refuses. After the setup, remove that member from the `engram` entry of `opencode.json`. Make a copy of the file first.
- **The old harness.** The Git tag `pre-rebuild` has the content before the rebuild: `git checkout pre-rebuild`.

## Development

`make test` runs the shell syntax check and the unit tests. `make help` lists the targets. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [design](docs/designs/opencode-harness-rebuild.md).

Third-party sources are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
