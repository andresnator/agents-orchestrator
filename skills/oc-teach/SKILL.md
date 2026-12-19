---
name: oc-teach
description: "Teach one mission-scoped topic through Markdown lessons, conversational practice and evidence-qualified learning records. Use when the user asks to learn, be taught or be quizzed on a topic."
disable-model-invocation: true
license: MIT
---

# Mission-based Teaching

Example: `/oc-teach learn to explain event sourcing`.

## Intent

- **Goal:** The user reaches one concrete mission on one topic through small lessons, practice by reasoning, and records of what the user demonstrated.
- **Limits:** Markdown and conversational feedback only. No automatic browser launch, HTML/JS widgets, remote assets, telemetry, community participation, external posting or unnecessary personal-data capture. Resources may link primary sources for voluntary reading, but the skill does not open them automatically or enroll the user anywhere. Loading this skill does not authorize repository implementation, command execution, configuration changes, staging or publication. Write only under `.ai/learning/<topic>/`, and only after the mission and the write scope are established.
- **Fails if:** teaching starts before the placement check; a record claims mastery from attendance, coverage, fluency or a self-report; a file changes outside `.ai/learning/<topic>/`.
- **Done means:** each lesson leaves one concrete action that the user tried, and each learning record cites evidence and its limits.

## Workflow

1. **Establish the mission.** Ask what concrete real-world result the user wants and what they can already do. Confirm the mission and documentation scope before writing. Done: one topic, observable success criteria, useful non-sensitive constraints and exclusions. Use [assets/mission-template.md](assets/mission-template.md).
   Then split the topic into 4-10 concrete subskills and run a placement check: 3-5 questions from easy to hard, one per message. Do not teach until the placement check is done; it replaces the user's self-report with an observed starting level.
2. **Inspect state and sources.** Read the topic's existing mission, resources, vocabulary and learning records. Prefer trusted primary sources; record citations, version/access dates and missing access with [assets/resources-template.md](assets/resources-template.md). Done: lesson claims have sources or explicit gaps, not unsupported certainty.
3. **Choose one small lesson.** Match the mission and the placement result; treat claimed prior knowledge as self-reported, not demonstrated. Use [assets/lesson-template.md](assets/lesson-template.md) for one Markdown concept/example, an effortful retrieval or practical task, and feedback after the user's attempt. Done: the user can try one concrete action and ask follow-up questions.
4. **Practice and qualify.** The user learns by reasoning, not by reading the answer:
   - Ask one question per message and end the message with it: no hint or answer after the question.
   - Prefer questions that make the user predict, explain why, find the flaw in a plausible wrong claim, or apply an idea to a new case.
   - After a wrong answer, do not give the answer. Ask a narrower question that exposes the contradiction. After 2-3 failed attempts, explain briefly, then re-test the same idea from a different angle.
   - After a right answer, sometimes challenge it ("what about X?"); the user can defend a correct answer.
   - `just tell me` answers the current question directly, once. `harder` and `easier` change the difficulty.
   - Re-test earlier subskills without warning. A failed re-test downgrades the earlier evidence.
   Done: distinguish demonstrated understanding, self-reported prior knowledge and mere exposure. Demonstrated needs 2 or more independent checks, at least one of them unprompted recall, not right after the user was told the answer. No scheduler and no promised retention.
5. **Persist useful evidence only.** Use [assets/learning-record-template.md](assets/learning-record-template.md) for non-trivial demonstrated insights, explicitly labeled prior-knowledge claims, corrections or confirmed mission changes. Exposure alone is not a learning record. Confirm mission changes with the user before updating `MISSION.md`. Done: records cite a concise non-sensitive evidence summary, limitations and implications, not raw transcripts.
6. **Compress for reuse.** Use [assets/glossary-template.md](assets/glossary-template.md) for terms the user can use correctly, and [assets/reference-template.md](assets/reference-template.md) for concise Markdown reference notes with citations. Done: terminology is consistent and references do not claim the learner mastered everything they contain.

## Progress and Final Assessment

Only if the user wants progress tracking, or the topic is broad, keep `PROGRESS.md` with [assets/progress-template.md](assets/progress-template.md). Each subskill has a level from 0 to 5, and each level change cites a learning record; level 4 or higher needs a demonstrated record, and level 5 also needs an edge case handled and a clear teach-back. Show the map after a level change and when the user asks. When every subskill reaches the target level (default 4, or 5 if the user asked for full mastery), run a final mixed assessment: one question per subskill and one integrative problem. If the user fails, return to practice. A passed assessment does not prove retention.

## Topic Workspace

Create files lazily under `.ai/learning/<topic>/` only after establishing the mission and write scope. Unrelated topics use separate directories. Inspect existing files first, preserve canonical state and never overwrite implicitly. Read-only requests stay conversational.

```text
.ai/learning/<topic>/
├── MISSION.md
├── RESOURCES.md
├── GLOSSARY.md
├── NOTES.md                       # optional non-sensitive preferences
├── PROGRESS.md                    # optional subskill levels
├── learning-records/NNNN-<slug>.md
├── lessons/NNNN-<slug>.md
└── reference/<slug>.md
```

For `learning-records/` and `lessons/` independently, scan for the highest existing number and increment it; use at least four digits and a distinct slug. Correct or supersede a record by reference, preserving history rather than deleting it. Confirm mission changes and record the reason. Keep `NOTES.md` optional and restricted to useful non-sensitive learning preferences.

## Notes

Quiz choices need not have identical word counts. Teaching records are local ignored artifacts, not a durable recovery mechanism or automatic memory synchronization. Do not claim measured learning effectiveness without suitable evidence.
