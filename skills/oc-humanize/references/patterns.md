# AI writing patterns

The 26 patterns that `oc-humanize` marks and rewrites, as §1 to §26. A pattern with no "Watch for" list is described by its text.

## A. Staging instead of stating

The strongest and most frequent tells in current model prose. Act on one sighting.

### 1. Not X but Y

**Watch for:** not X but Y; not just, not only, or not merely X, but Y; it's not X, it's Y; X rather than Y; the same contrast split across sentences ("This does not mean X. It means Y."); a clipped negative tail ("..., no guessing"). Treat the equivalent construction in any language the same way.
**Problem:** The negative half names something no one claimed, so the positive half sounds larger without adding a claim. State the point directly. Keep a contrast when the negative half corrects a belief the reader actually holds, or when both halves carry information.
**Before:**
> This does not mean every choice is equal. It means there is no external system that confirms which choice is right.
**After:**
> No external system confirms which choice is right, although the choices are not all equal.

### 2. One-line closers and dramatic fragments

**Watch for:** a one-sentence paragraph that restates the one before it; "That is the real win."; "That distinction matters."; "Let that sink in."; the same closer after several sections; a sentence after an example that names what it showed ("This shows the importance of...", "The message was clear:"); a row of fragments ("No aesthetic prior. No nostalgia."); every. single. day.
**Problem:** The line asks the reader to pause on a claim instead of adding to it. Cut a closer that repeats, including one that explains an example the reader just saw; keep it when it adds a fact or consequence. Merge a row of fragments into one sentence with a specific claim.
**Before:**
> Caching cuts repeat work.
>
> That is the real win.
>
> Retries hide brief outages.
>
> That is the real win.
**After:**
> Caching cuts repeat work.
>
> Retries hide brief outages.

### 3. Sayings that sound deep

**Watch for:** the real question is, at its core, in reality, what really matters, fundamentally, the deeper issue, the heart of the matter, X is the Y of Z, X becomes a trap, X is not a tool but a mirror, the language of, the currency of, the architecture of
**Problem:** An ordinary point is dressed as a hidden truth or an aphorism. Replace the saying with the specific claim.
**Before:**
> The real question is whether teams can adapt. At its core, what really matters is organizational readiness.
**After:**
> The question is whether teams can adapt, and that depends on organizational readiness.

### 4. Staged run-up before the point

**Watch for:** Let's dive in, let's explore, let's break this down, here's what you need to know, now let's look at, without further ado, heads up, quick note, Honestly?, Look, Here's the thing, The thing is, Let's be honest, Real talk
**Problem:** The writer announces the point or stages a moment of candor instead of making the point. Remove the run-up. "Honestly" inside a casual sentence is ordinary; the tell is the standalone opener before a routine claim.
**Before:**
> Is it worth the price? Honestly? It depends on how often you'll use it.
**After:**
> Whether it's worth the price depends on how often you'll use it.

### 5. Arguing with no one

**Watch for:** This isn't (mainly) about, I'm not saying, To be clear, Don't get me wrong, This is not to say, Some might say... but, A tempting approach would be, One might be tempted to, You might think... but, It would be easy to just
**Problem:** The text answers an objection or rejects an option that appears nowhere else, usually a leftover from an earlier draft. Remove the defense; if it holds a real claim, state the claim. Keep an objection the text attributes or answers in full, and an option a reader would actually weigh.
**Before:**
> Session tokens are rotated every 24 hours. A tempting approach would be to rotate them by restarting the auth service on a cron job, but that would drop every active session. Rotation happens in place, and clients refresh transparently.
**After:**
> Session tokens are rotated every 24 hours, in place, and clients refresh transparently.

## B. Rhythm by rule

### 6. Forced triads

Ideas arrive in threes to sound complete: three adjectives ("innovation, inspiration, and insights"), three parallel examples, or three short facts followed by a lesson. Keep three items when each adds a distinct idea; otherwise merge them, develop the strongest, or vary the structure.

### 7. Repeated sentence openings

Several sentences in a row start with the same subject, often *she* or *he*. Merge sentences, change the subject, or begin with the action, without banning the word. A repeated opening can be deliberate rhythm ("She came. She saw. She conquered.").

