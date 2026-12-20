# Confidence Level

The level tells the reviewer how much human review the change needs before a merge. Derive it from the rows below, not from how sure you feel and not from the size of the diff. It is advice: the person who merges decides.

Take the first row, from the top, that has one true condition.

| Level | Conditions | Advice in the body |
| --- | --- | --- |
| **Low** | A one-way door. Or the change touches authentication, permissions, secrets, payments, user data, a data migration, a public interface, concurrency, or the build and release pipeline. Or a check failed. Or no observed check covers the changed behavior. Or a changed source file was not read in full | Human review is necessary, by a person who knows this part |
| **Medium** | The change alters behavior, a revert fully undoes it, and an observed check that passed covers the changed behavior | A person reads the full diff before the merge |
| **High** | The change alters no behavior of the product: text, comments, tests only, a rename, formatting, or a feature behind a flag that is off. A revert fully undoes it, and each observed check passed | Can merge after a quick look |

Rules:

- When conditions of two rows are true, the lower level wins.
- A change with no observed check is never High.
- Write one sentence of reason that names the condition, for example "Medium: changes the retry delay; `make test` passed on `a1b2c3d`".
- Never write that a change is approved or safe. The level is not an approval.
