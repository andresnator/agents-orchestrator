---
name: oc-show-me
description: "Show the current topic or a named point as a small inline visual: pseudocode, a call, component or file tree, a vertical ASCII diagram or a same-shape diff. Use when the user asks to see how something works or what a change does."
disable-model-invocation: true
license: MIT
---

# Show Me

Example: `/oc-show-me how a save reaches the cache`.

## Intent

- **Goal:** The user sees the supplied point, or the current topic, as the smallest visual that makes it clear.
- **Limits:** Answer inline only. Do not write files, render HTML, open a browser, delegate or continue the original task, and do not treat a visual as approval to act. Stop after the visual and its short text.
- **Fails if:** a name or a path in a real structure does not come from the code or the conversation and has no hypothesis mark; a diagram line is wider than 60 columns; a file changes.
- **Done means:** the answer has the visual next to one or two short sentences, and nothing else.

Show the supplied point, or the current topic when no point is supplied, as the smallest visual that makes it clear. If there is neither, ask what to show. Skip the preamble and put each visual next to one or two short sentences.

## Pick the view

| The user needs to see | Show |
| --- | --- |
| How the logic decides | Pseudocode, labeled as a sketch |
| What calls what at run time | Call tree |
| Which UI part owns state or renders what | Component tree with the paths that matter |
| Which files own which responsibility | Shallow file tree |
| How parts exchange messages or change state | Narrow vertical ASCII flow, sequence or state diagram |
| What a change adds, moves or removes | Diff drawn over the same shape as the point |
| Code that is mostly new, order-sensitive or meant to be copied | The whole block |

One view usually answers; add another only when it shows something the first cannot. When the user is choosing between options, show the options side by side in the same shape and name what differs.

Draw a change as `+` and `-` lines over the tree the reader already knows, not as a code diff:

```diff
 orders/
 ├── checkout/
 │   ├── cart.ts
-│   └── tax.ts
+│   └── discounts.ts      # new: coupon rules
 └── shared/
     ├── money.ts
+    ├── tax.ts            # moved from checkout/
     └── units.ts
```

## Stay accurate

- Label pseudocode and other illustrations as sketches; a sketch is not evidence of what the code does.
- For real structure, use only names and paths read from the code or the conversation. Mark anything else as a hypothesis.
- Keep only the calls, files, states and boundaries the question needs. Say what you left out when the gap would hide ownership, order or side effects.
- Draw diagrams as plain ASCII inside a `text` block, never Mermaid, so they read the same in any terminal. Build them top to bottom on one vertical spine:
  - No line wider than 60 columns; node labels of 24 characters or fewer; one- or two-word edge labels.
  - At most two side-by-side branches; stack or indent any wider fan-out. A sequence may use up to four actor columns while it stays within 60 columns.
  - At most 40 lines per diagram; split a longer one into several, each with a one-line title. There is no node limit: the width and height limits are what count.
  - No unconnected boxes. When a diagram would still be wide or dense, use a text tree instead.

```text
 [User]
    |
    | choose command
    v
 [UI]
    |
    | expanded prompt
    v
 [Daemon] --stream--> [UI]
```

  For a sequence, give each actor its own column and draw each message as one arrow line:

```text
 User        UI          Daemon
  |--cmd----->|            |
  |           |--prompt--->|
  |           |<--result---|
  |<--view----|            |
```