### 8. Dashes as the universal connector

The final rewrite must not contain em dashes (—) or en dashes (–), including spaced dashes and double hyphens (` -- `) used as dashes, unless the writer's sample uses them; then match the sample's rate. Replace each with a period, comma, colon, or parentheses, or rewrite the sentence. Leave dashes and hyphens alone inside quotations, titles, proper names, code, commands, paths, and URLs. Keep an en dash in a range (`10–20`, `2019–2023`), and a dash that the language of the text requires, such as the Spanish dialogue dash (`—No lo sé —dijo Ana.`). Editors and journalists use dashes too, so one dash is *weak alone*; a text full of them is not.

### 9. Stacked qualifiers

**Watch for:** to be fair, it's also possible, could potentially, might arguably, in some cases it may, this is an inference
Qualifiers pile up until every claim sounds uncertain ("could potentially possibly" for "may"). Cut the extra layers, but keep a qualifier the source supports and the meaning needs, along with scope statements, legal and safety notices, and real corrections. Ordinary hedges such as *perhaps* are not tells. *Weak alone.*

### 10. Hyphenated pairs everywhere

**Watch for:** high-quality, well-known, well-documented, long-term, real-time, client-facing after the noun they describe
Keep the hyphen before a noun (`a high-quality report`) and drop it after (`the report is high quality`). Words always spelled with a hyphen, such as third-party, keep it. *Weak alone.*

### 11. Passive voice and missing subjects

The text hides who acts or drops the subject ("No configuration file needed."). Use active voice when the source names the actor and the sentence gets clearer. Never supply an actor the source does not name; keep the passive instead. *Weak alone.*

## C. Inflation and borrowed authority

The fact underneath is usually sound. Keep it and remove the dressing.

### 12. Overused AI words

**Watch for:** Actually, additionally, align with, bolstered, crucial, deep dive, delve, enduring, enhance, garner, gate/gated/gating (figurative), highlight (verb), interplay, intricate/intricacies, key (adjective), landscape (abstract noun), meticulous/meticulously, pivotal, quietly, robust (figurative), showcase, tapestry (abstract noun), testament, underscore (verb), valuable, vibrant
Models use these words far more often than people do, especially together. Use the plain word or cut it. A formal word outside these lists is not a tell by itself.

### 13. Inflated significance

**Watch for:** stands as a testament, a pivotal or crucial moment, plays a key role, marking or shaping the, underscores its importance, reflects a broader, enduring or lasting legacy, setting the stage for, evolving landscape, indelible mark; Despite these challenges... continues to thrive, Challenges and Legacy, Future Outlook; the future looks bright, exciting times ahead, a step in the right direction
An ordinary detail is said to mark a change, prove a legacy, or promise a future, as a phrase, a stock "challenges and outlook" section, or a send-off paragraph. Keep the fact and drop the significance. End on the last concrete fact, or on real plans the source states.

### 14. Vague connection or association

**Watch for:** associated with, in association with, connected to, in connection with, linked to, tied to
"Associated with the leadership of ExampleCorp" hides whether he was the CEO or a consultant. Name the relationship the source gives; if it gives none, keep the vague wording rather than inventing a role.

### 15. Shallow -ing riders

**Watch for:** highlighting, underscoring, emphasizing, ensuring, reflecting, symbolizing, contributing to, cultivating, fostering, encompassing, showcasing
An -ing phrase bolted onto a fact makes it sound deeper ("..., reflecting the community's deep connection to the land"), even when attributed to a named source. Keep the rider only when the source supports what it claims.

### 16. Sales language

**Watch for:** rich (figurative), profound, exemplifies, commitment to, natural beauty, nestled, in the heart of, groundbreaking (figurative), renowned, featuring, diverse array, breathtaking, must-visit, stunning
The text reads like an advertisement for a place, product, or organization. State what the thing is.

### 17. Borrowed authority

**Watch for:** experts argue, observers have cited, industry reports, some critics, several publications; cited, featured, or profiled in [a list of outlets]; active social media presence, over N followers
Unnamed experts prop up a claim; a list of prestige outlets props up a person. When the source names who said what, use that; otherwise cut the unsupported claim or the list. A missing citation alone is not a tell.

