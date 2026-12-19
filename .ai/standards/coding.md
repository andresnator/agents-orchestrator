# Coding (C)

These rules are binding for each agent that works in this repository.

- **C1** Give each name the intent of the thing, and do not invent an abbreviation. Why: a reader must not guess.
- **C2** Make one function do one thing, and give one module one reason to change.
- **C3** Write a comment only to tell why, not what.
- **C4** Do not add code that no test or caller uses.
- **C5** Start each shell script with `set -euo pipefail`, unless the script needs different error handling.
- **C6** Quote each shell variable: `"$var"`.
- **C7** Run `bash -n <script>` after each change of a shell script.
