<!-- Adapted from the pr skill of Matt Pocock and the show-me skill of Dex Horthy and HumanLayer. -->

# Smallest Useful Visual

Choose the view that answers the reader's current question. Keep it next to the short text it supports; include only relevant boundaries and ordering.

| Question | View |
| --- | --- |
| How does the logic work? | Pseudocode, explicitly labeled as a sketch |
| What calls what? | Call tree |
| Who owns UI state or a module? | Component tree with relevant paths |
| Which files own responsibilities? | Shallow file tree |
| How do components exchange data? | Mermaid flow or sequence diagram, when supported |
| What changed in a familiar shape? | Diff sketch over that same shape |
| Is most of the block new, or is order important? | Complete small block |

Example explanatory sketch, not an execution receipt:

```text
on(save)
  if content is unchanged
    return cached result
  write fresh content
```

Example responsibility sketch:

```text
src/
├── commands/   # parses actions
└── sessions/   # owns state
```

When the point is how a known structure changed, draw `+` and `-` lines over that same shape (a file, call or component tree) instead of pasting a code diff. Example change sketch:

```diff
 handleOrder
   validateCart
+  reserveStock
   chargePayment
-  sendReceipt
+  queueReceipt
```

Identify omissions when they would hide ownership, order or side effects. Use plain text if Mermaid is unsupported. Mermaid is permitted here because a pull request page can render it; `oc-show-me` answers in a terminal and does not permit it. Never open a browser, render HTML or manufacture screenshots to build a visual.