### 18. Avoiding is, are, and has

**Watch for:** serves as, stands as, functions as, operates as, marks, represents [a]; boasts, features, offers, maintains [a]; refers to
Use *is*, *are*, or *has* when the plain verb says the same thing. Keep the longer verb when its literal meaning matters: a church that serves as a polling station is not one, and a sign that represents a command is not the command.

## D. Formatting by rule

Templates also produce clean formatting. The tell is decoration on every item.

### 19. Bold as decoration

Words are bolded without a reason, or every list item has a bold label and a colon. Remove the bold. Turn a labeled list into prose when the labels carry no information of their own, and keep each item's claim.

### 20. Decorative headings

Title Case headings, emojis or arrows (→) as decoration, a horizontal rule between every section, a top heading that repeats the title, or a heading written for effect ("The decision, on one screen") instead of naming its content ("How the six options compare"). Use sentence case, remove the decoration, and let the title stand once.

### 21. Curly quotation marks

Curly quotes (“...”) where the writer or target format uses straight ones ("..."). Most editors curl quotes automatically, so this is *weak alone*.

## E. Leftovers from the chat and the draft

Remove these outright.

### 22. Chatbot residue

**Watch for:** I hope this helps, Of course!, Certainly!, Great question!, You're absolutely right, Would you like..., Want me to...?, Should I continue?, let me know, here is a...
A greeting, praise, offer, or closing left in text that should stand on its own. It is the most certain tell and the easiest to miss when it wraps real content. Remove the wrapper and keep the content.

### 23. Knowledge-limit disclaimers and guesses

**Watch for:** as of [date], up to my last training update, while specific details are limited, based on available information, not publicly available, not widely documented or disclosed, in the provided or available sources, maintains a low profile, likely [grew up, studied, began], it is believed that
The text notes where the model's knowledge ends, or admits it found no source and fills the gap with a guess. Cut the guess. State what the source says about the gap at its original strength ("few details" stays "few details"), or remove the sentence.

### 24. A heading repeated in the first sentence

A heading is followed by a one-line paragraph that restates it ("## Performance", then "Speed matters."). Remove the repeated sentence.

### 25. Writing about the document instead of its subject

**Watch for:** what the text replaced ("was added to replace"); how it was assembled ("compiled from", "anything unconfirmed is flagged rather than guessed"); a layout the reader can already see ("the table below compares", "this section is organized by owner").
Mention a previous version only in change logs, release notes, and migration guides. Keep a source credit the reader can follow and a caveat that changes what the reader should do; cut the account of how you worked. State a convention only when the reader cannot infer it, once. A single description of the page is *weak alone*.

## F. Writing for the wrong reader

A model writes for a reader who shares no context. A reply in a thread has a reader who already knows the background. Act on this pattern when you can see the surrounding conversation, or when the text plainly is a reply; otherwise ask or leave the text alone.

### 26. Re-explaining what the reader knows

**Watch for:** a short reply that restates the problem, walks through the diagnosis, and lays out the evidence before it reaches the decision; a query or numbers included to prove a plan will work; background the other person wrote or already agreed to; the answer in the last line.
**Problem:** Rebuilding context the reader has buries the point, and each sentence can read fine on its own, so this survives sentence-level cleanup. Lead with the decision and keep only the reasoning that would change whether the reader agrees: usually one fact they lack and any link they need to act. The diagnosis and proof belong in the ticket or document that follows.
**Before:**
> Yeah, you're right, this works around the issue rather than fixing it. The real fix is in `MergeService`: when we move a child under a new parent, it should update `pipeline_id` along with `parent_id`. We can backfill the bad rows from the audit log with `Change.where(field: "pipeline_id", source: "merge")`. I checked QA: 123 past merges, only 6 rows wrong now, so the cleanup is small.
>
> Since `MergeService` is shared and not specific to this account, I'd rather open a separate ticket than widen this PR. The fallback here is fine to keep until then.
**After:**
> Agreed, this is a workaround. Fixing it properly in `MergeService` would widen this ticket well past its scope: it is shared code, not specific to this account, and the bad rows also need a backfill.
>
> I'd rather keep this PR account specific, open a separate ticket for the `MergeService` fix and the backfill, and keep this fallback until then.
