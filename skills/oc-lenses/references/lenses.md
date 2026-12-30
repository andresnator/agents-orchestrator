# Lenses

## Idea Mode

`oc-brainstorm` uses these questions: is the idea worth doing? Each lens is one task. Give the child the row of its lens as its only point of view.

| Lens | The child argues | Questions |
| --- | --- | --- |
| Need and reuse | The idea is not needed, or something that exists does most of it. | Why must this exist? Which code, library or service already gives most of the result? What is the smallest version that helps? |
| Cost | The idea costs more than it gives when use grows. | What is the load at peak: requests, memory, queries, model tokens? Which quota or limit does it reach first? |
| Use and ergonomics | The idea is hard to use. | Is the command or interface what a user expects here? Does each error say what to do? What does the user have to learn? |
| Migration and compatibility | The idea breaks what exists. | How do current users and data move to it? Which stored format or interface changes? How does a rollback work halfway? |
| Observability | Nobody can see the idea fail. | How does a person know that it works? Which signal shows a failure, and who sees it? How is a failure diagnosed? |
| Maintenance | The idea is a burden in two years. | Which dependency or state does it tie the project to? Who has to keep it current? What makes it hard to remove? |
| Contradictions | The idea accepts a trade-off that a different design removes. | Which trade-off does the idea treat as fixed? Can a change of design give both sides: split by time, by place or by condition, or remove the part that causes the conflict? If you find no such trade-off, say so and invent none. |

### Default Set

Run four lenses: **Need and reuse**, **Use and ergonomics**, **Maintenance** and **Contradictions**. They fit most ideas, and four children keep the quota of a first round low.

Run all seven when the user asks for the full set. Run the lenses that the user names when the user names them. Add **Cost**, **Migration and compatibility** or **Observability** on your own only when the hypothesis is about that subject, and say so.

## Plan Mode

`oc-lenses` uses these questions: can another person work from this document without guessing? They do not ask again if the idea is worth doing.

The size of the review decides if one reader takes several lenses. When **Cold read** has a reader of its own, give it the brief in [cold-read.md](cold-read.md) in place of its questions.

"By subject" lenses run in a deep review when the document is about that subject. "On request" lenses run only when the user names them or asks for all.

| Lens | Runs | Questions |
| --- | --- | --- |
| Cold read | default | Which step cannot be linked to the one before it? Which term does the document use and not define? Which decision does it leave to the person who does the work? |
| Need and reuse | default | Which step goes beyond the outcome? Which existing code already does a step? Search the whole repository, not only the code that the document names. |
| Contracts | default | Which statement about current code, a tool or a service is false or not verified? Read the code that the document names. Which cited file, function or option does not exist? |
| Failures and checks | default | Which error, limit or half-finished state has no answer? Which check cannot be run, or cannot fail? |
| Cost | by subject | Which step adds load, tokens or quota with no limit? |
| Migration and compatibility | by subject | Which stored data or interface changes with no path for its users? How does a rollback work halfway? |
| Observability | by subject | Which new failure gives no sign? Who must see it? |
| Use and ergonomics | on request | Which command, message or default will surprise the user? |
| Maintenance | on request | Which copy, pin or dependency must someone keep current? |
| Contradictions | on request | Which two parts of the document cannot both hold? |
