# Third-party notices

Some skills of this harness adapt or consult the work of other authors. The author moved these skills from `pi-orchestraitor`, where the adaptation was made. The exception is `oc-retro`: it comes from the tag `pre-rebuild` of this repository. An adaptation does not imply endorsement by the original author.

## Matt Pocock, skills

`oc-teach`, `oc-wait-what`, `oc-ask`, `oc-pr` and `oc-retro` adapt skills from [mattpocock/skills](https://github.com/mattpocock/skills), licensed MIT, **Copyright (c) 2026 Matt Pocock**. The full notice is in [licenses/mattpocock-MIT.txt](licenses/mattpocock-MIT.txt).

| Skill | Upstream file | Revision |
| --- | --- | --- |
| `oc-teach` | `skills/productivity/teach/SKILL.md` | `6fd947921b935b7e1e69293a200400f0fdd5c15f` |
| `oc-wait-what` | The `wait-what` skill of the collection | `49dd158d1076134a641b33efb035946536778336` |
| `oc-ask` | `skills/engineering/ask-matt/SKILL.md` | `49dd158d1076134a641b33efb035946536778336` |
| `oc-pr` | `skills/engineering/pr/SKILL.md` | `6fd947921b935b7e1e69293a200400f0fdd5c15f` |
| `oc-retro` | `skills/engineering/retro/SKILL.md` | `5863806dd4e15c63174bee4e7515a4256792ecfa` |

## HumanLayer, show-me

`oc-show-me` adapts `plugins/show-me/skills/show-me/SKILL.md` from [humanlayer/skills](https://github.com/humanlayer/skills) at revision `653b6411c1f70c275a18e37673b042ff99f67ceb`, by Dex Horthy, licensed MIT, **Copyright (c) 2026 HumanLayer**. The full notice is in [licenses/humanlayer-MIT.txt](licenses/humanlayer-MIT.txt). The skill answers inline only; the HTML artifact and its browser launch are not included. The visual menu of `oc-pr`, in `skills/oc-pr/references/visuals.md`, derives from the same file at revision `ca7c8088db69e315a8b2deea43820270457f8f3c`.

## Siqi Chen, Humanizer

`oc-humanize` adapts `SKILL.md` from [blader/humanizer](https://github.com/blader/humanizer) 3.1.0 at revision `8c307f367c91bd974002f10f2be2965d642c13df`, by Siqi Chen, licensed MIT, **Copyright (c) 2025 Siqi Chen**. The full notice is in [licenses/blader-humanizer-MIT.txt](licenses/blader-humanizer-MIT.txt). The skill runs only on an explicit request, reports each supported claim that it cut, and adds no opinion. The text is shorter: the 26 patterns keep their numbers, and examples remain only for §1 to §5 and §26.

## Jane Street, socratic-tutor (consulted)

`oc-teach` has guidance consulted from `socratic-tutor/SKILL.md` in [janestreet/agent_skills](https://github.com/janestreet/agent_skills) at revision `45a7e47ad18b692e0df94df5619bc38b482f3d51`, licensed MIT, Copyright (c) 2026 Jane Street Group, LLC: a placement check, Socratic feedback, a threshold for demonstrated understanding, and optional progress tracking. The wording is new; no source text is redistributed.

## ECC, intent-driven-development (consulted)

`oc-plan` has guidance consulted from `pi/core/skills/intent-driven-development/SKILL.md` in [affaan-m/ECC](https://github.com/affaan-m/ECC) at revision `76aaa77df6adc5b889e689007bf99b9a4f74af34`, licensed MIT, Copyright (c) 2026 Affaan Mustafa. The wording is new; no source text is redistributed.

## Review levels (consulted)

The confidence level of `oc-pr` has guidance consulted from "Ship / Show / Ask" by Rouan Wilsenach (martinfowler.com) and from public reports on risk-based review by Vercel and Customer.io: three levels, a level set by the domain of the change and not by its size, and the highest risk wins. The wording is new; no source text is redistributed.

## Elephant-Goldfish Model (consulted)

`oc-plan` has guidance consulted from `skills/egm-lite/SKILL.md` in the [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model) at revision `9e9b7175c6f0ec0eaa4650d87530375bd3d6aba8`, licensed Apache-2.0, Copyright 2026 Google LLC: each plan step is a task item, and each hypothesis has the check that settles it. `oc-lite` takes from the same file the phases of a small change and the plan reader that has no conversation. `oc-lenses` holds that reader and the lens list. `oc-brainstorm` takes from `skills/egm-brainstorm/SKILL.md`, at the same revision, the lens list, the hypothesis that the user confirms before a subagent starts, and the sections of the brief. The wording is new; no source text is redistributed. The Apache-2.0 terms are in [licenses/Apache-2.0.txt](licenses/Apache-2.0.txt).
