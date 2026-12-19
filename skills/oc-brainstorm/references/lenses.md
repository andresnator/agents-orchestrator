# Lenses

Each lens is one task. Give the child the row of its lens as its only point of view.

| Lens | The child argues | Questions |
| --- | --- | --- |
| Need and reuse | The idea is not needed, or something that exists does most of it. | Why must this exist? Which code, library or service already gives most of the result? What is the smallest version that helps? |
| Cost | The idea costs more than it gives when use grows. | What is the load at peak: requests, memory, queries, model tokens? Which quota or limit does it reach first? |
| Use and ergonomics | The idea is hard to use. | Is the command or interface what a user expects here? Does each error say what to do? What does the user have to learn? |
| Migration and compatibility | The idea breaks what exists. | How do current users and data move to it? Which stored format or interface changes? How does a rollback work halfway? |
| Observability | Nobody can see the idea fail. | How does a person know that it works? Which signal shows a failure, and who sees it? How is a failure diagnosed? |
| Maintenance | The idea is a burden in two years. | Which dependency or state does it tie the project to? Who has to keep it current? What makes it hard to remove? |
| Contradictions | The idea accepts a trade-off that a different design removes. | Which trade-off does the idea treat as fixed? Can a change of design give both sides: split by time, by place or by condition, or remove the part that causes the conflict? If you find no such trade-off, say so and invent none. |

## Default Set

Run four lenses: **Need and reuse**, **Use and ergonomics**, **Maintenance** and **Contradictions**. They fit most ideas, and four children keep the quota of a first round low.

Run all seven when the user asks for the full set. Run the lenses that the user names when the user names them. Add **Cost**, **Migration and compatibility** or **Observability** on your own only when the hypothesis is about that subject, and say so.
