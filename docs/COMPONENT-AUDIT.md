# TraceLoop Component & Block Audit

Deep audit of every style (166) across all 13 taxonomy groups and every block
(~340) across the catalog, generated 2026-12-02 by parallel subagent review.
Criteria per item: start/end correctness, taxonomy grouping, project-rule
consistency, concrete improvements, and gaps vs. sibling items.

## Contents

### Styles, by group
- [group-text](#group-text)
- [group-buttons](#group-buttons)
- [group-forms](#group-forms)
- [group-controls](#group-controls)
- [group-nav](#group-nav)
- [group-feedback](#group-feedback)
- [group-overlays](#group-overlays)
- [group-cards](#group-cards)
- [group-media](#group-media)
- [group-data](#group-data)
- [group-loaders](#group-loaders)
- [group-transitions](#group-transitions)
- [group-scenes](#group-scenes)

### Blocks, by batch
- [blocks-A](#blocks-a)
- [blocks-B](#blocks-b)
- [blocks-C](#blocks-c)
- [blocks-D](#blocks-d)
- [blocks-E](#blocks-e)

---

## text — Text & Typography

### typewriter (`src/styles/typewriter-loader.js`)
- **Start/End:** Clean one-shot with a defined end (`done()` stops the timer and the caret blink) and a defined empty state (`clear()`). `prefers-reduced-motion` is checked once at creation (line 86-88): the full line is shown instantly, the caret never blinks, and `.ttw-no-anim` kills the CSS transition too (typewriter.css:44-46) — belt and suspenders. `destroy()` (lines 210-220) clears the loop timer and the per-character timeout, cancels the caret's WAAPI blink animation, removes the injected `line`/`caret` nodes, restores `el.textContent`, the `aria-label`, inline color and forced `position`. No leaks found.
- **Grouping:** Correct — a typed line of text is squarely "text & typography."
- **Consistency:** Vanilla ES5 IIFE, window-global, correct. CSS (typewriter.css) uses only `currentColor`/`var(--tl-ease-out)`, no ad-hoc hex. Doc comment at top explains the *why* (distinct from ShuffleLoader) per rule. One naming inconsistency with siblings: this style's per-character timing option is `typeMs` (line 50) while every other one-shot text style in the group uses `durationMs` (textrotate, textmask, wordmorph, charflip, letterstagger, highlight, quotefade) — `typeMs` is defensible on its own (it's milliseconds-per-character, not a total duration) but it is the one outlier name in the group.
- **Improvements:**
  1. Expose an `onComplete` callback (fired from `done()`, line 123) — every one-shot style in this group lacks one, but typewriter's `type()` is the most obvious place a consumer would want to chain something (e.g. show a submit button after the line finishes).
  2. `finish()` (line 168) does not stop the caret blink unless it calls `stopBlink()` — it does — but it leaves `running` only set false via no explicit line; actually `running = false` is missing from `finish()` (compare to `done()`/`clear()`), so `isRunning()` can report `true` after `finish()` is called mid-type. Minor but a real state bug: call `tw.type()`, then `tw.finish()` immediately, then `tw.isRunning()` → returns `true` incorrectly.
  3. `restMs` and `startDelay` are only used by `start()`'s demo loop; there's no documented way to get the interval the demo loop uses without reading source — fine for now, just note for README if this ever gets more options.
- **Gaps:** None relative to siblings beyond the `onComplete` absence noted above (shared across the whole group).

### countup (`src/styles/countup-loader.js`)
- **Start/End:** One-shot with a clear end (`frame()` clamps `progress` to 1 and calls `print(to)`); optional `restMs` loop. Reduced motion (line 100-101) is read once and `start()` short-circuits straight to `print(to)` — no counting at all, correct per the doc comment. No `destroy()` leak: `rafId` and `repeatTimer` are both cleared (lines 167-170). No CSS file, matches its own doc comment ("nothing to inject").
- **Grouping:** Debatable. The library already has `countdown` (feedback group) doing the mirror-image job — a number ticking toward a target, with an `onDone` callback and `warnAt` emphasis. `countup` and `countdown` are the same functional category (a number arriving at a target) yet live in two different taxonomy groups. Per the stated rule ("grouped by what it does, never how it looks"), these should probably be siblings in one group — most plausibly `feedback` (where `meter`, `progressring`, `sparkline`, `ticker` and `countdown` already live), not `text`.
- **Consistency:** Vanilla ES5 IIFE, correct. No CSS, correctly documented as unnecessary. Doc comment is thorough about provenance (countup.js, MIT) and the `value` vs `to` naming (lines 41-43), which is a genuinely useful "why." Option naming diverges from `countdown-loader.js`'s sibling conventions: `countdown` takes `onDone`; `countup` has no completion callback of any kind, despite `countdown` setting the precedent in the same conceptual pair.
- **Improvements:**
  1. Add `onComplete`/`onDone` for symmetry with `countdown-loader.js` — several demo configs (`animations/scenes-11.js:231`, `scenes-13.js:131`) chain a count-up to a button fill or a chart draw and currently have no way to know when the number has landed except polling `isRunning()`.
  2. Add a `delayMs` option. Three separate demo configs pass `delayMs` to a `countup` part (`animations/scenes-11.js` "Add to Cart" `delayMs: 1600`, `animations/scenes-13.js` "Stats Row" `delayMs: 350`/`700`) expecting staggered starts, but `create()` never reads `options.delayMs` (it isn't in the destructured option list, lines 64-73) and the playground has no generic delay wrapper for parts (confirmed: no `delayMs` handling anywhere in `playground/js`). Those three numbers in "Stats Row" and the cart badge counter all start simultaneously instead of on offset clocks as the note claims — this is a shipped behavioral bug, not just a missing nicety.
  3. `easeOutBack`'s clamp exemption (lines 124-128) is correct but undocumented in the option comment — the doc comment says "Back overshoots past the target and settles" (line 49) but doesn't explain that this is *why* it's excluded from the runaway clamp; worth a one-line comment at the clamp site itself referencing the option doc.
- **Gaps:** `animations/scenes-11.js:230-231` ("Live Counter") passes `d`, `viewBox`, `strokeWidth`, `color`, `guideOpacity`, `headRadius` to a `countup` part — none of these are `CountUpLoader` options (they belong to a path-drawing style like `progress` or `orbit`). The card's own HTML includes a `.tl-live-spark` trend-line element that the note promises ("while the trend line plots beneath it") but no `parts` entry ever targets `.tl-live-spark` — the sparkline is never animated or drawn. This is a broken/incomplete demo config, not a library defect, but it means the "Live Counter" card does not do what its own note says.

### shuffle (`src/styles/shuffle-loader.js`)
- **Start/End:** Loop with a FLIP glide per cycle; each shuffle cycle has a clear end (the last animation's `finish` event clears `anims` and `running`, lines 126-133). Reduced motion (line 63-64) skips the WAAPI animate calls entirely (line 110: `if (reducedMotion) return;`) but the DOM reorder (`insertBefore`, line 103) still happens — correct per its own doc comment ("the list must stay truthful... items snap"). `destroy()` stops the interval timer and cancels any in-flight animations (lines 156-165). No leaks.
- **Grouping:** Debatable, same shape of issue as `countup`. A reordering list of task/standings rows is a "List" per its own demo category (`animations/scenes-12.js:53,77`: `category: "List"`), and its sibling list-reordering concerns (`sortable`, `treeview`, `actionlist`) all live in the `data` group, not `text`. The content being text is incidental — the mechanism (FLIP reorder of children) is identical in kind to `sortable-loader.js` (data group). Recommend moving to `data`, or at minimum flagging the overlap for the next groups.js revision.
- **Consistency:** Vanilla ES5 IIFE, correct. No CSS file, correctly documented ("FLIP is measure, mutate, invert, play, all in inline styles and WAAPI"). Good doc comment on provenance (Paul Lewis's FLIP, davidkpiano's flipping, both credited, no code copied). `i_key()` (lines 139-144) does a linear scan to fake a WeakMap — fine at the row counts this is built for, but the comment explaining why (ES5 has no Map) is good practice already followed.
- **Improvements:**
  1. `moveFrom` accepts `"last"`, `"first"`, or a numeric index (line 59, `Math.round(moveFrom)`), but passing a non-numeric string other than those two silently falls through to the numeric branch and resolves to index 0 (`Math.round("banana")` → `NaN` → clamped to 0 via `Math.max(0, ...)`). A misspelled option (e.g. `"lsat"`) fails silently instead of erroring or warning — worth a sanity check or console warning.
  2. No `onComplete`/per-cycle callback — a consumer wanting to react to each shuffle (e.g. announce the new order to screen readers) has no hook beyond polling `isRunning()`.
  3. The demo's `moveFrom: "last"` default always promotes the same visual mover; there is no "random" mode, which the note's "auto-prioritized" framing in `animations/scenes-12.js:61` slightly oversells (it is deterministic, not priority-driven) — consider either a `moveFrom: "random"` option or a note tweak to stop implying smarter logic than is implemented.
- **Gaps:** None beyond the callback gap shared with the rest of the group.

### textrotate (`src/styles/textrotate-loader.js`)
- **Start/End:** Loop (interval-driven word swap); each swap is a clean WAAPI pair with `fill: "forwards"` and proper `onfinish` cleanup removing the departed word and un-flagging `is-arriving` (lines 106-115). Reduced motion (line 38-39) is read once; `next()` short-circuits to an instant DOM swap with no animation (lines 92-96), and `start()` never begins the interval under reduced motion (line 119). `destroy()` (lines 138-146) cancels any in-flight animations, empties the container, and restores classes/`aria-label`/color. No leaks.
- **Grouping:** Correct fit for text.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (textrotate.css) uses no ad-hoc hex, only layout/positioning rules. Has a doc comment with a *why* (fixed-width slot so the sentence never reflows, lines 10-12). Options are consistent with siblings: `durationMs`, `intervalMs`, `color`, `autoStart` all match the group's vocabulary (matches `highlight`'s and `typewriter`'s naming, modulo typewriter's `typeMs` outlier noted above).
- **Improvements:**
  1. `isRunning()` (line 137) is defined as "a swap in flight" (`anims.length > 0`) rather than "the rotation loop is active" — this differs from `typewriter`/`shuffle`/`highlight`, whose `isRunning()` also considers the idle-but-looping state (e.g. `highlight`'s `running || anim != null`, line 218). A consumer polling `textrotate.isRunning()` between swaps will get `false` even though the loop is actively ticking — inconsistent semantics within the same group worth reconciling.
  2. No `onComplete`/`onSwap` callback, same gap as every other one-shot/loop style here.
- **Gaps:** None beyond the callback/isRunning semantics above.

### textmask (`src/styles/textmask-loader.js`)
- **Start/End:** One-shot reveal via `clip-path` animation with `fill: "forwards"`; `onfinish` sets `is-shown` and clears the `anim` reference (lines 43-45) — clean defined end state. Reduced motion (line 27-28) skips straight to `is-shown` with no animation (line 36). `destroy()` cancels any in-flight animation, strips the classes and the CSS custom property (lines 60-64). No leaks. `isRunning()` (line 59) correctly treats a WAAPI animation that reports `finished` playState (which can happen before `onfinish` fires) as not running — a subtlety most other styles in this group get right too, and this file calls it out explicitly in a comment.
- **Grouping:** Correct fit — a heading reveal is text.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (textmask.css) has no ad-hoc hex; it's three rules plus a reduced-motion override. Doc comment distinguishes this from Typewriter and Reveal (good *why*). Options (`durationMs`, `delayMs`, `direction`, `autoStart`) match siblings; `delayMs` here is a real, working option (unlike the demo configs that try to pass `delayMs` to `countup`, which has no such option) — this is actually the group's best example of `delayMs` done right.
- **Improvements:**
  1. No `color` option and no way to override the mask's easing — fine for a mask that's "just a wipe," but if consumers start asking for a different reveal curve there's no hook; low priority.
  2. No `onComplete` callback (shared gap).
  3. `play()` always calls `measure()`... actually there's no `measure()` here (unlike `highlight`) — the clip values are fixed percentages regardless of container size, which is appropriate given `clip-path: inset()` is already relative. No action needed; noting only because it initially looked like a possible gap and wasn't.
- **Gaps:** None found beyond the shared `onComplete` absence.

### wordmorph (`src/styles/wordmorph-loader.js`)
- **Start/End:** Loop (interval-driven blur-cross-fade). Each `swap()` kicks off a pair of WAAPI animations with `fill: "forwards"` but — unlike `textrotate` and `quotefade` — never attaches `onfinish` handlers to clear `anims` or remove/hide the departed word's intermediate state once the animation ends; `anims` is simply overwritten by the *next* `swap()` call (line 67: `anims = [out, into]`), so between swaps `isRunning()` (lines 92-95, checking `playState === "running"`) does correctly settle to `false` once WAAPI naturally finishes, but a `destroy()` called mid-animation and a rapid double-call of `next()` is handled only by `fill: "forwards"` leaving the correct visual state, with no explicit cleanup list of stale animation objects. Reduced motion (line 31-32) is read once and `swap()` skips the `animate()` calls entirely (line 58: `if (!reducedMotion)`), so the word changes instantly — correct. `destroy()` (lines 96-102) stops the timer, cancels whatever is in `anims`, empties the container. No real leak, but see Improvements #1.
- **Grouping:** Correct fit.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (wordmorph.css) has no ad-hoc hex. Doc comment gives a clear *why* ("the third way to change a word," contrasting TextRotate's slide and Shuffle's scramble). Options (`words`, `intervalMs`, `durationMs`, `blur`, `autoStart`) are consistent with `textrotate`'s and `quotefade`'s shape (`words`/`quotes`, `intervalMs`, `durationMs`).
- **Improvements:**
  1. Add `onfinish` handlers on the `out`/`into` animations (mirroring `textrotate-loader.js:106-115` and `quotefade-loader.js:102-109` exactly) so `anims` is actively pruned rather than relying on `playState` polling — this is the one place in the group where the sibling pattern wasn’t carried over, and it's a one-line-per-handler fix.
  2. No `onComplete` callback (shared gap).
  3. `blur` is a nice unique option, but there's no `easing` override hook the way `shuffle` exposes one — low priority given the curves are already well-chosen.
- **Gaps:** None beyond the above.

### charflip (`src/styles/charflip-loader.js`)
- **Start/End:** Optional loop via `intervalMs` (default 0 = once); each `play()` cancels prior animations first (`cancel()`, line 60) so repeated calls can't stack. Reduced motion (line 33-34) causes `play()` to cancel and return immediately (line 61) — because no inline opacity/transform is ever set outside the WAAPI keyframes, the glyphs simply render at their normal (visible, untransformed) static state, which is the correct accessible end state, though it relies on the absence of a CSS default rather than an explicit `.is-on`-style class the way `typewriter` does it. `destroy()` (lines 105-110) stops any timer, cancels animations, empties the container, restores `aria-label`. No leaks.
- **Grouping:** Correct fit.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (charflip.css) has no ad-hoc hex, just `perspective`/`backface-visibility`/`will-change`. Doc comment explains the *why* (distinct from TextRotate and Shuffle). No `color` option (unlike `typewriter`/`highlight`/`textrotate`) — it inherits `color: inherit` from the container instead (charflip.css:8), which is a reasonable but different strategy than those three; worth normalizing eventually but not wrong.
- **Improvements:**
  1. No `onComplete` callback — this is the style in the group where it would matter most, since `intervalMs: 0` (one-shot) is explicitly supported as a mode (line 19) but there is no way to know when that one shot has finished without manually summing `durationMs + staggerMs * (n-1)`.
  2. `setText()` (lines 88-103) duplicates the glyph-building loop from `create()` verbatim instead of extracting a shared `buildGlyphs()` helper — a 12-line duplication inside one ~120-line file; low risk but an easy simplification.
  3. `axis` only accepts `"x"`/`"y"` (line 31) with silent fallback to `"x"` on anything else (including typos) — same "fails quietly" pattern as `shuffle`'s `moveFrom`; consider a console warning for unrecognized option values across the group, not just here.
- **Gaps:** None relative to siblings beyond the callback gap.

### letterstagger (`src/styles/letterstagger-loader.js`)
- **Start/End:** One-shot by default (`autoStart` plays once on creation); calling `play()` again cancels prior animations first (lines 60-61) so it is safe to call repeatedly despite there being no built-in loop/interval (unlike `charflip`'s `intervalMs`). Reduced motion (line 34-35) makes `play()` cancel and return (line 62), leaving units at their default (visible) state since no inline style is set outside the animation keyframes — same quiet-default-state strategy as `charflip`. `destroy()` (lines 82-88) cancels animations, empties the container, restores `aria-label`. No leaks.
- **Grouping:** Correct fit.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (letterstagger.css) has no ad-hoc hex. Doc comment explains the *why*, distinguishing this from `RevealLoader` (element-level stagger) vs this file's letter-level stagger — good cross-reference. `byWord` (line 32) is a genuinely useful unique option not found on `charflip` or `typewriter`; options otherwise match the group (`staggerMs`, `durationMs`).
- **Improvements:**
  1. No repeat/loop mode at all (no `intervalMs` equivalent) — `charflip`, its closest sibling (both do per-character staggered entrance), supports looping via `intervalMs` while this one doesn't; a consumer wanting a looping letter-stagger showcase has to call `play()` on a manual `setInterval` themselves. Minor inconsistency worth either documenting as intentional (one-shot headline entrance only) or adding for parity.
  2. No `onComplete` callback (shared gap).
  3. No `color` option, same as `charflip` (inherits `color: inherit` via the container) — consistent with charflip at least, just worth deciding as a deliberate group-wide policy rather than an accident of which three files happen to expose `color`.
- **Gaps:** None beyond the loop-mode asymmetry with `charflip` noted above.

### highlight (`src/styles/highlight-loader.js`)
- **Start/End:** One-shot `sweep()`/`clear()` pair plus an optional demo loop (`start()`/`stop()`, lines 199-208). `sweepTo()` (lines 154-177) always animates from the *current* fraction, so a mid-flight re-trigger retargets smoothly rather than snapping — explicitly called out in its own comment (line 152-153) and genuinely true end-state correctness (`onfinish` pins `strokeDashoffset` to the exact target, line 172). Reduced motion (line 87-88) collapses `sweepTo()` to an instant dash-offset set with no WAAPI call at all (lines 160-164), and the demo loop (`start()`, line 200) refuses to run under reduced motion. `destroy()` (lines 210-216) stops the loop timer, cancels any in-flight animation, removes the injected SVG, un-forces `position`. No leaks.
- **Grouping:** Correct — this is textual emphasis.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (highlight.css) has no ad-hoc hex — the actual paint color is fully option-driven, not baked into the stylesheet. Doc comment is thorough, explaining the SVG-stroke-not-fill technique, the measurement approach, and accessibility. One real inconsistency: the library default for `color` (line 58-59) is `"rgba(217, 119, 87, 0.35)"` — a warm terracotta hue that doesn't correspond to any token in `src/css/base.css` (the closest analog, `--tl-accent-rule`, is `rgba(250, 249, 245, 0.28)`, a neutral paper tone, and that is exactly the value the demo config overrides it to at `animations/components.js:237`). The shipped default is effectively dead code in practice (every real usage overrides it) but it is an ad-hoc hex sitting in library source that contradicts the current neutral palette.
- **Improvements:**
  1. Change the default `color` to reference `--tl-accent-rule` conceptually (document it as "defaults to a neutral tint; pass an rgba for emphasis") instead of a hardcoded terracotta that doesn't exist anywhere else in the design system.
  2. No `onComplete` callback on `sweep()`/`clear()` (shared gap) — would be useful here specifically since `toggle()` (line 194) is explicitly built for stateful consumers (e.g. following a search match) who'd want to know when the sweep lands.
  3. The duplicated `position: static` check (lines 61-62 and again 80-82) is dead redundancy within the same function — harmless but worth collapsing to one check.
- **Gaps:** None beyond the callback gap.

### quotefade (`src/styles/quotefade-loader.js`)
- **Start/End:** Loop (interval-driven quote rotation) with proper per-swap `onfinish` cleanup removing the departed quote and clearing `is-arriving` (lines 102-109), mirroring `textrotate`'s pattern exactly. Reduced motion (line 31-32) makes `show()` skip the WAAPI pair entirely and swap the DOM instantly (lines 92-96); `start()` also refuses to begin the interval under reduced motion or with fewer than 2 quotes (line 113). `destroy()` (lines 133-141) cancels in-flight animations, empties the container, strips `role`/`aria-label`. No leaks. `reserve()` (lines 70-82) pre-measures every quote's height so the block never jumps when a longer quote arrives — a real, verified "no visible jump" guarantee, not just a claim in the doc comment.
- **Grouping:** Correct fit.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (quotefade.css) uses only `var(--tl-font-body, ...)`/`var(--tl-text)`/`var(--tl-muted)` tokens — exemplary, no ad-hoc hex at all. Doc comment gives the *why* (height reservation). Accepts both `{text, author}` objects and bare strings (lines 25-27) — a nice ergonomic touch not duplicated elsewhere in the group, worth considering for `textrotate`'s `words` array too (currently strings only, which is fine since words have no "author" analog).
- **Improvements:**
  1. No `onComplete`/`onChange` callback (shared gap) — most relevant here since consumers may want to sync a dot-indicator UI to which quote is showing.
  2. `index()` is exposed but there's no public method to jump to a specific quote (only sequential `next()`) — a "Rotating Quote" consumer wanting clickable dots would have to reimplement `show()`'s logic externally since `show` itself isn't exported.
  3. `role="group"` plus a static `aria-label="Testimonial"` (lines 36-37) never changes to reflect which quote/author is current — screen reader users get "Testimonial" as the group name but nothing live-announcing the swap (no `aria-live`), unlike `charcounter`, which does use `aria-live="polite"` for its own live text.
- **Gaps:** Missing `aria-live` region for the rotating content (see Improvements #3) — this is a real accessibility gap, not just a nice-to-have, since the quote text changes without any announcement.

### linkunderline (`src/styles/linkunderline-loader.js`)
- **Start/End:** This is a stateful hover/focus affordance, not a timed animation, so "start/end" doesn't apply in the usual sense — correctly, there is no `start()`/`stop()`/timer at all. The underline both expands and (implicitly, via `:hover`/`:focus-visible` losing) un-draws purely through CSS, so there's no JS-driven loop to leak. Reduced motion (linkunderline.css:42-46) still lets the underline *appear* instantly rather than removing the affordance altogether — correct, since the underline itself carries meaning (link identification), only its drawing motion needs reducing. `destroy()` (lines 37-41) removes the three state classes and both custom properties cleanly.
- **Grouping:** Correct — explicitly framed in its own doc comment as "the whole of the library's text affordance vocabulary."
- **Consistency:** Vanilla ES5 IIFE, correct. CSS uses `var(--tlu-thickness, ...)`, `var(--tlu-duration, ...)`, `currentColor`, `var(--tl-ease-enter)`, `var(--tl-accent)` — no ad-hoc hex. Doc comment explains the *why* (focus parity with hover, line 31-32). This style's shape (no timers, state read via `isActive()`/CSS pseudo-classes) is legitimately different from every other style in the group, and that's appropriate given what it does — not an inconsistency, just a different category of behavior (hover affordance vs. triggered/looping animation).
- **Improvements:**
  1. `isActive()` (line 35) calls `el.matches(":hover, :focus-visible")` — on older browsers without `:focus-visible` support this throws a `SyntaxError` inside `matches()` rather than failing gracefully (unsupported pseudo-classes in a selector list throw, not silently no-match, in strict legacy engines). Given the whole codebase targets ES5-friendly runtimes, wrapping this in a `try/catch` (the way `textilluminate` wraps its own `matchMedia` call, lines 56-59) would be the consistent, defensive choice.
  2. `thickness`/`durationMs`/`from` are all style-affecting options but there's no `color` override despite nearly every triggered-animation sibling having one — reasonable here since `currentColor` is almost always correct for an underline, just noting the asymmetry.
- **Gaps:** None significant.

### charcounter (`src/styles/charcounter-loader.js`)
- **Start/End:** This is a live, continuously-updating field companion (bound to an `input` event), not a one-shot or looping animation — "start/end" doesn't apply, and correctly there is no animation, timer, or rAF anywhere in the file; it's pure text + class toggling. No `prefers-reduced-motion` check exists, which is correct since nothing animates (toggling `is-warm`/`is-over` is an instant state change, not motion). `destroy()` (lines 61-67) removes the `input` listener, empties the container, strips classes and `aria-live`/`data-count`. No leaks.
- **Grouping:** Debatable but defensible. It counts *characters* (explicitly, per its own doc comment: "it counts characters, not words, because that is what a limit usually is") which is a textual concern, supporting its place in `text`. But functionally it is a form-field companion that only exists paired with an `input`/`textarea` — its only demo (`animations/components.js:1070-1078`) mounts it next to a `<textarea>` inside a form-styled card, and its nearest functional sibling, `subscribe-loader.js` (form validation feedback), lives in the `forms` group. Worth a note for the next taxonomy pass, not a clear miscategorization.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (charcounter.css) uses `var(--tl-muted)`, `var(--tl-gold)`, `var(--tl-danger)`, `var(--tl-font-head, ...)` — no ad-hoc hex. Doc comment gives a clear *why* (characters not words; `aria-live="polite"` for screen readers). `target` option (accepting a selector or element, lines 24-25) matches the pattern used elsewhere in the library for linked-element options.
- **Improvements:**
  1. `target.setAttribute("aria-describedby", el.id || "")` (line 49) sets an empty string when `el` has no `id` — this creates `aria-describedby=""` on the field, which is invalid/no-op ARIA rather than simply omitting the attribute. Guard with `if (el.id) target.setAttribute(...)`.
  2. No `onLimitExceeded`/`onWarn` callback — a form consumer might want to disable a submit button exactly when `ratio > 1` without re-deriving that logic from `count()` on every keystroke themselves.
  3. `warnAt` (default 0.8) and `max` are both unclamped against nonsensical inputs (e.g. `warnAt > 1` or negative `max` is only `Math.max(1, ...)`-guarded for `max`, not for `warnAt`) — low risk, but a `warnAt` of `1.5` would mean "never warm," silently.
- **Gaps:** None beyond the above.

### textilluminate (`src/styles/textilluminate-loader.js`)
- **Start/End:** This is a scroll-coupled reveal, not timer-driven, so it has no fixed "end" in the usual sense — it tracks the scroll position for as long as the page scrolls, by design ("the reader's own scrolling drives the ramp"). Reduced motion (lines 55-59, wrapped in `try/catch` — the one style in the group that defensively guards its `matchMedia` call) or `autoStart: false` both skip straight to `reveal()` (line 148-150), setting every word to `lit` immediately — a correct, complete static end state with no half-lit words possible. `destroy()` (lines 134-146) removes both the `scroll` and `resize` listeners, strips the class, and — notably — replaces every injected `<span class="tti-word">` back with a plain text node and calls `el.normalize()` (line 145), undoing the DOM surgery completely. This is the most thorough `destroy()` in the group: it's the only style here that structurally modifies the host's text nodes and it's also the only one that fully restores them.
- **Grouping:** Correct fit — it's explicitly text, word-by-word.
- **Consistency:** Vanilla ES5 IIFE, correct. CSS (textilluminate.css) is minimal and deliberately has no ad-hoc hex or even a hardcoded opacity (the opacity is entirely option/JS-driven, with the CSS comment explaining why no transition is declared — a transition would lag the scroll). Doc comment is excellent: explains the technique's lineage (Magic UI's text-reveal, rewritten, MIT-credited), explains the accessibility rationale for splitting by word rather than character (screen readers, copy-paste, selection — a genuinely different and better-justified rationale than any other style in the group gives for its own splitting strategy), and is the clearest "why" comment in this entire group.
- **Improvements:**
  1. `var P = global.TraceLoopPalette || {};` (line 27) is assigned but never read anywhere else in the file — dead code left over from an earlier version or copy-paste from a sibling file. Per the project's own "no dead code" rule, this line should be removed.
  2. The `resize` listener is only attached in the one branch where `start()` also runs (lines 150-152), duplicating the condition `!reduced && autoStart` that's already been evaluated at line 148 — fine today, but if that condition is ever edited in one place and not the other, `resize` and `scroll` would desync. Consider adding the `resize` listener inside `start()` itself so there's only one place this condition lives.
  3. No manual "scrollTo progress" setter beyond `apply(progress())` being called internally — `apply` is exposed in the returned API (line 159) but a consumer driving this from something other than window scroll (e.g. a custom scroll container) has to compute their own 0-1 progress number themselves, which is fine, just worth a one-line README example given it's not obvious from the API shape alone.
- **Gaps:** None of substance — this is the strongest-documented, most completely cleaned-up style in the group.

---

## buttons — Buttons & Actions

### button (`src/styles/button-loader.js`)
- **Start/End:** Clear one-shot lifecycle: `begin()` laps infinitely (seam-free, since the dash period equals the perimeter, lines 151-157), `success()`/`fail()` settle once to a defined end (full border lit, held, faded, lines 177-192), `reset()` returns to idle. Reduced motion is checked once at creation (line 71-72) and every public method (`begin`, `success`, `fail`, the `fill`/`ripple` variants' `begin`/`drain`) bails out early, collapsing to a static idle button — correct. `destroy()` (lines 218-222) cancels both animations and removes the SVG/forced `position` — correct for the default `trace` variant.
- **Grouping:** Correct fit for "buttons" — the border/fill/ripple feedback only exists to answer a button press. (Note: its CSS lives in `src/css/transitions.css` and `src/css/page-variants.css` rather than a dedicated `button.css`, left over from when it was filed with the other transition styles — harmless but worth knowing when searching for its styles.)
- **Consistency:** ES5 IIFE, doc comment present and explains *why* (lines 1-29). One real gap: in the `ripple` variant's `destroy()` (line 379-383), the demo timer and pointerdown listener are cleaned up but **no in-flight ripple `<span>` elements are removed** — `makeRipple`'s `begin()` creates `.orbit-loader-button-ripple` spans whose removal is wired to `anim.onfinish` (line 343), but `anim.cancel()` never fires `finish`, so any ripple still mid-flight when `destroy()` runs is orphaned in the DOM forever. The `fill`/`ripple` variants also use bare `setTimeout`/`clearTimeout` (lines 294-303, 370-377) where the main `trace` controller consistently uses `global.setTimeout`/`global.clearTimeout` (lines 190, 209, 214) — a small internal inconsistency, not a bug.
- **Improvements:**
  1. Track the ripple `<span>` created in `makeRipple.begin()` (push to an array like `button-loader.js`'s outer `lapAnim`/`successAnim` pattern) and remove any still-attached dot in `destroy()`.
  2. Use `global.setTimeout`/`global.clearTimeout` consistently in `makeFill`/`makeRipple` to match the rest of the file.
- **Gaps:** None relative to siblings — it's the most complete style in the group (three variants, full lifecycle API, demo loop).

### like (`src/styles/like-loader.js`)
- **Start/End:** One-shot per toggle with a true end state (`paint()`, lines 127-136, is the resting frame; `playLike`/`playUnlike` only decorate the transition to it). Reduced motion is checked once (lines 115-116) and both `playLike`/`playUnlike` bail immediately, falling straight to the static `paint()` result — correct. `destroy()` (lines 231-247) cancels every live animation via the `liveAnims` tracking array (lines 138-145), removes the heart/burst/count DOM, and restores `role`/color — thorough, no leaks.
- **Grouping:** Correct fit — it's a toggle button with state, same family as `voting`/`bookmark`.
- **Consistency:** ES5 IIFE, strong doc comment explaining the un-like-is-quiet design decision (lines 2-7). Options line up with siblings: `color`, `durationMs`, `label`/`labelOn` match the house pattern seen in `button`/`copybutton`. `trigger: 'none'` (line 43, `options.trigger`) is a nice escape hatch its siblings (`bookmark`, `voting`) don't offer, though they don't need one since they have no equivalent auto-click binding ambiguity.
- **Improvements:**
  1. No `onChange`/`onLike` callback — `bookmark` has `onChange` and `voting` has `onChange`; `like` only exposes imperative `toggle()`/`like()`/`unlike()` with no way to be notified of a user-driven click. Add an `onChange(liked, count)` option for parity.
  2. `fmt()` (line 123-125) always abbreviates ≥1000 as "k" with one decimal; for exactly round thousands (e.g. 2000) it renders "2k" correctly, but there's no `maxCount`/formatter override for consumers who want raw numbers — minor, note only if a consumer asks.
- **Gaps:** None significant.

### bookmark (`src/styles/bookmark-loader.js`)
- **Start/End:** Clean one-shot toggle; `paint(false)` on creation establishes the resting frame with no animation (line 81), `paint(true)` on toggle plays a single pop WAAPI animation with a real end (the `onfinish` nulls `anim`, line 65-66). Reduced motion is checked once (lines 30-31) and `paint()` skips the animation branch entirely when set (line 59) — correct. `destroy()` (lines 90-100) cancels the animation and removes the SVG and all attributes it added — correct.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE, short doc comment present (lines 1-8) though it is the thinnest in the group — one sentence, no options list rationale beyond the inline JSDoc block (lines 13-19). `durationMs` default (150ms) is for the pop only — consistent naming with siblings even though the number itself is much shorter than `like`'s 420ms, which is fine since the motions differ in kind.
- **Improvements:**
  1. No `color` option — every other toggle-style sibling that uses a brand color (`like`, `ripplebutton`, `liquidhover`) exposes one; `bookmark`'s saved color is hardcoded to `--tl-gold` in CSS (bookmark.css line 19) with no way to override per instance. Add a `color` option for parity with `like`.
  2. The doc comment (lines 1-8) doesn't explain *why* un-bookmarking is quiet (no pop/no burst) the way `like-loader.js`'s header does for its own quiet-unlike choice — worth a one-line addition so the asymmetry reads as intentional rather than accidental (currently both saved and unsaved paths get the same pop animation, lines 61-64, so there's no asymmetry to explain, but the comment at the top implies one with "pops once; pressing again empties it quietly" — that's inaccurate, the un-save also plays a small pop, just with a different, inverted keyframe set).
- **Gaps:** No `onComplete` style hook beyond `onChange`; consistent enough with the group, not really a gap.

### copybutton (`src/styles/copybutton-loader.js`)
- **Start/End:** One-shot confirmation with a clear end state (`finish()`, line 49, returns the label/glyph to idle after `holdMs`). However, **there is no `prefers-reduced-motion` check anywhere in the file** — unlike every other sibling in this group. The visible motion is limited to CSS color/border transitions (copybutton.css lines 14, 17-20), so the omission is low-risk, but the CSS's own reduced-motion block (copybutton.css lines 35-37) targets `.tcp-glyph`, which has no `transition` declared on it anywhere in the stylesheet — the reduced-motion override is inert, guarding a property that was never animated. `destroy()` (lines 104-112) clears the timer, removes listeners, and empties the element — correct, no leaks.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE, doc comment present and explains why confirmation matters (lines 1-8). Options use `holdMs`/`onCopy` instead of the group's more common `durationMs`/`onChange` — a defensible rename since "hold" describes the confirmation's dwell time rather than an animation's length, but it does mean copybutton is the one style in the group whose primary timing knob doesn't match the `durationMs` convention used by `button`, `like`, `ripplebutton`, `fab`, `iconswap`.
- **Improvements:**
  1. Remove the dead `@media (prefers-reduced-motion: reduce)` block in copybutton.css (lines 35-37) or give `.tcp-glyph` something to actually disable, since right now it documents an intention the code doesn't fulfill.
  2. Consider renaming `holdMs` to `durationMs` (or at least aliasing it) for discoverability alongside sibling styles, since an agent or developer skimming the group's options will expect `durationMs` to exist.
- **Gaps:** No reduced-motion variable at all — every sibling in the group declares one even when (like `voting`) the actual motion is trivial; copybutton should too, for consistency and in case a future change adds a real animated transition.

### iconbutton (`src/styles/iconbutton-loader.js`)
- **Start/End:** One-shot press ring with a clean end (`anim.onfinish` nulls the reference, line 53); the 120ms `is-pressed` class removal via `global.setTimeout` (line 46) always fires regardless of reduced motion, which is correct since it's a non-animated state class, not an animation. Reduced motion is checked once (lines 28-29) and `press()` returns before the ring animates when set (line 47) — correct. `destroy()` (lines 68-78) cancels the animation, removes listeners, removes the ring element, and strips every class/attribute/custom-property it added — thorough.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). Uses `tone` (`"neutral"|"accent"|"danger"`) instead of a free-form `color` option — unlike `button`'s `dangerColor`/`color` pair or `like`'s `color`. This is a real naming divergence: `tone` is a closed enum baked into CSS classes (`tib-neutral`/`tib-accent`/`tib-danger`, iconbutton.css lines 34-35) rather than an open color string, so it can't be restyled to an arbitrary brand color the way its siblings can.
- **Improvements:**
  1. No `durationMs` option — the ring's 380ms is hardcoded (line 51). Every comparable sibling (`button`, `like`, `ripplebutton`, `fab`) exposes its primary animation length; add `durationMs` here too.
  2. Consider accepting a `color` option in addition to (or instead of) the closed `tone` enum, so a consumer with a non-default accent isn't stuck with the three baked-in tones.
- **Gaps:** No `onComplete`/`onChange` callback beyond `onPress` — consistent naming choice given it's a stateless press (not a toggle), so this isn't really a gap.

### ripplebutton (`src/styles/ripplebutton-loader.js`)
- **Start/End:** Clean one-shot: each ripple animation's `onfinish` removes its own `<span>` and unregisters it from the `anims` array (lines 47-50) — unlike `button-loader.js`'s own `ripple` variant, this one tracks every ripple and `destroy()` (lines 71-78) calls `.cancel()` on each tracked animation. **Same underlying WAAPI gotcha as `button-loader.js`'s ripple variant applies here too**: `anim.cancel()` does not fire `finish`, so canceling in `destroy()` stops the animation but leaves the `<span>` element itself in the DOM, since removal is wired only to the `onfinish` handler (line 47-48). Reduced motion is checked once (lines 25-26) and `ripple()` returns immediately when set (line 34) — correct.
- **Grouping:** Correct fit — the canonical "material press" is unambiguously a button behavior.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). Options (`color`, `durationMs`, `keyboard`) match the group's naming conventions well. One small bug: line 57, `if (!options.keyboard === true) return;` — operator precedence makes this `(!options.keyboard) === true`, i.e. "return when keyboard is falsy," which happens to produce the intended default-on behavior only because `options.keyboard` defaults to `undefined` (falsy) and the doc says default is `true` — but if a consumer explicitly passes `keyboard: true`, `!true === true` is `false === true` → the condition is false and the keydown path proceeds (correct by luck); if they pass `keyboard: false`, `!false === true` → `true === true` → returns (correct by luck). The logic is correct by coincidence of truthy/falsy mapping for booleans, but the expression is misleading, and if `options.keyboard` is passed as a non-boolean truthy value (e.g. `1`), `!1 === true` is `false === true` → the condition is false, keyboard ripple proceeds — same accidental correctness, but it reads as a bug waiting to bite on refactor.
- **Improvements:**
  1. Rewrite `if (!options.keyboard === true) return;` (line 57) as `if (options.keyboard === false) return;` to make the intended "default true, opt out" logic explicit instead of relying on double-negation arithmetic.
  2. Same destroy/orphan-span issue as `button-loader.js`'s ripple variant: cancel a live animation in `destroy()` and the triggering `<span>` is never removed since `onfinish` never runs. Remove spans directly in `destroy()` instead of relying solely on `onfinish`.
- **Gaps:** None beyond the above.

### voting (`src/styles/voting-loader.js`)
- **Start/End:** The vote bump is a one-shot WAAPI animation with no stored reference and no `onfinish` cleanup needed (it's a transform/opacity animation on an already-persistent element, lines 65-68) — fine, nothing to leak. Reduced motion is checked once (lines 29-30) and `paint()` skips the bump animation when set (line 64) — correct. `isRunning()` truthfully always returns `false` with a comment explaining why (line 87-88) — good, honest API rather than faking a "running" state.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). No `color`, `durationMs`, or `onComplete` — the only configurable surface is `value`/`label`/`onChange`. This is a notably thinner option surface than `like`/`bookmark`, understandable since the arrows' colors come from CSS state classes (`voting.css` lines 31-32) rather than a runtime option.
- **Improvements:**
  1. `destroy()` (lines 89-95) removes all children and classes but doesn't remove the `click` listeners it attached inside `makeButton()` (line 44) before the buttons are detached — harmless in practice because detaching the `<button>` elements from the DOM lets them (and their listeners) be garbage collected together, but worth noting as the one sibling that doesn't explicitly `removeEventListener` before teardown.
  2. No `durationMs` option for the 220ms bump (line 68 hardcodes it) — add one for parity with the rest of the group.
- **Gaps:** None major.

### magnetic (`src/styles/magnetic-loader.js`)
- **Start/End:** This is a continuous pointer-following interaction, not a loop or a one-shot — the "end state" is `release()`'s spring back to `transform: none` (lines 73-85), which is correctly a one-shot WAAPI animation with `onfinish` resetting `willChange` (line 84). Reduced motion is checked once (lines 38-39); `onMove` bails early (line 64) so the element never actually leans, but the `pointerenter`/`pointermove`/`pointerleave`/`focus`/`blur` listeners are still attached (lines 87-91) even when reduced motion is active — harmless (they become no-ops) but inconsistent with `liquidhover`, which skips attaching its pointer listeners entirely under reduced motion (liquidhover-loader.js lines 76-80). `destroy()` (lines 103-113) cancels the animation, removes all five listeners, restores the original inline `transform`/`willChange`, and strips classes — thorough.
- **Grouping:** Borderline. Its own doc comment says "a button **or card**" (line 2) and the demo config only exercises it on a CTA button, but the style itself makes no button-specific assumptions (no ARIA, no role, nothing clipped to a button's shape) — unlike `liquidhover`, which is explicitly button-shaped (`overflow:hidden`, `isolation:isolate`). `media` (home of `tilt`, `glowfollow`, `cursortrail` — other generic pointer-following effects) is an equally or more defensible group for `magnetic` than `buttons`. Not wrong where it is, since it's demoed as a button effect, but worth a maintainer decision given the stated rule ("what it does, never how it looks") — what it *does* is track a pointer, which `media`'s existing members do too.
- **Consistency:** ES5 IIFE, doc comment explains the *why* for the capped-fraction design unusually well (lines 10-12). Uses `strength`/`max`/`spring` instead of `durationMs`/`color` — a reasonable divergence since it has no discrete trigger and no inherent color, but it means `magnetic` and `liquidhover` (its closest sibling in behavior) use different vocabularies for the same concept (`spring` in both, good; but `strength` here vs. `strength` in `liquidhover` too — actually these two agree well, see below).
- **Improvements:**
  1. Skip attaching the five pointer/focus listeners entirely when `reducedMotion` is true (mirror `liquidhover`'s `if (!reducedMotion) { ... }` guard, lines 76-80) rather than attaching them and letting `onMove` no-op — saves event overhead and matches the sibling's pattern exactly.
  2. Consider cross-referencing this style and `liquidhover` in each other's doc comments, since they are the group's two pointer-following styles and a reader of one won't discover the other without already knowing the catalog.
- **Gaps:** None beyond the grouping question above.

### fab (`src/styles/fab-loader.js`)
- **Start/End:** `openMenu()`/`close()` are one-shot, triggered transitions with real end states (CSS classes `is-open`, animations with `fill: "forwards"` or `fill: "both"`, lines 82-87, 98-101) — the menu is either fully open or fully closed, no stuck mid-state. Reduced motion is checked once (lines 26-27) and both `openMenu()`/`close()` skip their WAAPI calls when set, falling straight to the instant class-toggled end state (lines 81, 98) — correct. **No `destroy()` cleanup of the stagger animations in flight** — `openMenu()`/`close()` call `.animate()` without storing the returned `Animation` objects (lines 82-87, 99-100), so `destroy()` (lines 122-125) can't cancel them explicitly; it instead relies on `el.innerHTML`-style removal (`while (el.firstChild) el.removeChild(...)`, line 123) to detach the animating elements, which does stop the animations as a side effect of DOM removal. Functionally fine, but it means `destroy()` has no animation-cancellation code at all, unlike `button`/`like`/`iconbutton`/`press`.
- **Grouping:** Correct fit — "a floating action button" is definitionally a button.
- **Consistency:** ES5 IIFE, doc comment explains *why* the open actions leave the tab order (lines 2-4) — good. Keyboard handling (Escape closes, first item auto-focused on open, lines 89, 110-111) is solid and matches `sharebar`'s and `splitbutton`'s menu-pattern siblings. `durationMs` option (default 260ms) matches the group convention.
- **Improvements:**
  1. Store the per-item stagger `Animation` objects (at least the trigger's rotate animation) so `destroy()` can explicitly cancel in-flight animations rather than relying on implicit cleanup via DOM removal — matters if a consumer ever destroys a FAB without removing its container element first.
  2. `toggle()` (line 105) has no reduced-motion-specific path beyond what `openMenu`/`close` already handle — fine, just confirming no gap, not an actionable item.
- **Gaps:** No `onOpen`/`onClose` callback — only per-action `onClick` (line 53). `sharebar` similarly has no `onOpen`/`onClose`. Minor, shared gap across the group's two "fan out" styles.

### sharebar (`src/styles/sharebar-loader.js`)
- **Start/End:** One-shot open/close with the same pattern as `fab`: `set()` (lines 70-80) toggles a clean binary end state regardless of motion; reduced motion is checked once (lines 34-35) and the per-item stagger animation is skipped under it (line 76), leaving the instant CSS-opacity end state (sharebar.css line 30, gated by `.is-open`) — correct. `destroy()` (lines 95-98) clears all children and the `is-open` class — fine, same "cleanup via removal" pattern as `fab`, with the same caveat that in-flight item animations aren't explicitly canceled (none are stored).
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE, doc comment explains why targets are real links (lines 2-4) — good, matches the accessibility rigor of `fab`. Deliberately escapes consumer-supplied `label`/`icon`/`href` text via its own `esc()` helper (lines 25-29) before building `innerHTML` — this is the *only* style in the group that takes raw HTML-adjacent user strings and defends against injection explicitly; worth praising, not flagging.
- **Improvements:**
  1. `trigger.href`/`targets[].href` are inserted as plain attribute values (`a.href = t.href || "#"`, line 48) without validating scheme — a `javascript:` URL in `t.href` would execute on click same as any anchor. Low severity since this is consumer-supplied configuration data, not end-user input, but worth a one-line scheme allowlist (`http:`/`https:`/`mailto:`) given the file already takes injection seriously elsewhere.
  2. No `durationMs` option for the 200ms stagger (line 78 hardcodes it) — add one for parity with `fab`'s `durationMs`.
- **Gaps:** Same `onOpen`/`onClose` gap noted under `fab`.

### liquidhover (`src/styles/liquidhover-loader.js`)
- **Start/End:** Continuous pointer-tracking blob with a correct one-shot return: `leave()` (lines 68-74) sets a slower transition duration and animates back to center via a CSS transition (not WAAPI), which is a defensible choice but means there's no `Animation` object to track or that `destroy()` could cancel mid-flight — if `destroy()` runs while the CSS transition is still running, the blob element is simply removed (line 92), which is fine. Reduced motion is checked once (lines 33-34) and the pointer listeners are only attached when motion is allowed (lines 76-80, the one sibling that does this correctly, see `magnetic` note above) — correct, and the CSS backs it up with its own `@media (prefers-reduced-motion: reduce) { .tlq-blob { display: none; } }` (liquidhover.css lines 32-34), a nice belt-and-suspenders match between JS and CSS.
- **Grouping:** Correct fit — explicitly scoped to a button's own body (`overflow:hidden`, `isolation:isolate`, liquidhover.css lines 6-7), unlike `magnetic`'s broader applicability.
- **Consistency:** ES5 IIFE, doc comment explicitly cross-references `ripplebutton` to explain the conceptual difference (press vs. hover), which is exactly the kind of catalog-awareness the other styles' comments lack (lines 4-7) — good practice, worth replicating elsewhere. Options (`strength`, `size`, `spring`, `follow`, `color`) read clearly; `strength` matches `magnetic`'s naming for the same concept.
- **Improvements:**
  1. None beyond the general cross-reference point already modeled well here — consider back-porting this style's "compare to the related sibling" sentence into `magnetic`'s and `ripplebutton`'s doc comments.
- **Gaps:** No `durationMs` alias for `spring`/`follow` — acceptable since two knobs genuinely describe two different phases (tracking vs. return), not a real gap.

### splitbutton (`src/styles/splitbutton-loader.js`)
- **Start/End:** The menu open/close is binary and instant (`menu.hidden` toggle, lines 78/91) with no animation at all — a legitimate `static`/`functional` design, not a defect. **No `prefers-reduced-motion` check anywhere in the file** — acceptable only because there is genuinely no motion to gate (the CSS's `@media (prefers-reduced-motion: reduce) { .tlsb-menu { transition: none; } }`, splitbutton.css lines 70-72, guards a `transition` that `.tlsb-menu` never actually declares, same inert-media-query pattern as `copybutton`). `destroy()` (lines 117-123) closes the menu, removes classes, and removes both the row and menu DOM nodes — correct and complete, no animation state to leak since there's none.
- **Grouping:** Correct fit — "a primary action with a caret that opens a menu of related actions" is squarely a button composite.
- **Consistency:** **Uses `it.value ?? i` on line 54** — the nullish-coalescing operator (`??`) is ES2020 syntax, not ES5. This directly violates the repo's binding coding rule #1 ("Vanilla JS (ES5-compatible syntax ... no `import`/`export`) ... in the library source files") and is the only ES2020+ syntax found anywhere in this group's thirteen other files. ES5 IIFE wrapper otherwise, doc comment present and cites its research source (PrimeReact SplitButton, lines 2-3) — a nice provenance note none of its siblings include.
- **Improvements:**
  1. Replace `it.value ?? i` (line 54) with `(it.value != null ? it.value : i)` to restore ES5 compatibility — this is the one correctness-adjacent fix in the whole group that should be treated as a build-breaking risk on any ES5-only target (old Safari, old IE-class environments the IIFE pattern exists to support).
  2. Remove the dead `transition: none` reduced-motion override in splitbutton.css (lines 70-72), same issue as `copybutton.css`.
- **Gaps:** No `durationMs`/animation options at all — consistent with it being a functional, motion-free component; not a gap given its own design.

### press (`src/styles/press-loader.js`)
- **Start/End:** Exemplary one-shot lifecycle: `press()` dips and holds (line 68-70, no `fill` needed beyond the hold since `release()` always follows), `release()` settles back on a named spring easing constant (lines 73-83) with `onfinish` canceling the animation reference cleanly (lines 81-83). Reduced motion is checked once (lines 49-50) and both `press()`/`release()` bail immediately when set (lines 64, and implicitly since `pressed` never becomes true so `release()`'s `if (!pressed) return` at line 74 short-circuits) — correct, and the doc comment explicitly states the fallback is the control's own `:active`/focus styles (lines 21-22), which is the right accessible answer. `destroy()` (lines 111-118) cancels the animation, blanks the inline `transform`, and removes listeners if bound — thorough. Also correctly refuses to animate a `disabled` control (`disabled()` helper, lines 56-58) — the only style in the group with an explicit disabled-state guard.
- **Grouping:** Borderline, same question as `magnetic`. Its own doc comment calls it "the canonical touch feedback" for *any* control (line 5), and it's demoed on a plain `<button>` (components-2.js), but nothing about it is button-specific — it is architecturally a sibling of `shake`/`pop`/`wiggle`/`flash` in the `feedback` group (generic micro-interaction effects applicable to any element), more than it's a sibling of `bookmark`/`voting` (which are stateful toggle buttons). Current placement is defensible since the demo treats it as a button press, but it's the group's second (after `magnetic`) generically-applicable style filed under a function-specific group.
- **Consistency:** ES5 IIFE, the best-documented file in the group — explains timing-tier rationale ("the house tiers", lines 18-19), the disabled-state rule, and the reduced-motion fallback, all in one header. `scale`/`pressMs`/`settleMs`/`bind`/`autoStart` are a clean, self-contained option set; no `color` needed since it only ever moves the element it's given.
- **Improvements:**
  1. None found — this file is a model for the rest of the group on documentation and defensive coding (disabled check, interruptible re-press, correct `onfinish` handling).
- **Gaps:** None.

### iconswap (`src/styles/iconswap-loader.js`)
- **Start/End:** One-shot cross-fade with a real end state (`swap()`'s `fill: "forwards"` keyframes land both faces at their final opacity/scale, lines 78-85). **The doc comment explicitly promises reduced-motion behavior it does not implement**: "Reduced motion: the icons still swap, instantly — the state change is information, only the journey is decoration" (lines 18-19), but there is no `matchMedia`/`prefers-reduced-motion` check anywhere in the file — `swap()` always runs the full 300ms WAAPI cross-fade (lines 78-85) regardless of the user's OS-level preference. This is a genuine, documented-but-unimplemented accessibility gap and the clearest Start/End defect in the group. `destroy()` (lines 100-110) cancels both animations and correctly reassembles the original content by moving the surviving face's children back into `el` — thorough once it runs, but the motion itself can't be suppressed before `destroy()`.
- **Grouping:** Correct fit as demoed (a play/pause icon inside a button), though like `press`/`magnetic` it is architecturally generic (any "icon stage," not specifically a button, per its own doc comment line 21-23).
- **Consistency:** ES5 IIFE, doc comment is thorough on the *why* of the design (both faces stay mounted to avoid reflow, lines 10-14) but, as noted, inaccurate about reduced motion. `durationMs`/`blurPx` match the group's naming conventions reasonably (`durationMs` especially, matching `button`/`like`/`fab`).
- **Improvements:**
  1. Add the missing `reducedMotion` check (the same one-line pattern every other style in the group uses) and have `swap()` either skip the `animate()` calls and jump straight to the final opacity/transform/filter values, or use `duration: 1` — the doc comment already describes the intended behavior, the code just needs to implement it.
  2. `isRunning()` (line 111) checks only `animA`'s `playState`, ignoring `animB` — since both are always started together this happens to track correctly in practice, but it's reading the wrong animation if `animA`'s finish fires fractionally before `animB`'s snapshot is taken; prefer checking either animation's `playState === "running"`.
- **Gaps:** The missing reduced-motion implementation is the standout gap relative to every one of its twelve siblings, all of which implement what their doc comments claim.

---

## forms — Inputs & Fields

### input (`src/styles/input-loader.js`)
- **Start/End:** Each one-shot (`focus`/`blur`/`success`/`error`) has a clear end state via `drawTo()`'s `fill: forwards` and class toggles. Reduced motion collapses correctly (lines 155-159: dash offset snaps instantly, no animation). The demo loop (`demoStep`, lines 251-256) cycles focus → type → success → blur indefinitely, which is correct for a self-running preview, but `destroy()` (lines 273-282) removes the injected label/value/status/svg nodes and cancels `anim`, yet never removes the `is-active`/`tl-focused`/`tl-success`/`tl-error`/`tl-success` classes it adds to `el` (lines 178-179, 187, 197-198, 216-217) — a consumer that calls `destroy()` on a mid-animation field is left with stale state classes on their own element.
- **Grouping:** Correct in forms — it's a text field.
- **Consistency:** ES5 IIFE, doc comment explains why (lines 1-19). Uses `color`/`durationMs`/`restMs`/`autoStart`/`delayMs` the same vocabulary as `search` (its closest sibling), which is good. No ad-hoc hex in `src/css/input.css` — all tokens (`var(--tl-muted)`, `var(--tl-field-bg)`, etc). Accessibility: this style only animates a wrapper around a *real* input the consumer owns, so there's no first-party focus ring in `input.css` — correct by design since the native input supplies it, but nothing in the doc comment states that assumption, which the "micro" classification elsewhere makes explicit; it should be called out in the header comment the way `search-loader.js` doesn't either (shared gap, see below).
- **Improvements:**
  1. Have `destroy()` strip `is-active`/`tl-focused`/`tl-success`/`tl-error` from `el` so re-using the element after teardown starts clean.
  2. The doc comment (lines 1-19) never states that the real `<input>` element — and its native focus ring — is the consumer's responsibility; one sentence would save the next reader from assuming this component is a full field.
- **Gaps:** No `onComplete`/`onChange` callback — `success()`/`error()` are fire-and-forget with no way for a consumer to know when the line/check animation actually finishes (siblings like `subscribe` and `cascade` expose `onSubscribe`/`onSelect`; `input` exposes nothing).

### search (`src/styles/search-loader.js`)
- **Start/End:** `open()`/`close()` end cleanly (dash animation `fill: forwards`, line 157). Reduced motion collapses width/dash instantly (lines 139-144). `destroy()` (lines 236-244) cancels the anim and removes the injected nodes but, like `input`, never removes `is-active`/`tl-placeholder-in` from `el` (lines 169, 199, 205, 208) and leaves `el.style.transition`/`el.style.width` set.
- **Grouping:** Correct — search is a form field pattern.
- **Consistency:** Same `color`/`durationMs`/`restMs`/`autoStart` vocabulary as `input`, good sibling consistency. No ad-hoc hex in `search.css`. No own focus-visible styling, same as `input`, same reasoning (wraps a real field).
- **Improvements:**
  1. `destroy()` should clear `el.style.transition`/`el.style.width` and the state classes it added, matching the cleanliness of `otp-loader.js`'s `destroy()`.
  2. `toggle()` (line 213) is exposed but never demoed or documented in the header comment's "one-shot" list (lines 11-14) — worth a line so consumers know it exists.
- **Gaps:** No `onOpen`/`onClose` callback, unlike most of the rest of the group's functional components which accept at least one `onX` hook.

### combobox (`src/styles/combobox-loader.js`)
- **Start/End:** N/A (interactive component, not an animation) — `isRunning()` honestly returns `false` (line 256), which is correct. `destroy()` (lines 257-263) removes all listeners and clears the DOM — clean.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment explains the "why" versus `DropdownLoader` (lines 2-5). Keyboard and ARIA are a genuine strength: `aria-activedescendant` (line 153), `role="combobox"`/`listbox`/`option` wired correctly, Home/End support (lines 204-209) that most siblings lack. `combobox.css` uses `--tl-shadow-pop` for the popup (line 59) — correct elevation token for an overlay-like surface.
- **Improvements:**
  1. `onBlur` closes the list on a 0ms `setTimeout` (lines 216-218) checking `doc.activeElement !== input` — this will also fire-close when the user tabs to the chevron button, since the chevron isn't inside the input; worth confirming against a `focusin`/`focusout` with `relatedTarget` check instead of the timeout+contains race.
  2. `setValue()` (lines 245-252) resets `input.value` to `""` and only fills it back in if found in `all` — an unmatched `next` silently leaves the input blank with no error signal.
- **Gaps:** None relative to siblings — it is in fact the group's accessibility reference implementation (`aria-activedescendant`, roving highlight, Home/End).

### otp (`src/styles/otp-loader.js`)
- **Start/End:** Clear states throughout — `verify()` → checking ring → success ticks or error shake, each with `fill: forwards` and explicit opacity assignment. Reduced motion is checked once (lines 57-58) and gates every `animate()` call. `destroy()` (lines 345-351) is the cleanest in the group: cancels every tracked animation via `clearMarks(true)`, removes all children, strips classes, restores the pre-existing `color`.
- **Grouping:** Correct.
- **Consistency:** Excellent doc comment explaining behavior and edge cases (lines 1-19). `otp.css` line 99 is a problem: `.totp-box.is-error { box-shadow: 0 0 0 1px rgba(147, 146, 144, 0.55), 0 0 16px -2px rgba(147, 146, 144, 0.5); }` — this is an ad-hoc rgba duplicate of `--tl-warn: #939290` from `base.css` (not referencing the variable), and the surrounding comment literally calls it "a red glow that shakes" (otp.css line 96) and the demo config's own note says "they glow red and shake" (`animations/components.js` line 728) — this is a textbook violation of the project's binding unslop rule "no coloured glows" and of the token rule (ad-hoc color instead of `var(--tl-warn)`).
- **Improvements:**
  1. Replace `otp.css` line 99's literal rgba with `var(--tl-warn)` (or drop the glow outright per the no-glow rule and keep only the border-color + shake, which is already the prevailing feedback).
  2. `verify()`'s incomplete-code branch (lines 220-231) never calls `shakeOne`/rings — it's silent other than text + red border, which is inconsistent with the full wrong-code path; a user who submits early gets a different (quieter) error treatment with no stated rationale.
- **Gaps:** None structural — otherwise the most complete style in the group (paste support, arrow nav, auto-advance, backspace-merge, softened error on edit).

### taginput (`src/styles/taginput-loader.js`)
- **Start/End:** No animation — `isRunning()` returns `false` (line 107), honest. `destroy()` (lines 108-113) clears the DOM and role/aria attrs.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). No CSS token issues (`src/css/taginput.css` grep showed only token-based focus rules). Keyboard: Enter/comma adds, Backspace-on-empty removes last (lines 84-91) — matches the pattern users expect, and each chip's remove button is independently focusable/keyboard-operable (native `<button>`).
- **Improvements:**
  1. `add()` (lines 66-74) silently rejects at `max` or on duplicate with no user-facing feedback (no error text, no shake) — `subscribe`/`textarea` in the same group show an explicit `error`/`invalid()` message pattern that `taginput` could reuse for "already added" / "limit reached".
  2. There is no way to edit an existing tag's text short of removing and re-adding it — acceptable for v1, but worth a line in `docs/ROADMAP.md` rather than leaving it unstated.
- **Gaps:** No `onChange`-adjacent `onAdd`/`onRemove` split; only a single `onChange(tags.slice())` fired on every mutation (line 41) — fine for v1, but differs from `attachment`'s dedicated `onRemove` naming for the same "something left the list" event, another instance of the group's inconsistent callback vocabulary (see cross-cutting note under `mention`).

### maskinput (`src/styles/maskinput-loader.js`)
- **Start/End:** N/A, no animation; `isRunning()` returns `false` honestly (line 75).
- **Grouping:** Correct.
- **Consistency:** Smallest file in the group (91 lines) but has a full doc comment (lines 1-8) explaining the caret-placement rationale. `maskinput.css` is token-clean. Keyboard: works through the native `<input>`'s own caret/selection handling, nothing bespoke needed.
- **Improvements:**
  1. `format()` (lines 44-53) silently truncates digits beyond the pattern's slot count with no `onOverflow`/visual signal — a user who pastes a 15-digit string just sees it cut, with no feedback that anything was dropped.
  2. `destroy()` (lines 76-81) doesn't restore the original `placeholder` it may have overwritten (line 39 sets a derived placeholder only if empty, but a caller-supplied placeholder is left in whatever state `format()` last put the value in) — minor but worth a one-line fix to snapshot/restore like `creditcard`/`kbd` do for `color`.
- **Gaps:** No validation state at all (no `invalid()`/error path) — every other field-like style in the group (`otp`, `subscribe`, `textarea`) has some error affordance; `maskinput` has none, which is a real gap since masked fields (phone, card) are exactly where format validation matters most.

### stepperinput (`src/styles/stepperinput-loader.js`)
- **Start/End:** N/A, no animation; honest `isRunning()` (line 107).
- **Grouping:** Correct.
- **Consistency:** Doc comment present (lines 1-8), explains the "why" (aria-live announcement). Keyboard: Arrow Up/Down and Enter on the field (lines 94-98), +/− are native buttons. `stepperinput.css` is token-clean with `:focus-visible` on buttons and `:focus-within` on the container.
- **Improvements:**
  1. `set()` (lines 75-82) takes an `announce` boolean but only ever *sets* `aria-live="polite"` on the field (line 81) — it never removes it, and more importantly the live region announcement depends on the *text content* changing, but `field.value` is set via `paint()` (line 79) before the aria-live attribute is even applied for the first time, so the very first announced change may not fire in some screen readers; verify in a real AT rather than trust the attribute order.
  2. Clicking +/− calls `set(value ± step, false)` (lines 84-85) — i.e. it explicitly suppresses the live announcement on button clicks and only announces on blur/arrow-key. That means a mouse/touch user never gets the spoken confirmation a keyboard user gets for the same action; this double standard should be intentional and documented, or fixed.
- **Gaps:** None major; this is a solid, minimal primitive.

### subscribe (`src/styles/subscribe-loader.js`)
- **Start/End:** The success tick draws once with `fill: forwards` (lines 88-89) and the form is physically replaced (`form.remove()`, line 64), which is a genuinely clear "end state" — the note in `animations/components.js` ("a form that clears itself silently reads as a failure") is honored. Reduced motion skips the stroke animation but the DOM swap still happens (line 83 guards only the `animate()` call). `destroy()` (lines 123-128) cancels the anim and clears the DOM.
- **Grouping:** Correct.
- **Consistency:** Doc comment explains the UX rationale (lines 1-7), unusually good for this file's size. `subscribe.css` is token-clean. Keyboard/ARIA: `role="alert"` on the error (line 48), `role="status"` on success (line 81) — correct live-region split (assertive for errors, polite-equivalent status for success).
- **Improvements:**
  1. The success state is irreversible in the UI — there's no way to go back to editing after a successful submit without destroying/recreating the whole component, unlike `editable`'s `cancel()`/re-`begin()` pair. For a newsletter form this is probably fine, but it's worth a one-line note since `subscribe()`'s `submit(address)` helper (line 117) implies programmatic re-triggering that currently has nowhere to go once `result` is set.
  2. `validEmail()` (lines 59-61) is a simple regex that will reject some technically valid addresses (e.g. `+` tags are fine, but anything with no TLD like `user@localhost` is rejected) — acceptable for a demo, but the doc comment should say "basic" validation rather than imply it's authoritative.
- **Gaps:** None relative to siblings.

### dropzone (`src/styles/dropzone-loader.js`)
- **Start/End:** N/A, no animation; `isRunning()` honest (line 80). `destroy()` (lines 81-87) clears DOM, role, tabindex, aria-label.
- **Grouping:** Correct.
- **Consistency:** Doc comment (lines 1-8) explicitly calls out the "a div is not a button until you make it one" rationale — good. Keyboard: `role="button"`, `tabindex="0"`, Enter/Space trigger the picker (lines 28-30, 70-72) — correct pattern. `dropzone.css` has a `:focus-visible` rule (confirmed via grep) and no ad-hoc hex.
- **Improvements:**
  1. The `dragenter`/`dragleave` depth-counter (lines 44, 54-61) guards against flicker from child-element bubbling, which is correct, but there's no visual distinction between "dragging a valid file type" vs "dragging anything" — `accept` (line 39) is passed to the native `<input>` but never checked against `dataTransfer.items` during `dragover`, so a user dragging a rejected file type still sees the "is-over" accepting state.
  2. `emit()` (lines 46-50) does nothing when `files.length` is falsy — there's no empty-drop feedback (e.g. dropping a folder, which yields an empty FileList in some browsers).
- **Gaps:** No progress/uploading state of its own — it hands files off via `onFiles` and stops; pairing with `attachment` (which does have progress) is the implied workflow but nothing in the two files' APIs link them (no shared `id`/`token` convention), so a consumer has to wire that by hand. Worth a short "pairs with AttachmentLoader" line in the doc comment.

### attachment (`src/styles/attachment-loader.js`)
- **Start/End:** `progress()` setter (line 89) is a pure state setter with no animation of its own beyond the CSS `transform: scaleX` transition (driven by `fill.style.transform`, line 81) — reduced-motion users still get the transform set instantly since there's no WAAPI call to gate; this is correct by construction (CSS transitions should already respect `prefers-reduced-motion` at the stylesheet level — verify `attachment.css` does this, since this file doesn't check `matchMedia` itself).
- **Grouping:** Correct.
- **Consistency:** Doc comment explains the "why" (lines 1-5). `attachment.css` token-clean, has `:focus-visible` on the remove button. The remove button has a 130ms `setTimeout` before unmounting (lines 63-69) to let an `is-leaving` CSS transition play — reasonable, but there's no `prefers-reduced-motion` check gating that delay, so a reduced-motion user still waits 130ms for a transition that (presumably) doesn't play.
- **Improvements:**
  1. Check `prefers-reduced-motion` once at creation and skip the 130ms removal delay when set, the way every other style in the group does.
  2. `progress()` (line 89) silently clamps out-of-range values (`Math.max(0, Math.min(100, value))`, line 81) for the *visual* fill but leaves `value` itself (the field returned by `progress()` with no args) un-clamped — a caller who passes `150` gets `value === 150` back from a later `progress()` call even though the bar visually stopped at 100%.
- **Gaps:** No error/retry state — a failed upload has no visual vocabulary here (no `is-error` class, no retry affordance), unlike `otp`/`subscribe`/`textarea` which all have an explicit error path. Given `dropzone`+`attachment` are clearly meant to pair as an upload flow, a failed-upload state feels like a real missing primitive, not a nice-to-have.

### creditcard (`src/styles/creditcard-loader.js`)
- **Start/End:** `flip()`/`set()` end cleanly via WAAPI with no `fill` option set explicitly (lines 73-76) — relying on the final keyframe's `rotateY` value plus the `is-flipped` class toggle (line 70) for the resting state, which does work but is more fragile than `fill: "forwards"` used everywhere else in the group; if the animation is somehow cancelled mid-flight the class and the actual transform can disagree. Reduced motion is checked and skips the animation entirely (line 72), leaving only the class-driven CSS to show the flipped state — verify `creditcard.css` has a bare `.is-flipped` rule with no transition under reduced motion (not confirmed from source alone).
- **Grouping:** Correct — it's a payment-form visual aid, explicitly scoped as such in the doc comment (lines 1-4).
- **Consistency:** Good escaping discipline: `esc()` (lines 28-32) HTML-escapes all four consumer-supplied strings (`brand`, `number`, `name`, `expiry`) before interpolating into `innerHTML` (lines 50-59) — this is the only style in the audited set that takes untrusted-ish data and is careful about it, which is worth calling out as a positive pattern other styles with free-text `innerHTML` (e.g. none currently need it) should copy if they ever do. No ad-hoc hex in `creditcard.css`.
- **Improvements:**
  1. Add `fill: "forwards"` to the `inner.animate()` call (lines 73-76) for the same robustness every sibling relies on.
  2. There's no `aria-live` announcement when the card flips — `role="img"` with a static `aria-label` (lines 41-42) never updates to say "showing the back" / "showing the front", so a screen-reader user gets no signal that the visual state changed (though since this is explicitly a decorative aid over a real CVV field, this may be acceptable — worth confirming against the form's actual CVV field having its own label).
- **Gaps:** None major relative to its narrow scope.

### kbd (`src/styles/kbd-loader.js`)
- **Start/End:** `press()` is a one-shot per-cap stagger with explicit `setTimeout` cleanup (lines 113-126) removing `is-down` after `durationMs + index * 40`; `stop()` (lines 128-132) clears all pending timers and classes — clean. Reduced motion is checked (lines 72-73) but never actually used anywhere in `press()`/`stop()` — the stagger timers and class toggles run unconditionally regardless of `reducedMotion`. Since the motion here is a CSS `transform`/`box-shadow` transition (not WAAPI), reduced-motion handling is delegated to the stylesheet, similar to `attachment` — but unlike `attachment`, `kbd.css`'s transition (line 30) isn't wrapped in a `prefers-reduced-motion` media guard either (not seen in the earlier grep output for kbd.css, which only showed box-shadow/transition declarations, no `@media` block). This means the computed `reducedMotion` variable in the JS (line 72) is read but dead code — never branched on.
- **Grouping:** Correct, and the doc comment makes a deliberate, well-reasoned case for not looping (lines 11-14): "a shortcut sits still until someone presses it."
- **Consistency:** `kbd.css` line 28's `box-shadow: 0 1px 0 rgba(0, 0, 0, 0.35)` is the one documented exception in CLAUDE.md ("the keycap's hard bottom edge is structure, not elevation") — correctly not flagged as a token violation. Doc comment is excellent, explaining both the `<kbd>` semantic choice and the Unicode-legend exception to the "SVG icons always" rule (lines 19-21).
- **Improvements:**
  1. Either use the already-computed `reducedMotion` variable to skip the stagger delays (collapse to a near-instant single press) or remove the dead `matchMedia` check — right now it's checked and silently ignored, which reads as an oversight rather than a decision.
  2. `matches()` (lines 145-164) requires an *exact* modifier match, which the doc comment (line 136) says is deliberate — good — but there's no way for a consumer to opt into a looser match (e.g. ignore Shift) without re-implementing the whole function; a `strict: false` option would be a small, well-scoped addition if a real use case shows up (per YAGNI, only if one does).
- **Gaps:** The dead reduced-motion check (see Start/End) is the only real gap; otherwise complete.

### editable (`src/styles/editable-loader.js`)
- **Start/End:** No animation — `isRunning()` returns `editing` (line 104), which is a reasonable use of that hook (true while mid-edit) even without motion. `destroy()` (lines 105-109) removes classes and the two child nodes.
- **Grouping:** Correct.
- **Consistency:** Doc comment explains rationale including the explicit OPTIMISATIONS-study attribution (lines 1-9), consistent with `mention`/`cascade` in the same batch. Keyboard: Enter/Space opens (lines 87-89), Enter commits (single-line only, line 91), Escape cancels (line 92), blur commits (line 94) — solid, idiomatic in-place-edit pattern. `editable.css` has `:focus-visible` on both the text and input states.
- **Improvements:**
  1. Multiline mode (`multiline: true`) never commits on Enter by design (line 91's condition excludes it) but there's no visible affordance (like a "save" button or a hint) telling the user how to commit a multiline edit — they're left to discover that blur or Escape cancels but nothing confirms "Ctrl+Enter to save" or similar.
  2. `commit()` (lines 66-77) silently trims and truncates to `maxLength` with no feedback, same category of silent-truncation issue flagged in `maskinput` and `textarea`'s sibling behavior is better (textarea has a live counter) — `editable` has none at all despite accepting `maxLength`.
- **Gaps:** No character counter despite having a `maxLength` option, unlike `textarea`/`richtext` in the same group which both surface a live count — a direct sibling inconsistency.

### mention (`src/styles/mention-loader.js`)
- **Start/End:** No animation; functional only. `destroy()` (lines 130-135) closes the list and removes nodes.
- **Grouping:** Correct.
- **Consistency:** Doc comment present (lines 1-10), explicitly calls itself "a real ARIA combobox pattern" (line 6) — but this claim doesn't hold up: `paint()` (lines 63-84) sets `role="option"`/`is-active` class on the highlighted `<li>` (line 69) but **never sets `aria-activedescendant` on the input**, unlike `combobox-loader.js` which does this correctly (combobox line 153). This is a real accessibility regression relative to its closest sibling in the same group, despite both solving the same "filter-as-you-type popup" problem and the doc comment's explicit ARIA claim.
- **Improvements:**
  1. Set `input.setAttribute("aria-activedescendant", "tlmn-opt-" + active)` in `paint()`, mirroring `combobox`'s pattern exactly — this is a near-mechanical fix since the ids are already assigned (line 67).
  2. `input` never gets `aria-controls` pointing at `list` (compare `combobox` line 84), so AT support for the relationship is incomplete even once `aria-activedescendant` is added.
- **Gaps:** Besides the ARIA wiring above, no `Home`/`End` key support (present in `combobox`), and the callback is named `onToken` (line 19) where `combobox` uses `onChange` and `cascade`/`datepicker` use `onSelect` — three different names for "a choice was made" scattered across four closely related pickers in the same group (`combobox`, `mention`, `cascade`, `datepicker`) is the clearest instance of the group's inconsistent callback vocabulary; standardizing on one name (`onSelect` reads best for all four) would make them easier to use interchangeably.

### cascade (`src/styles/cascade-loader.js`)
- **Start/End:** No animation beyond a CSS `animationDelay` stagger on new column items (line 60, implemented in CSS not JS) — `isRunning()` honestly returns `false` (line 107).
- **Grouping:** Correct.
- **Consistency:** Doc comment present (lines 1-9), consistent batch style with `mention`/`editable`. `cascade.css` uses `var(--tl-accent)` for its one focus-visible rule, token-clean.
- **Improvements:**
  1. No arrow-key navigation *within* a column — each `<button role="option">` (lines 55-59) is just a native tab stop, so keyboard users must Tab through every item in a column one at a time rather than Arrow-Up/Down the way `datepicker`'s day grid or `combobox`'s listbox do. For a column that can hold many options this is a real keyboard-accessibility gap relative to its siblings.
  2. `render()`'s `while (depth <= 6)` loop (line 90) hard-caps the cascade at 7 levels with no documented reason or override — a silent cap is fine as a sane default, but it should either be configurable or at least mentioned in the doc comment so a consumer with an 8-level taxonomy knows why level 8 never renders.
- **Gaps:** Same `onSelect` vs `onChange`/`onToken` naming inconsistency noted under `mention`. Also, unlike `datepicker` (which supports a `trigger` popover mode), `cascade` is always rendered inline — reasonable for its current use case, but worth noting since the two pickers are otherwise structurally similar.

### datepicker (`src/styles/datepicker-loader.js`)
- **Start/End:** Month-change slides use a CSS class toggle with a 170ms `setTimeout` cleanup (lines 175-180) rather than WAAPI, and the slide is skipped entirely when `reduced` is true (checked at line 175's `!reduced` guard) — correct. Selection itself is a durable state change by design, per the doc comment (line 6: "selection is a durable state change, not motion") — good, deliberate choice.
- **Grouping:** Correct.
- **Consistency:** Thorough doc comment (lines 1-11) including the deliberate rationale for UTC-anchored dates (lines 17-18) to avoid timezone day-shift bugs — a genuinely good defensive design note. However, the comment's accessibility claim does not match the code: line 4 says "a roving tabindex: arrows move focus across the weeks" — but `paint()` (lines 132-181) creates every day `<button>` (line 149) with **no `tabIndex` management at all**; native buttons default to `tabIndex="0"`, so all ~42 visible day cells are individual tab stops, not a single roving tab stop as the doc comment claims. Arrow-key *focus movement* works (lines 220-241), but Tab/Shift+Tab behavior does not match "roving tabindex" — a real discrepancy between the stated design and the implementation.
- **Improvements:**
  1. Implement the roving-tabindex pattern the comment already promises: set `tabIndex = -1` on all day buttons except the selected/today/focused one in `paint()`, and update it on focus moves (line 240's `cell.focus()`) and on `choose()`.
  2. In popover (`trigger`) mode, the panel (`.tldp-panel`, styled in `datepicker.css` line 8 with `background: var(--tl-raised)`) has no elevation shadow at all, unlike `combobox`/`mention`'s popups which both use `var(--tl-shadow-pop)` — when anchored under a trigger input it needs one to read as "floating," not just colored differently from the page.
- **Gaps:** The roving-tabindex gap above is the main one; secondarily, no keyboard way to jump to "today" (a `Home`-to-today or similar shortcut) the way some calendar widgets offer, though this is a nice-to-have rather than a regression.

### textarea (`src/styles/textarea-loader.js`)
- **Start/End:** `invalid()`'s shake is a one-shot WAAPI call explicitly skipped under `reduced` (line 109's guard) — correct. No `fill: forwards` needed since the shake returns to the original transform by its own last keyframe (line 117), which is fine for a shake specifically (it's additive, not a persisted end state).
- **Grouping:** Correct.
- **Consistency:** Doc comment (lines 1-11) explicitly cross-references reusing the "character-counter vocabulary" and "shake-loader's transform" rather than inventing new ones — a model example of the project's own "search the catalog before building new" rule being followed in the implementation notes, not just in CLAUDE.md. Idempotent-create guard (`el.dataset.tltaBuilt`, lines 41-42) is a good defensive pattern but `destroy()` (lines 144-147) never does `delete el.dataset.tltaBuilt` — leaving a stale marker on the element after teardown, where `richtext-loader.js` (its closest sibling, same batch) does clean this up (`delete el.dataset.tlrtBuilt`, richtext line 194). This is a direct same-group inconsistency between two very similar files.
- **Improvements:**
  1. Add `delete el.dataset.tltaBuilt` to `destroy()`, matching `richtext`.
  2. `resize()` (lines 80-94) re-reads `getComputedStyle` on every keystroke — fine at this scale, but if `maxRows` is large and typing is fast this could be throttled; not urgent, flagged only because `richtext` doesn't have this cost (contenteditable autosizes natively via `scrollHeight`/`max-height`).
- **Gaps:** None beyond the dataset-cleanup inconsistency above.

### richtext (`src/styles/richtext-loader.js`)
- **Start/End:** No animation at all in this file — no `matchMedia`/`prefers-reduced-motion` check exists anywhere in `richtext-loader.js` (confirmed absent via search of the full file). Since there's no WAAPI/rAF motion here, this is defensible (nothing to reduce), but every other style in the group that has *any* transition-driving CSS (even `attachment`'s pure-CSS fill transition) is held to "checked once at creation" as the stated project convention; `richtext` not even having the check (rather than checking and finding nothing to gate) is a minor inconsistency in the group's engineering convention, not a functional bug.
- **Grouping:** Correct.
- **Consistency:** Doc comment is unusually candid about a real tradeoff: "Built on document.execCommand — deprecated in the specs but the only zero-dependency way to edit rich text across browsers, and honest about it here" (lines 5-6) — exactly the kind of comment-explains-why the project's coding rules ask for. Toolbar buttons use real Lucide stroke-path SVGs (lines 58-64), correct per the SVG-iconography rule. `richtext.css` token-clean. Idempotent-create guard present (line 39-40) and correctly cleaned up in `destroy()` (line 194) — the positive counter-example to `textarea`'s gap above.
- **Improvements:**
  1. `createLink` (lines 87-90) uses `global.prompt("Link URL")` — a native browser prompt is a jarring, unstyled interruption inside an otherwise polished component; even a minimal inline input would match the design system better, though this may be acceptable as a v1 placeholder if scoped in `docs/ROADMAP.md`.
  2. No URL validation/sanitization on the `createLink` value before passing it to `execCommand("createLink", false, url)` (line 90) — a `javascript:` URL typed into the prompt would be inserted as a real `href`. Given CLAUDE.md's global security rules about sanitizing user-supplied content, this is worth a scheme allowlist (`http:`/`https:`/`mailto:` only) before calling `execCommand`.
- **Gaps:** No reduced-motion check (see Start/End) — add one defensively even if currently a no-op, for consistency with every sibling's "checked once at creation" convention.

### timepicker (`src/styles/timepicker-loader.js`)
- **Start/End:** No animation; `reduced` is read (lines 28-29) and `tltp-no-anim` class applied (line 47) but — same as `kbd` — nothing in the JS branches on `reduced` beyond that class; all motion here is presumably CSS-driven (not verified beyond the class hook) rather than WAAPI, so this is likely fine, but unlike `otp`/`creditcard`/`input` there's no JS-side animation to gate in the first place, making the `reduced` variable read but structurally unused in this file too (same category as the `kbd` finding).
- **Grouping:** Correct.
- **Consistency:** Doc comment (lines 1-10) explicitly explains the row-major DOM-order rationale for tab order (lines 51-54), citing "the polish audit's tab-order rule" — a good example of a style built with the project's own gates in mind. Real ARIA spinbuttons (`role="spinbutton"`, `aria-valuemin/max/now/text`, lines 86-89, 143-146) — correctly implemented, better than a plain `<input type="number">` would be. Idempotent-create guard present (line 48-49) but, like `textarea`, `destroy()` (lines 216-219) never does `delete el.dataset.tltpBuilt` — same stale-marker inconsistency.
- **Improvements:**
  1. Add `delete el.dataset.tltpBuilt` to `destroy()`.
  2. The minute stepper's carry-the-hour behavior (`bump()`, lines 108-121) is genuinely well thought out, but there's no equivalent carry when the *hour* stepper itself wraps past 23/0 and minutes are non-zero — it just clamps the hour value alone (`commit(v === 24 ? 0 : v === -1 ? 23 : v)`, line 119), which is correct for hour-only wrapping, so this is actually fine; flagged and ruled out during review, no action needed.
- **Gaps:** The dataset-cleanup gap above; otherwise one of the more complete, well-considered styles in the group.

---

### Cross-cutting observations (not specific to one style)

- **Callback naming is inconsistent across the group.** For functionally equivalent "a value/selection changed" events, the group uses at least seven different names: `onChange` (`taginput`, `maskinput`, `stepperinput`, `timepicker`), `onSelect` (`cascade`, `datepicker`), `onToken` (`mention`), `onSave` (`editable`), `onSubscribe` (`subscribe`), `onFiles` (`dropzone`), `onRemove`/`onInput` (`attachment`/`textarea`/`richtext`). A consumer building a form out of several of these primitives has to remember a different callback name for each. Standardizing the "this field's value changed" case on `onChange` where the semantics genuinely match (`cascade`, `datepicker`, `mention` could all reasonably expose `onChange` as an alias alongside their more specific names) would reduce friction without removing the more descriptive names.
- **Dataset-marker cleanup is inconsistent.** `richtext-loader.js` deletes its idempotent-create marker (`el.dataset.tlrtBuilt`) in `destroy()`; `textarea-loader.js`, `timepicker-loader.js`, and `datepicker-loader.js` all use the same idempotent-create pattern but never delete their markers (`tltaBuilt`, `tltpBuilt`, `tldpBuilt`) on teardown. Harmless in practice (the marker only gates a redundant `innerHTML = ""`), but it's an easy one-line fix for consistency across all four files that share the pattern.
- **A `reducedMotion`/`reduced` variable is read but never branched on** in `kbd-loader.js` (line 72) and effectively in `timepicker-loader.js` (lines 28-29, only gates a class) — worth confirming whether the CSS actually needs the class for anything, or removing the dead JS read if it doesn't.

---

## controls — Selection & Controls

### checkbox (`src/styles/checkbox-loader.js`)
- **Start/End:** Clean. `check()`/`uncheck()` are one-shot with a defined end state (border + check opacity settled via `fill: "forwards"` and an `onfinish` snap, lines 111–116). Loop demo (`start`/`stop`, lines 146–155) alternates tick/rest/untick/rest with no visible jump. `prefers-reduced-motion` is read once at creation (lines 85–87) and collapses to instant border/check state via `.tcb-no-anim` (checkbox.css lines 47–50). `destroy()` (lines 157–167) cancels all tracked WAAPI animations, removes the injected button, and restores the inherited color/position — no leaks.
- **Grouping:** Correct in "controls" — it picks a value (on/off), not a visual effect.
- **Consistency:** ES5 IIFE/window-global, matches siblings. CSS uses only tokens (`currentColor`, `var(--tl-ease-*)` not used here but none needed) except one ad-hoc value: `border: 2px solid rgba(128, 128, 128, 0.55)` (checkbox.css:14) — a literal gray rather than a `--tl-*` token, shared verbatim with radio/slider/switch (see those entries). Doc comment at top explains *why* (tick vs. untick asymmetry), not just signature. `role="checkbox"`, truthful `aria-checked`, native button gives Space/Enter for free — no issues. Options (`color`, `durationMs`, `restMs`, `autoStart`) match the radio/slider/switch/stepper family exactly.
- **Improvements:** 1) Extract the repeated `rgba(128, 128, 128, 0.55)` border/stroke gray (duplicated in checkbox.css:14, radio.css:42, slider.css:25, switch.css:16-17) into a shared `--tl-control-line` token in base.css so a re-theme can reach it — right now it is baked into four files identically. 2) `check`/`uncheck`/`toggle` return `undefined`; returning the new boolean state would save callers a follow-up `isChecked()` call in the common "toggle and read" pattern.
- **Gaps:** None relative to its siblings — it is the most complete of the group (full demo loop, full option set, full destroy).

### radio (`src/styles/radio-loader.js`)
- **Start/End:** Clean. `select()` draws each ring only once (`drawn[i]` guard, line 137) and the dot scale/opacity settle via CSS transitions with `fill: forwards` on the WAAPI ring animation — a defined end state. Demo loop cycles cleanly. Reduced motion read once (lines 115–117), collapses via `.trd-no-anim` (radio.css:74-77). `destroy()` (204–214) cancels tracked anims, removes the group, restores color/position.
- **Grouping:** Correct in "controls".
- **Consistency:** Same ad-hoc gray as checkbox: `stroke: rgba(128, 128, 128, 0.55)` (radio.css:42) — not a token, duplicated across the family. Doc comment is thorough and explains the "a lone radio is meaningless" design choice. Keyboard: arrow keys move *and* select (radio convention), Space/Enter select via native button — correct per ARIA APG. Roving tabindex (`retab`, lines 151–155) correctly implemented. Options (`color`, `durationMs`, `restMs`, `autoStart`) consistent with checkbox/slider/switch.
- **Improvements:** 1) `RadioLoader.create` throws if `items` is missing/empty (line 52) but the thrown `Error` carries no indication of *which* container failed when multiple radios are built in a loop — include the element's id/selector in the message. 2) `select()` silently no-ops on out-of-range `i` (line 160) with no error and no way for a caller to detect a bad index was ignored — consider a return value (`true`/`false`) like `set()` elsewhere could.
- **Gaps:** None relative to siblings.

### slider (`src/styles/slider-loader.js`)
- **Start/End:** Clean. `set()` crawls the SVG fill via WAAPI with `fill: forwards` and an `onfinish` snap (lines 161–165) while the thumb rides a matching CSS transition (`durationMs`, line 109) — both land together, defined end state. Demo loop sweeps to one bound and back with no pop (the `sweepingToward` state machine, lines 211–215, prevents a stutter on the first tick). Reduced motion read once (115–117), collapses via `.tsl-no-anim` on the thumb only (slider.css:50-52) — note the fill's dashoffset is also set instantly under `reducedMotion` inside `drawFill` (line 155-158), so the collapse is actually handled in both places, consistently. `destroy()` (228–240) cancels anims, removes the global `pointermove`/`pointerup` listeners it added, removes the row, restores state.
- **Grouping:** Correct in "controls".
- **Consistency:** Same ad-hoc gray, this time as a stroke: `stroke: rgba(128, 128, 128, 0.35)` (slider.css:25) — again not a token. Doc comment is thorough. Keyboard: arrows nudge by `step`, Home/End jump to bounds — correct slider semantics. `role="slider"` with `aria-valuemin/max/now` kept truthful on every `set()` (line 176). Pointer drag correctly uses `pointerdown`/global `pointermove`/`pointerup` rather than per-element listeners that could get stuck.
- **Improvements:** 1) `row.setAttribute("aria-valuemin", ...)`/`aria-valuemax` are set once at creation but there is no public API to change `min`/`max` after construction — a consumer who wants to reconfigure bounds must destroy and recreate; acceptable but worth a line in the doc comment saying so explicitly (it currently just omits it). 2) The track width `W` is measured once at creation (line 79: `el.clientWidth`) with no resize handling at all — unlike `stepper`'s `onResize` (stepper-loader.js:346) and `segment`'s `onResize` (segment-loader.js:180), a slider in a responsive layout that changes width after creation will have a stale rail width and a thumb that drifts from the true track. This is the one real functional gap in the group. 3) Same shared-token opportunity as checkbox/radio/switch for the gray stroke.
- **Gaps:** No resize handling (see above) — `stepper` and `segment`, its nearest siblings for "measures real pixel geometry," both re-measure on `window resize`; slider does not.

### switch (`src/styles/switch-loader.js`)
- **Start/End:** Mostly clean, but there is a real bug: the doc comment documents `on` (default `false`) as the *initial state* option (line 36), but `create()` never applies it — there is no `if (options.on) on();` equivalent to checkbox's `if (options.checked) check();` (checkbox-loader.js:171) or stepper's initial-step application. A caller doing `SwitchLoader.create(el, { on: true, autoStart: false })` gets a switch rendered **off**, contradicting the documented option. One-shot `on()`/`off()` otherwise have clean defined end states (WAAPI check draw with `fill: forwards`, CSS transitions for thumb/track). Demo loop toggles cleanly. Reduced motion read once, collapses via `.tsw-no-anim` (switch.css:59-65). `destroy()` is complete and symmetric with checkbox/radio/slider.
- **Grouping:** Correct in "controls".
- **Consistency:** Same ad-hoc gray pattern, here on two declarations: `background: rgba(128, 128, 128, 0.35)` and `box-shadow: inset 0 0 0 1px rgba(128, 128, 128, 0.25)` (switch.css:16-17). Everything else matches the checkbox/radio/slider family (`color`, `durationMs`, `restMs`, `autoStart`, `role="switch"`, truthful `aria-checked`, native button for Space/Enter).
- **Improvements:** 1) **Fix the `on` initial-state bug** — add `if (options.on) on();` before `if (autoStart) start();` (around line 173), mirroring checkbox's `if (options.checked) check();`. This is the one functional defect found in the whole group. 2) Extract the shared gray token (see checkbox). 3) `onOff(v)` and `toggle()` both return `undefined`; same minor ergonomics note as checkbox.
- **Gaps:** The `on` option gap above. Otherwise none relative to siblings.

### rating (`src/styles/rating-loader.js`)
- **Start/End:** The `pop()` overshoot animation (lines 102–108) is a bare `.animate()` call with no `fill` option and nothing tracked/cancelled on `destroy()` — it is not retained in an `anims` array the way every other control in this group tracks its WAAPI animations, so `destroy()` (186–192) cannot cancel an in-flight pop; in practice it is short (`durationMs`, default 260 ms) and non-destructive to layout, but it is the one style in the group whose `destroy()` does not symmetrically clean up what `create()`/`set()` started. Reduced motion is read once (lines 52–53) and correctly skips `pop()` (line 103), but — unlike checkbox/radio/slider/switch/stepper — there is no `*-no-anim` CSS class or host class added, so nothing suppresses the `tstar-fill` opacity transition (rating.css:37, 140ms) under reduced motion; that transition is short enough to be a non-issue but breaks the pattern every sibling otherwise follows (check-at-creation, then a CSS class gates all declared transitions).
- **Grouping:** Correct in "controls" — it picks a value on a bounded discrete/half-step scale, same category as slider.
- **Consistency:** No ad-hoc colors — `rating.css` uses only `currentColor`/`var(--tl-accent)`. Doc comment at top is adequate but thinner than siblings (no options default documented for `onChange`/`readOnly` behavior transitions). Keyboard is correct and more complete than most siblings: ArrowRight/Up increments, ArrowLeft/Down decrements, Home/End jump to bounds (lines 154–159) — matching slider's convention. `role="radiogroup"` for the interactive mode is correct per ARIA APG for a star rating; read-only mode correctly drops the `role`/button semantics and exposes only an `aria-label` with the value baked in (lines 95–99, which duplicates the same string in both branches of an `if/else` that has no behavioral difference — see Improvements). `color`, `durationMs` both match the family; it is missing `restMs`/`autoStart`/`start`/`stop` entirely, which is appropriate since rating has no demo-loop concept, not a defect.
- **Improvements:** 1) Track the `pop()` animation in an `anims` array (like every sibling does) and cancel outstanding ones in `destroy()`, for consistency and so a rapid double-`set()` can't leave two overshoots compounding. 2) The `if (!readOnly) {...} else {...}` at lines 95–99 sets the identical `aria-label` string in both branches — dead branching; collapse to one statement. 3) Add a `*-no-anim`-style class under reduced motion so the `tstar-fill` opacity transition is explicitly suppressed like every sibling does, even though the visual cost today is negligible — it is the documented pattern every other control follows and its absence here is inconsistent.
- **Gaps:** No `onComplete`-style callback distinct from `onChange` — consistent with the rest of the group (nobody else has one either), not a real gap. Lacks a demo auto-loop (`start`/`stop`) that checkbox/radio/slider/switch/stepper have; its demo config (`animations/components.js:433`) relies entirely on the playground's own interaction replay rather than a self-running loop — not wrong, but it means the preview card shows a static 3-star state until a viewer clicks it, unlike half the group.

### swatch (`src/styles/swatch-loader.js`)
- **Start/End:** The only motion is a CSS `transform: scale(1.08)` hover and a 140ms box-shadow/transform transition on selection (swatch.css:17-19) — no WAAPI, nothing to leak. Reduced motion is handled purely in CSS (`@media (prefers-reduced-motion: reduce)`, lines 29–31) rather than the JS-checked-once-at-creation pattern every other control in this group uses; functionally equivalent here since there is no JS-driven animation to gate, but it is a different mechanism than its siblings. No `destroy()` leak: listeners are added per-button via closures that are discarded when the buttons are removed in `destroy()` (lines 85–92).
- **Grouping:** Correct in "controls" — selecting a color is a bounded choice like radio/segment, not a media/background concern.
- **Consistency:** CSS is fully token-based (`var(--tl-ease-enter)`, `var(--tl-stage)`, `var(--tl-accent)`) — no ad-hoc hex, better than checkbox/radio/slider/switch in this respect. No top-of-file doc comment explaining *why* beyond one line (`"a colour picker as a row of chips..."`, lines 2–3) — thinner than every sibling's multi-paragraph rationale (e.g., checkbox's "why fade not un-draw" explanation). Keyboard is correct (arrow keys wrap, Home/End jump — matches radio/segment). `role="radiogroup"`/`aria-checked`/roving `tabindex` all truthful and consistent with radio. Option naming diverges from siblings: no `color` option (not needed — colors come from the `colors` array itself, which is the right call), but also no `durationMs` (transition duration is a fixed 140ms in CSS with no JS override) while every other control in the group that animates exposes `durationMs`.
- **Improvements:** 1) Add a real top-of-file rationale comment matching sibling depth — e.g., why a drawn ring plus `aria-checked` rather than a border change, and why no `durationMs` is exposed (if intentional, say so). 2) Expose the 140ms selection transition as a `durationMs` option for consistency with every other animated control, or explicitly document in the comment that swatch's transition is fixed and why. 3) `select()` silently no-ops on out-of-range `i` (line 69) with no diagnostics, same as radio's `select()` — same minor ergonomics gap.
- **Gaps:** No `destroy()` CSS-variable cleanup issue (it does clean `--tsw-size`, fine). Missing the `isRunning` semantics distinction some siblings have (it correctly always returns `false`, which is truthful — not a gap). Lacks `start`/`stop`/`autoStart` like rating — consistent with the "pure selection controls don't loop" sub-pattern in this group (rating, swatch, chip, segment's multi-mode, gooeymorph, knob all skip it), so not flagged as a defect on its own, just noted for the sibling comparison.

### chip (`src/styles/chip-loader.js`)
- **Start/End:** `remove()` has a clean, defined end — it adds `is-leaving` (opacity/scale CSS transition, chip.css:14-17) then removes the element from the DOM after 140ms, or immediately under reduced motion (lines 84–85) — no partial/stuck state possible. No WAAPI, nothing to track or cancel, so the lack of an `anims` array is correct here, not a gap. `destroy()` fully clears content and classes.
- **Grouping:** Debatable. A chip is as much a **feedback-category removable token** as a "control that picks a value" — it never represents a selection state (no `aria-checked`/`aria-pressed`, no `value`); it is closer in function to the `feedback` group's `toast`/`banner` (an element that appears and can be dismissed) or the `cards` group's dismiss-pattern items, than to checkbox/radio/switch, which all pick/report a value. That said, "controls" also already includes `swatch`/`segment` as "selection chrome," and a tag/filter chip is unambiguously UI people call a "control element" in most design systems, so leaving it in `controls` is defensible — flagging the tension rather than recommending a move.
- **Consistency:** CSS is fully token-based (`var(--tl-border)`, `var(--tl-raised)`, `var(--tl-text)`, `var(--tl-danger-soft)` etc.) — no ad-hoc hex. Good top-of-file rationale ("a tag is not a badge: a badge labels, a chip can be dismissed"). No keyboard-arrow behavior is relevant here (a chip isn't a group), but the remove button is a real `<button>` so Tab/Space/Enter work natively — correct. `tone` plays the role `color` plays elsewhere (checkbox/radio/slider/switch/rating) but chip's is a closed enum (`neutral|accent|ok|warn`) rather than a free `color` string; that is an intentional, reasonable divergence since tone maps to a semantic state, not an arbitrary accent, but it does mean chip is the only control in the group with no way to set an arbitrary accent color at all.
- **Improvements:** 1) `onRemove` is the only "completion callback" naming in the group that doesn't match the `onChange` used by rating/swatch/segment or `onInput` used by knob — four different names (`onChange`, `onChange`, `onChange`, `onRemove`, `onInput`) for conceptually the same "tell me when state changed" callback across controls siblings. Not fixable without a breaking rename, but worth flagging in `docs/ROADMAP.md` as a naming debt for a future major version. 2) `setTone`'s validation silently no-ops on an invalid tone (line 72) with no console warning — a typo'd tone string fails silently.
- **Gaps:** No `color` option at all (see Consistency) — every other animated control in the group exposes some accent mechanism (`color`, or an enum like `tone`); chip has `tone` only, which is sufficient for its four semantic states but means a consumer cannot recolor a chip to match an arbitrary brand accent the way they can recolor a checkbox or switch.

### segment (`src/styles/segment-loader.js`)
- **Start/End:** Clean for the single-select mode — the indicator animation uses `fill: "none"` deliberately (line 123) with the final position set synchronously via `ind.style.transform` right before the animation starts (line 118), so cancelling or finishing both leave the indicator in the correct place; this is a more careful "never-stuck" design than most siblings' `fill: forwards` pattern and works just as well. Reduced motion read once (lines 42–43), gates the WAAPI call (line 120) — multi-select mode has no travelling indicator so nothing to gate. `destroy()` is thorough: removes the resize listener it added, cancels any in-flight anim, strips every ARIA attribute and class off every button, and clears the container.
- **Grouping:** Correct in "controls".
- **Consistency:** CSS is fully token-based — `var(--tl-border)`, `var(--tl-sunken)`, `var(--tl-raised-hi)`, `var(--tl-shadow-soft)` (the correct elevation token for the sliding indicator chrome, segment.css:24), `var(--tl-accent)`. Good top-of-file rationale explaining why an indicator rather than highlighted buttons, and why multi-select drops the indicator for pressed toggles. **Bug:** line 79, `btn.setAttribute("aria-checked", multiple ? undefined : "false");` — `setAttribute` coerces its second argument to a string, so in multi-select mode this sets a literal `aria-checked="undefined"` attribute on every segment button, which is false/misleading ARIA state on an element that is also given `role="button"` and `aria-pressed` (lines 78–80) — a screen reader now sees both `aria-checked="undefined"` and a truthful `aria-pressed`, which is a real "truthful ARIA state" violation per this audit's own criterion. The attribute should simply not be set at all in multi-select mode (`if (!multiple) btn.setAttribute("aria-checked", "false");`).
- **Improvements:** 1) **Fix the `aria-checked="undefined"` bug** at line 79 — only set `aria-checked` in single-select mode. 2) `onChange`'s single-select payload passes `(selected, label)` while multi-select passes `(selected.slice(), labels[])` (lines 155–159) — two different call shapes behind one callback name depending on `multiple`; this is documented nowhere except by reading the source, and a consumer who switches a control from single to multi will silently get a different second argument shape. Document the two shapes explicitly in the top comment. 3) Extract the duplicated "clampIndex / normaliseMulti" value-coercion pattern into one small helper shared with `swatch`'s equivalent bounds-clamping, since both do the same job slightly differently.
- **Gaps:** None relative to siblings beyond the bug above — it is otherwise the most complete non-looping control (keyboard, resize handling, full destroy).

### stepper (`src/styles/stepper-loader.js`)
- **Start/End:** Clean. `setStep()` reconciles every segment to its target state regardless of prior mid-flight state (the `cancelAnims()` + fresh `animateSegment()` on every call, lines 272–287), so a rapid double-click can't leave a connector half-drawn. WAAPI calls use `fill: "forwards"` plus an `onfinish` snap (consistent with checkbox/radio/slider/switch). Demo loop wraps cleanly (`demoStep`, lines 329–332). Reduced motion read once (131–132) and correctly short-circuits every animate call to an instant snap (`animateSegment` line 215-218, `drawCheck` line 238, `pop` line 254) — the most thorough reduced-motion handling in the group. `destroy()` (356–365) stops the timer, cancels anims, removes its own `resize` listener, removes both injected DOM trees, restores color/position.
- **Grouping:** Correct in "controls" — though it is worth noting stepper is a *process/flow* control (checkout, wizard) rather than a *value* control like checkbox/radio/slider/switch; it still "picks" a step, so `controls` fits, but it is the one member of this group that is also plausibly a `nav` or `data`-adjacent (timeline) item. Leaving it in `controls` is fine; flagging the edge case since the group's own rule is "what it does, never how it looks," and what a stepper *does* is closer to wayfinding than to a value picker.
- **Consistency:** CSS is fully token-based, including correct elevation usage (focus ring via `box-shadow`, not one of the three named shadow tokens, but a ring is not "elevation" so that's fine) and a properly-named error override (`--tls-error`, falling back to `var(--tl-danger)`, stepper.css:95). **Bug/inconsistency**: stepper.css's own comment at lines 21–22 says "Steps are pressable (click or Enter jumps to that step) — the focus ring lives on the circle" and styles `.tls-step:focus-visible` accordingly (lines 23–28), but the JS **never makes a step focusable or clickable** — no `tabIndex`, no `click`/`keydown` listener is ever attached to `item` (the `.tls-step` element) anywhere in stepper-loader.js. The CSS documents and styles for a jump-to-step interaction that does not exist in the component, which is misleading to anyone reading the CSS to understand the component's behavior.
- **Improvements:** 1) **Resolve the CSS/JS mismatch**: either implement click/Enter-to-jump on each `.tls-step` (making `tabIndex = 0`-ish per node, wiring `click`/`keydown` to call `setStep(i)`, likely only for completed/earlier steps per common stepper UX) or remove the misleading comment and focus-visible styling from stepper.css if steps are meant to be display-only and controlled externally via `next()`/`previous()`/`setStep()`. 2) `setError`/`clearError` are documented in the top comment but not reflected in any demo config option (`animations/components.js:89-102` never exercises them) — add a `demo: true`-style exercised state, or at least mention in the doc comment that these are API-only and not shown in the auto-loop.
- **Gaps:** The click-to-jump gap above is the most concrete gap in the whole audited group — real CSS written for an interaction the JS doesn't implement.

### gooeymorph (`src/styles/gooeymorph-loader.js`)
- **Start/End:** Clean one-shot open/close. The container's `width`/`border-radius` ride a CSS transition (gooeymorph.css:14-15) that settles to a defined end state (`.is-open` toggles the end values, lines 18–21); the input's fade-in is a bare WAAPI `.animate()` call (lines 65–67) with no `fill` option and nothing tracked — functionally harmless since it only affects opacity and the element's final opacity is already fixed by the CSS class (`.is-open .tgm-input { opacity: 1 }`, line 36), but it is, like rating's `pop()`, untracked and uncancellable, so `destroy()` cannot cancel an in-flight fade-in if called mid-transition. Reduced motion is read once at creation (lines 29–30) and used to skip the WAAPI fade (line 65) and the CSS has its own `@media (prefers-reduced-motion: reduce)` block (lines 60–62) that kills the container/input transitions too — consistent double coverage, good.
- **Grouping:** Debatable, more so than chip. What it *does* is open/close a search affordance by changing shape — that is squarely what `SearchLoader` (forms group) and other input-reveal patterns do, and its own doc comment explicitly contrasts itself with `SearchLoader`: "SearchLoader widens a field that already looks like a field; this one changes *shape*." Given the project's own taxonomy rule ("chosen by what it does, never how it looks"), what gooeymorph *does* is the same job as a forms-group search affordance — only *how* it looks (morphing shape vs. widening) differs, which is exactly the dimension the taxonomy rule says must not drive grouping. It reads more at home in `forms` (next to `search`) than in `controls` (next to checkbox/radio/slider, which are all about picking/representing a value, not revealing an input).
- **Consistency:** CSS fully token-based. Doc comment is short but clear. No `color` option, no `durationMs`-gated WAAPI consistency check beyond the one untracked fade. `onSubmit` is yet another distinct callback name (joining `onChange`/`onRemove`/`onInput`) for the "something happened" callback pattern — expected here since submit is genuinely a different event than change, so not flagged as inconsistent, unlike chip/knob's naming drift.
- **Improvements:** 1) Move to the `forms` group (next to `search`) per the Grouping note above, or add an explicit one-line justification in the doc comment for why it's `controls` instead, since the current doc comment's own framing argues for `forms`. 2) Track the input fade-in WAAPI animation the way every value-control in this group tracks its animations, so `destroy()` can cancel it. 3) `input.tabIndex = -1` when closed (line 42) is correct for hiding it from Tab order, but there is no handling for a click landing on the (invisible, zero-opacity but interactive-width) input region before it animates open — minor, likely a non-issue given the input only becomes interactive via `tabIndex = 0` on open (line 62), but worth a quick manual check that a mouse click on the collapsed circle always lands on the button, not the underlying input.
- **Gaps:** No keyboard way to open the control other than Enter-equivalent click on the button (which works fine since it's a native button) — no gap there. The grouping tension above is the main note.

### knob (`src/styles/knob-loader.js`)
- **Start/End:** No animation at all — every visual update (`paint()`, lines 80–94) is a synchronous attribute/style write with no transition or WAAPI call, so there is nothing to have a "clean loop" or "jump at the seam"; it is correctly instantaneous for a drag-driven control. There is, correspondingly, **no `prefers-reduced-motion` check anywhere in the file** — unlike every other style in this group, knob never reads `matchMedia`. This is likely harmless today (nothing animates), but it breaks the pattern every sibling follows and there is no explicit statement that it's intentional; if a future revision adds a settle animation (e.g., snapping to a stepped value), there would be no reduced-motion plumbing already in place to extend. `destroy()` (152–165) removes every ARIA attribute, inline size, and both injected DOM nodes — thorough and leak-free, though it does not restore any pre-existing inline `width`/`height` the host may have had (it just blanks them to `""`, same minor pattern as other styles that restore to `prevColor`, but here there's no `prevWidth`/`prevHeight` capture at all).
- **Grouping:** Correct in "controls" — a value dial is unambiguously a selection control, same family as slider.
- **Consistency:** CSS fully token-based (`var(--tl-border)`, `var(--tl-accent)`, `var(--tl-ink)`, `var(--tl-text)`). Doc comment is good and explicitly cites its reference (PrimeReact Knob) per the project's "scrape for inventory" research convention. **The clearest option-naming gap in the group**: knob is the value-range sibling of `slider` (both are "drag to set a bounded numeric value," slider-loader.js's own doc comment calls it "the range slider... the core style's nearest family member for value controls") yet knob has **no `color` option** (slider, checkbox, radio, switch all do) and **no `durationMs`** (not applicable here since nothing animates, which is fine) and uses `onInput` where slider has no change callback at all and segment/rating/swatch use `onChange` — three different names (`onChange` ×3, `onInput` ×1, `onRemove` ×1, `onSubmit` ×1) for what is conceptually one "value changed" event across this group's six controls that have one.
- **Improvements:** 1) Add a `color` option (wire `--tl-accent` on `.tlkn-fill`/`.tlkn-pointer` through an instance override, the same pattern checkbox/radio/slider/switch use via `el.style.color`) so a knob can be themed per-instance like its nearest sibling, slider, already can. 2) Rename `onInput` to `onChange` for consistency with rating/swatch/segment (or, if `onInput`'s distinction from `onChange` is deliberate — e.g., firing on every drag tick vs. only on settle — say so explicitly in the doc comment, since right now it fires on every `set()` call with no settle-vs-live distinction, i.e. it behaves exactly like the others' `onChange` under a different name). 3) `aria-orientation="vertical"` (line 102) describes the *drag gesture*, not the control's actual layout (it's a radial dial, not a vertical slider) — this is borrowed PrimeReact convention per the doc comment, but a screen reader user gets a `role="slider"` announced as vertically oriented for a visually circular control with no spoken indication it's a knob at all; consider dropping `aria-orientation` or pairing it with a description (`aria-roledescription="knob"` or similar) so the announced semantics match what's actually rendered.
- **Gaps:** No `color` option (the clearest sibling-relative gap, see above). No reduced-motion check (harmless today, inconsistent pattern). No resize/responsive handling needed (fixed `size` option, not a layout-measured control like slider/stepper, so not a gap).

---

## nav — Navigation

### tab (`src/styles/tab-loader.js`)
- **Start/End:** Clean. `play()` (lines 177–211) is one-shot with a defined end state (`paint(to)` on `onfinish`, line 206–209); the demo loop (`demoStep`/`start`/`stop`, lines 220–240) is driven by `setInterval` and stops cleanly via `stop()`. Reduced motion is read once at creation (lines 126–127) and `play()` short-circuits to a static `paint(to)` with no animation when set (lines 181–185). `destroy()` (lines 242–248) stops the timer, removes the resize listener, cancels any in-flight `active` animation, and removes both the injected `svg` and the optional label `row`. No issues found.
- **Grouping:** Correct. Demo configs (`animations/transitions.js:17`, `animations/scenes.js:52`, `animations/scenes-8.js:28`) all stamp `group: "nav"`, and it is used both standalone and as the `parts:` primitive inside two navbar scene blocks — a genuine wayfinding underline.
- **Consistency:** ES5 IIFE, window-global, doc comment explaining the "why" (crawling vs. CSS width-morph). No ad-hoc hex in CSS (`orbit-loader-tab*` rules in `src/css/transitions.css` use `currentColor`/stroke only). Inconsistent with siblings on one point: it exposes no `onChange`/`onComplete` callback option — `tabbar`, `themeswitch`, and `pagination` all call `onChange` on selection, but `tab-loader.play()` only returns the raw `Animation` object for the caller to hook `onfinish` on manually.
- **Improvements:**
  1. Add an `onComplete(to)` option fired from inside `play()`'s existing `onfinish` handler (line 206), for parity with `onChange` on `tabbar`/`themeswitch`/`pagination`.
  2. The optional label row (lines 72–90) has no ARIA role at all — no `role="tablist"`/`role="tab"`, no `aria-selected`, and the `<span>`s aren't keyboard-focusable. Every sibling in this group that is interactive (`tabbar`, `menubar`) implements a full ARIA + keyboard pattern; this one doesn't, despite being the one most likely to be mistaken for a real tab control.
  3. `demoStep()` (line 220–227) derives "current tab" by rounding `current + segFrac/2`, which only works if `segFrac` and `tabs` stay in sync with how `play()` was last called externally — fragile if a consumer mixes `play()` calls with the demo loop running. Document this constraint in the doc comment or guard against it.
- **Gaps:** No keyboard/ARIA support on the label row (see above); no `onComplete` callback.

### tabbar (`src/styles/tabbar-loader.js`)
- **Start/End:** The indicator move is a CSS transition (`ttb-ink`, `src/css/tabbar.css:19-21`) gated by `@media (prefers-reduced-motion: reduce)` (css lines 47–49) — correct belt instead of a JS check, consistent with `themeswitch`. No rAF loop beyond one initial `requestAnimationFrame(place)` (line 103) to measure after layout. `destroy()` (lines 113–120) clears all children (which also drops the button listeners), removes classes/attributes/inline custom property. No issues found.
- **Grouping:** Correct — `role="tablist"` mobile bottom nav, exactly what "nav" means.
- **Consistency:** ES5 IIFE, tokens only (`--tl-border`, `--tl-card`, `--tl-accent-mark`, `--tl-muted`, `--tl-text`, `--tl-accent`). Doc comment present. Options (`items`, `value`, `label`, `onChange`, `durationMs`) line up with `themeswitch`'s shape, which is good — but unlike `pagination`/`scrollprogress`/`tab`, it has no `color` override option, forcing every accent change through CSS custom properties instead of the options object.
- **Improvements:**
  1. `select(i)` (line 94–100) always calls `buttons[value].focus()` (line 98) — there's no way to programmatically sync the active tab (e.g., from a router) without stealing keyboard focus. Add a `silent`/`focus: false` option, mirroring `pagination.go(idx, silent)`.
  2. Add a `color` option for parity with `pagination`/`scrollprogress`/`tab`.
  3. None else; the measured-indicator approach (`place()`, lines 76–81) is solid.
- **Gaps:** No non-focus-stealing programmatic select; no `color` option.

### menubar (`src/styles/menubar-loader.js`)
- **Start/End:** This is the one real defect in the group. `open()`/`close()` (lines 124–154) always run WAAPI `animate()` calls unconditionally — there is no `prefers-reduced-motion` check anywhere in `menubar-loader.js`, and `src/css/menubar.css` has no `@media (prefers-reduced-motion: reduce)` block either (confirmed by inspecting the file in full — every other style in this group has one). Every sibling in "nav" reads reduced motion at least once at creation; this one never does. `destroy()` (lines 169–175) also doesn't cancel an in-flight `closeAnim` before wiping `el.innerHTML`, so a stray `onfinish` callback can still fire afterward and touch an already-detached `pop` node (harmless today, but a dangling reference nonetheless).
- **Grouping:** Correct as "what it does" — top-level app navigation (File/Edit/View). Worth flagging only for cross-reference: mechanically it is near-identical to a generic dropdown (measured popup, open/close scale-fade), so if `dropdown-loader` sits in a different group, the split is justified purely by "this one is specifically app navigation," which the rule allows but is worth keeping in mind if menubar ever grows app-chrome-specific features.
- **Consistency:** ES5 IIFE, tokens including the correct elevation token (`box-shadow: var(--tl-shadow-pop)`, `menubar.css:39`). Doc comment present ("why": measured-under-its-own-button positioning). Inconsistent with siblings: no `durationMs` option — the 180ms/130ms open/close durations are hardcoded (lines 133, 145) instead of being configurable like `tab`'s `durationMs`, `tabbar`'s `durationMs`, `pagination`'s `durationMs`.
- **Improvements:**
  1. Add a reduced-motion check at creation and skip the `animate()` calls in `open()`/`close()` when set — just toggle `hidden`/opacity directly, matching every other style in the group. This is the highest-priority fix in the whole "nav" audit.
  2. Expose `durationMs` as an option instead of hardcoding 180/130.
  3. In `destroy()`, cancel `closeAnim` (if any) and force `pop.hidden = true` before clearing `el.innerHTML`, so no animation callback fires on detached nodes.
- **Gaps:** No reduced-motion handling at all (JS or CSS) — the only style in this group missing it; no `durationMs` option; no top-level `onOpen`/`onClose` callback (only per-item `onSelect`).

### breadcrumb (`src/styles/breadcrumb-loader.js`)
- **Start/End:** `play()` (lines 60–69) is one-shot with `fill: "both"`, giving a clear end state per separator; reduced motion is read once at creation (lines 26–27) and `play()` is a no-op when set. `destroy()` (lines 82–88) cancels every tracked animation and clears the DOM. One real gap: `set()` (line 76) calls `rebuild()` (lines 91–107) but never calls `play()` again, so a trail replaced after creation appears instantly with no entrance — inconsistent with the first render. `rebuild()` also never clears the old `anims` array, so it keeps referencing Animation objects tied to now-detached `<li>` elements (harmless but stale state that `isRunning()`/`destroy()` iterate over for no reason).
- **Grouping:** Correct — standard breadcrumb trail.
- **Consistency:** ES5 IIFE, tokens only (`--tl-muted`, `--tl-border-hi`, `--tl-link`, `--tl-text`, `--tl-accent`). Doc comment explains the "why" (drawn, not typed, order mirrors reading order). No `color` option, unlike `pagination`/`tab`/`scrollprogress` — breadcrumb relies entirely on token-driven link/muted/current-page colors, which is a reasonable deliberate choice given it's text, not an accent bar.
- **Improvements:**
  1. Have `set()` call `play()` (respecting `reducedMotion`) after `rebuild()` so updated trails animate in the same way the initial one does.
  2. Clear `anims = []` inside `rebuild()`/`set()` before the new `play()` populates it, so stale references don't linger.
  3. None else; the a11y handling (`aria-current="page"` on the last item, real `<a>`s for the rest) is solid.
- **Gaps:** `set()` doesn't replay the entrance animation; stale `anims` array after rebuild.

### pagination (`src/styles/pagination-loader.js`)
- **Start/End:** Entrance draws the indicator bar via a stroke-dash reveal (lines 211–221) with a `finish` listener flipping `running` back to `false`; page-to-page travel is a WAAPI transform crawl with `fill: "forwards"` (lines 157–162) immediately followed by setting `bar.style.transform` to the same target (line 163) — no visible jump, just a slightly redundant assignment. Reduced motion is read once at creation (lines 56–57) and gates both the entrance draw and the crawl animation. `destroy()` (lines 227–237) removes every injected node and restores `el.style.color`. No issues found.
- **Grouping:** Correct — numbered pager.
- **Consistency:** ES5 IIFE. The CSS (`src/css/pagination.css`) uses the project-wide `--pg-*` fallback-to-`--tl-*` pattern seen elsewhere (`avatar.css`, `otp.css`, `table.css`) — not a nav-specific issue, consistent with how the rest of the codebase already does this. Options (`pages`, `current`, `window`, `color`, `label`, `durationMs`, `onChange`, `autoStart`) are the most complete and consistent set in the whole group — other nav styles should arguably match this shape rather than the reverse.
- **Improvements:**
  1. `go(idx, silent)` (line 189) declares a `silent` parameter that is never referenced by any call site in this file, any demo config, or the doc comment — it's dead, undocumented surface area. Either wire it up (skip `onChange` when `silent` is true, per the doc comment convention `go(idx, silent)` implies) or remove the parameter.
  2. Minor: line 163's direct `bar.style.transform = target` immediately after an already-`fill:"forwards"` animation is redundant (the animation already leaves that computed value); harmless but worth a comment or removal.
  3. None else; this is the reference implementation for the group.
- **Gaps:** Unused/undocumented `silent` parameter on `go()` — minor dead-code smell per the project's "no speculative unused code paths" rule.

### scrolltop (`src/styles/scrolltop-loader.js`)
- **Start/End:** The button's appear/disappear is a CSS opacity/transform transition gated by `@media (prefers-reduced-motion: reduce)` (`scrolltop.css:24-26`). However, the actual *action* — `goUp()` (lines 67–75) — calls `global.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" })` with no reduced-motion check at all. If a user has `prefers-reduced-motion: reduce` set and the default `smooth: true` option is left in place, clicking/Enter-ing the button still performs an animated smooth scroll — motion that the user explicitly asked to avoid, and nothing in this file reads `matchMedia` to override it. `destroy()` (lines 91–100) removes all three listeners and resets classes/attributes. No rAF/timer leaks otherwise.
- **Grouping:** Correct — a "get me back to the top" nav affordance.
- **Consistency:** ES5 IIFE, tokens only (`--tl-border`, `--tl-card`, `--tl-text`, `--tl-raised`, `--tl-accent`). Doc comment present. No `color`/`durationMs` options, which is consistent with the other two scroll-chrome siblings (`stickyheader`, `scrollshadow`) that also skip them — not an inconsistency within this sub-family.
- **Improvements:**
  1. Read `prefers-reduced-motion` once at creation (same pattern as every other style in the group) and force `behavior: "auto"` in `goUp()` regardless of the `smooth` option when it's set. This is the one real accessibility gap in this style.
  2. Consider accepting a `color` option for the icon/background, for parity with `pagination`/`tab`/`scrollprogress` (minor, cosmetic).
- **Gaps:** Smooth-scroll action ignores `prefers-reduced-motion` — the only concrete defect here.

### scrollprogress (`src/styles/scrollprogress-loader.js`)
- **Start/End:** The easing loop (`step()`, lines 84–94) is self-terminating — it stops scheduling `requestAnimationFrame` once the delta is below threshold (line 86–90) rather than running forever, so there's no loop to "clean" so much as an idle readout. Reduced motion is read once at creation (lines 40–42) and disables smoothing entirely (`useSmooth`), also adding `tsp-no-anim` so the CSS layer backs it up (css lines 37–39 — "the JS skips the rAF loop in this case; this rule is the belt"). `destroy()` (lines 119–132) cancels any pending frame, removes both listeners, removes the injected fill span, and restores `el.style.color` and custom property. Comprehensive; no issues found.
- **Grouping:** Correct and deliberately distinguished in its own doc comment from `ProgressLoader` (feedback group): this tracks scroll *position* (where you are on the page), a navigational readout, not a task-completion percentage. The disambiguation is explicit and reasonable.
- **Consistency:** ES5 IIFE, tokens (`--tl-border`, `currentColor`), `color`/`thickness`/`orientation` options line up with `pagination`'s shape. One gap: the ARIA label is hardcoded to `"Reading position"` (line 105) with no `label` option, unlike `tabbar`/`pagination`/`themeswitch` which all accept a `label` override.
- **Improvements:**
  1. Accept a `label` option (default `"Reading position"`) for parity with the other interactive nav styles — a vertical side-rail usage on a dashboard, say, may want a different accessible name than "reading position."
  2. None else; this is close to a model implementation for the group.
- **Gaps:** No `label` option override.

### themeswitch (`src/styles/themeswitch-loader.js`)
- **Start/End:** Thumb travel is a CSS transition (`tts-thumb`, `themeswitch.css:22-23`) gated by `@media (prefers-reduced-motion: reduce)` (css lines 53–55) — same pattern as `tabbar`, correct. No rAF loop beyond the one-time `requestAnimationFrame(place)` (line 104) after initial layout. `destroy()` (lines 113–120) clears children and removes classes/attributes/custom property. No issues found on this axis.
- **Grouping:** Questionable. Per the taxonomy's own rule ("chosen by what the style *does*, never by how it looks"), a light/dark/system switch doesn't navigate anywhere — it picks a value from a fixed set, the same job `catalog/groups.js`'s "controls" group already assigns to `segment` and `switch` (both listed under `id: "controls"`, `catalog/groups.js` lines 62–69). Structurally `themeswitch-loader.js` *is* a 3-way segmented control (measured thumb sliding between buttons) — nearly the same mechanism as a `segment` control, just with fixed theme-mode values instead of consumer-supplied ones. "Controls" (Selection & Controls) is arguably a better fit than "Navigation" by the group's own stated criterion; the current placement seems to be "looks like a nav pill" rather than "does controls-group work."
- **Consistency:** ES5 IIFE, tokens only. Doc comment explains the "why" (reports the mode, doesn't apply it — keeps the component honest). Options (`value`, `modes`, `labels`, `onChange`, `durationMs`) match `tabbar`'s shape closely, which is good. No `color` option, consistent with `tabbar` (also lacking one), so no inconsistency within this specific sub-pair.
- **Improvements:**
  1. Reconsider the group assignment — move to "controls" (Selection & Controls) alongside `segment`/`switch`, or document explicitly in `catalog/groups.js` why a preference toggle counts as navigation despite the stated "by what it does" rule.
  2. None else; the implementation itself (measured thumb, full ARIA radiogroup pattern, keyboard arrows/Home/End) is solid and arguably the most complete a11y pattern in the group.
- **Gaps:** None beyond the grouping question above.

### stickyheader (`src/styles/stickyheader-loader.js`)
- **Start/End:** Compacting is a CSS transition (`stickyheader.css:13`) gated by `@media (prefers-reduced-motion: reduce)` (css lines 22–24). The scroll listener uses a correct `ticking` rAF-coalescing guard (lines 38–51) with the "crosses the threshold once per direction" behavior the doc comment promises (line 41: `next === compact` early-return). `destroy()` (lines 61–66) removes the listener and resets class/attribute. No issues found.
- **Grouping:** Correct — scroll-reactive header chrome, grouped with its scroll-chrome siblings (`scrolltop`, `scrollshadow`).
- **Consistency:** ES5 IIFE, tokens including the correct elevation token (`box-shadow: var(--tl-shadow-pop)` on `.is-compact`, css line 18). Doc comment present. Minimal options (`after`, `target`) — no `onChange`/`onToggle` callback, unlike `tabbar`/`themeswitch`/`pagination` which all notify consumers on state change via `onChange`. A consumer currently has no way to know the header compacted except polling `compact()` or watching the `data-compact` attribute itself.
- **Improvements:**
  1. Add an `onToggle(isCompact)` option, called from inside `apply()` right after `compact = next` (line 42), for parity with the notify-on-change convention the rest of the group follows.
  2. None else; the single-pass threshold logic is clean and correctly debounced.
- **Gaps:** No `onToggle`/`onChange` callback — the one notable omission relative to its interactive siblings.

### scrollshadow (`src/styles/scrollshadow-loader.js`)
- **Start/End:** Pure CSS opacity transition (`scrollshadow.css:15`) gated by `@media (prefers-reduced-motion: reduce)` (css lines 25–28). Scroll handling uses the same correct `ticking` rAF guard as `stickyheader`/`scrolltop`. `destroy()` (lines 63–69) removes the listener, removes both injected `<span>`s, removes the class and the custom property. No issues on this axis.
- **Grouping:** Correct — scroll-chrome sibling of `scrolltop`/`stickyheader`.
- **Consistency:** This is the one token violation in the group: `src/css/scrollshadow.css` lines 19–20 hardcode `rgba(10, 10, 9, 0.55)` for both `.tss-top` and `.tss-bottom` gradients instead of using a `--tl-*` token from `src/css/base.css` (which defines `--tl-bg: #0f0e0d` — a close-but-different raw value, confirming this wasn't derived from the token system). Every other surface in this group draws its chrome from tokens; this is the lone ad-hoc hex/rgba.
- **Improvements:**
  1. Introduce a token (e.g. `--tl-scrim` in `base.css`) derived from `--tl-bg`, and have both gradients reference it instead of the hardcoded `rgba(10, 10, 9, 0.55)`.
  2. Once tokenized, consider exposing a `color` option so the fade can be derived from a non-default card background when the component sits inside a differently-colored container.
  3. None else; the "only appears when there is more to scroll" measurement logic (lines 41–48) is correct and matches the doc comment's promise.
- **Gaps:** Hardcoded, non-token shadow color — the one concrete token-rule violation in the "nav" group.

---

## feedback — Feedback & Status

### toast (`src/styles/toast-loader.js`)
- **Start/End:** One-shot countdown with a clear end (`left<=0` → `is-active` removed, bar fades to opacity 0). `begin()`/`dismiss()` fully cancel in-flight rAF and timers (lines 265-266, 279-280). Reduced motion is checked once at creation (line 144) and `begin()` is a no-op under it (line 261) — correct for a decaying bar, though it means the toast never shows *any* progress indication (not even a static full bar) under reduced motion; a static full-opacity bar would at least signal "timed". `destroy()` (lines 298-305) removes listeners, the injected `<svg>`, and restores forced `position`. Good cleanup.
- **Grouping:** Correct — it's a status/countdown affordance, not decoration.
- **Consistency:** ES5 IIFE, window-global, doc comment at top explains why (lines 1-22). Uses `orbit-loader-path`/`orbit-loader-toast` shared classes from base.css/transitions.css rather than its own CSS file — consistent with the path-based core-loader family. Options (`color`, `durationMs`) match siblings, but `restMs`/`autoStart`/`pauseOnHover` are toast-specific and not mirrored on `toaststack` (which has no `pauseOnHover`). No `onComplete` callback — `begin()` has no completion hook, so a consumer must poll `isRunning()` to know when a toast's timer actually expired versus a `dismiss()` call. Sibling `countdown-loader.js` solves this with `onDone`.
- **Improvements:**
  1. Add an `onComplete`/`onDone` callback to `begin()`, matching `countdown`'s `onDone`, so callers don't have to poll `isRunning()`.
  2. Under reduced motion, paint the bar as fully drained-but-visible (e.g., a static "time's up" state once `ms` elapses via a single `setTimeout`) instead of doing nothing at all — currently a reduced-motion user gets no timing cue whatsoever, not even a non-animated one.
- **Gaps:** None relative to its own demo (`transitions.js` "Toast Countdown" exercises `variant`, `thickness`, `durationMs`, `restMs`, `color` — all implemented).

### toaststack (`src/styles/toaststack-loader.js`)
- **Start/End:** Each toast's entrance/timer-bar WAAPI animations are one-shot and settle (`fill:"forwards"` on the timer bar, line 83-84). Dismissal transition is CSS-driven (`toaststack.css` lines 24, 69-71) with a 160ms JS timeout (line 59) matching the CSS `transition` duration — a maintenance coupling worth a comment, but not currently a bug. Reduced motion is checked once (line 36) and skips both WAAPI animations (line 78) while leaving the CSS `transition: none` override (`toaststack.css` 70) for the leave state. `destroy()` (lines 114-121) clears all toasts via `clear()`, which calls `dismiss()` on each — but `dismiss()` under non-reduced-motion defers actual DOM removal 160ms via `setTimeout` (line 59), so `destroy()` does not synchronously empty the container; a caller that reads `el.children` right after `destroy()` would still see nodes mid fade-out. `clear()`/`dismiss()` do cancel each entry's `timer` and `anim` (lines 50-51), so no leaked timers survive — just a brief visual tail.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-10). Escapes toast text via `esc()` (lines 26-30) before building `innerHTML` — correctly treats content as data, not markup, matching the project's XSS rules. `tone` is a fixed enum (`success|error|info`) unlike `alert-loader.js`'s `TONES` which also includes `warning` — a stack toast cannot show a warning tone, an inconsistency with its sibling `alert`.
- **Improvements:**
  1. Add a `warning` tone to match `alert-loader.js`'s four-tone set (`toaststack.css` would need one more `::before` color rule, trivial to add).
  2. In `destroy()`, force-remove all `.tts-toast` nodes synchronously (pass `immediate = true` through `clear()`) instead of relying on the 160ms deferred removal, so `destroy()` is actually synchronous.
- **Gaps:** No `pauseOnHover` (unlike `toast-loader.js`, whose single-toast countdown pauses on hover) — a stacked toast's timer keeps draining while the pointer is over it, which is inconsistent with the sibling style's accessibility affordance.

### progress (`src/styles/progress-loader.js`)
- **Start/End:** One-shot `setProgress()`/`done()` has a clear end state (segment freezes at `progress`, head fades at 1 via `done()`, lines 241-249). The `indeterminate` variant loops cleanly via dash-array wrap math (lines 283-293) with no visible seam. Reduced motion is checked once (line 176) and short-circuits `fillTo()` to a direct paint (line 209) and `startIndeterminate()` to a static `paint(0.4)` (line 299) — correct static collapse. `destroy()` (lines 360-374) distinguishes container-owned vs. path-based ownership correctly and removes ticks/head appropriately — careful, correct cleanup.
- **Grouping:** Correct for the determinate/indeterminate bar use cases its own demos exercise (download, upload, poll, wizard). Borderline: because it's path-based and visually resembles the "loaders" group's indeterminate styles, but its primary job (reporting a known quantity 0..1) is squarely feedback — current placement is right.
- **Consistency:** ES5 IIFE, has a doc comment (lines 1-25) explaining *why* (any path, not just a straight bar). **Gap vs. every other feedback-group style**: `progress-loader.js` sets no `role`, no `aria-valuenow/min/max`, and no visible text value anywhere — `progressring`, `meter`, and `progresspills` (its direct siblings for "a value 0..100") all set `role="progressbar"`/`role="meter"` plus `aria-value*` (progressring.js:42-45, meter.js:38-41, progresspills.js:30-33). `progress-loader.js` is the one determinate-value style in the group that is 100% visual with zero accessible value exposure — a real violation of this group's own "motion never carries meaning alone" rule, since here the *fill itself* is the only representation of the value at all, accessible or not.
- **Improvements:**
  1. Set `role="progressbar"` and keep `aria-valuenow`/`aria-valuemin`/`aria-valuemax` in sync inside `paint()`, mirroring `progressring-loader.js` lines 42-45 and 87.
  2. Unify the naming with `progressring`/`meter`: this file calls its setter `setProgress(p)` (0..1) while siblings use `set(next)` (0..100) — a consumer moving between `progress` and `progressring` has to remember both a different method name and a different scale. At minimum, document this divergence in the doc comment; ideally alias `set()` to the same 0..1 contract used elsewhere in the group, or convert consistently to 0..100.
  3. `fillTo`'s easing cubic `1 - Math.pow(1-t,3)` duplicates logic that's inlined ad hoc rather than sharing a named easing constant the way `pop-loader.js` names `SPRING` — minor, but every other triggered style in this group centralizes its easing curve as a named constant.
- **Gaps:** No `onComplete` callback on `done()` (toast and countdown both offer completion hooks; progress does not), so a caller must observe `isRunning()`/the head's opacity to know a progress run finished.

### progressring (`src/styles/progressring-loader.js`)
- **Start/End:** One-shot fill driven by WAAPI with `fill:"none"` and the final state immediately applied via `paint()` setting `strokeDashoffset` inline before the animation even runs (lines 86, 97) — so the end state is correct even if the animation is cancelled mid-flight. Reduced motion is checked once (line 38) and `paint()`'s `animate` branch is skipped entirely when set (line 89) while the dash offset is still set synchronously — correct static collapse. `destroy()` (lines 110-120) cancels any in-flight animation, clears all injected DOM, and restores `el.style.color` — thorough.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9). `role="progressbar"` + full `aria-value*` set (lines 42-45) — the accessibility baseline this group should hold everywhere (see `progress-loader.js` finding above). Naming is `value()`/`set(next)` scaled 0-100, matching `meter-loader.js` exactly but diverging from `progress-loader.js`'s `setProgress(p)` scaled 0-1.
- **Improvements:**
  1. No `onComplete` hook on `set()` — a dashboard wanting to chain a "pop" confirmation after the ring reaches 100 has to poll `isRunning()`.
  2. `showValue`'s `<span class="tpr-value">` text is not update-throttled against rapid repeated `set()` calls — not a bug, just worth a note that each call restarts the WAAPI tween from the *current* offset (good) but also recomputes `aria-valuenow` instantly (line 87) ahead of the animation finishing, so screen readers announce the target value immediately while the visual ring is still catching up. This is probably the right tradeoff (truthful value over cosmetic sync) but isn't mentioned in the doc comment.
- **Gaps:** None relative to its own demo ("Progress Dial": `value`, `size`, `thickness`, `durationMs`, `label`, `showValue` — all exercised).

### progresspills (`src/styles/progresspills-loader.js`)
- **Start/End:** One-shot per `set()` call; each newly-completed pill gets a short WAAPI pop-in (lines 61-65) with no `fill` option set, meaning the animation's *final* computed style reverts to the CSS rule once it finishes (WAAPI without `fill:"forwards"` reverts to the underlying style) — here that's fine because the underlying CSS class (`is-done`) already carries the resting look, so there's no visible snap-back, but it's a subtle dependency worth a comment since every other WAAPI entrance animation in this group (`alert`, `banner`, `sparkline`) explicitly sets `fill:"forwards"` for the same reason. Reduced motion is checked live inside `paint()` (line 59-60) rather than once at creation like every other style in the repo's stated convention ("Reduced motion is checked once at creation, like every style") — this is a deviation from the documented house rule, though harmless here since it only gates an animation, not state.
- **Grouping:** Correct — a step-sequence status, not a bar.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). Full `role="progressbar"` + `aria-value*` + `aria-valuetext` (lines 30-33, 56-57) — actually the *most* accessible of the three value-bearing feedback styles (adds `aria-valuetext` "3 of 5 complete" that `progressring`/`meter` lack). Naming `set(n)`/`done()`/`total()` is its own small vocabulary, not shared with `progressring`'s `set()`/`value()`.
- **Improvements:**
  1. Move the reduced-motion check to creation time (`var reducedMotion = ...` once, outside `paint()`) to match the documented convention every other style in this file set follows — currently it calls `global.matchMedia(...)` on every `paint()` invocation instead of once.
  2. Backport `aria-valuetext` to `progressring-loader.js` and `meter-loader.js` — `progresspills` demonstrates it's cheap and it's strictly more informative than a bare `aria-valuenow` percentage for assistive tech.
- **Gaps:** None relative to its own demo ("Step Pills": `steps`, `done`, `durationMs` all exercised).

### meter (`src/styles/meter-loader.js`)
- **Start/End:** One-shot `scaleX` fill via WAAPI, `fill:"none"` (line 65) but the inline `fill.style.transform = target` is set *before* the animation starts (line 69), so the end state is correct even without `fill:"forwards"` — same safe pattern as `progressring`. Reduced motion checked once at creation (line 34-35), correctly skipping the WAAPI call and setting the final transform directly (line 69's `else` branch — wait, actually line 61's `if (animate && !reducedMotion)` gates the animated branch, and the `else` at line 68 sets the target transform directly either way, so under reduced motion the bar just snaps to the right position with no animation). `destroy()` (lines 86-97) cancels the animation, removes the fill element, and clears all ARIA attributes plus the custom property.
- **Grouping:** Correct — a level indicator, explicitly distinguished in its own doc comment from "progress toward a goal."
- **Consistency:** ES5 IIFE, strong doc comment (lines 1-9) explaining the conceptual difference from `progress`. `role="meter"` (correct semantic — the only style in the group using the `meter` role instead of `progressbar`, which is the right HTML semantic for a non-goal-directed quantity) + `aria-value*`. `tone` auto-derives from value (lines 51-54) with override — a nice touch not duplicated anywhere else.
- **Improvements:**
  1. `tone="auto"` thresholds (70/90) are hardcoded magic numbers with no named constants and no way to customize them per-instance (e.g., a "disk used" meter might want warn-at-80) — expose `warnAt`/`badAt` options alongside `tone`, following `countdown-loader.js`'s `warnAt` precedent.
  2. Like `progressring`, no `onComplete` hook — not critical for a level meter but worth noting as a cross-group absence.
- **Gaps:** None relative to its own demo ("Level Meter": `value`, `thickness`, `durationMs`, `label` all exercised).

### notificationbadge (`src/styles/notificationbadge-loader.js`)
- **Start/End:** One-shot bump animation on change only (`paint(true)` from `set()`, line 73), never on initial mount (`paint(false)` at line 63) — correctly matches its own doc comment's thesis ("a badge that bumps when something arrives is information"). No `fill:"forwards"`, but the animation's last keyframe (`scale(1)`, `opacity:1`, line 57) already matches the resting CSS, so no visible snap. Reduced motion checked once (line 33-34), skips the bump entirely (line 54). `destroy()` (lines 76-82) cancels the animation and removes all added state.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-10) that doubles as a design rationale. `aria-label` carries the full meaning textually ("3 new" / "No new items", lines 50-52) — correctly non-visual-only. No `role` attribute is set on the badge itself; relying on `aria-label` on the host element alone is reasonable for a badge (it's typically attached to an existing button/icon that already has its own role), but there's no `aria-live` region, so a screen-reader user focused elsewhere on the page gets no announcement when the count silently bumps — this is consistent with the "badge should not demand attention" philosophy, so arguably correct, but worth noting since `toaststack` and `alert` both choose `aria-live`/`role=alert` for their own state changes.
- **Improvements:**
  1. Document explicitly (in the doc comment) *why* there's no `aria-live` — right now the omission reads like an oversight rather than the deliberate "don't shout" choice the rest of the file implies.
  2. `max` is clamped at creation (`Math.max(1, ...)`, line 29) but never re-validated if changed — there's no setter for `max`, so this is fine as-is; just noting there's no `update()`-style API like `progress-loader.js` offers for live retuning.
- **Gaps:** None relative to its own demo ("Count Badge": `count`, `max`, `durationMs` exercised; `dot` and `label` options are not demoed anywhere in `animations/*.js` — a real but minor gap, since `dot: true` is a documented, implemented variant with no corresponding playground card).

### statusdot (`src/styles/statusdot-loader.js`)
- **Start/End:** No animation at all by design — the doc comment is explicit: "it never pulses." `isRunning()` truthfully always returns `false` (line 56) rather than lying about motion that doesn't exist, which is the correct, honest contract. `destroy()` (lines 57-64) fully removes the injected dot and all state attributes/custom properties.
- **Grouping:** Correct, and arguably the clearest example in the whole group of "feedback, not decoration."
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9) with an explicit anti-motion rationale — a model citation for the "Never reach for pulse/orbit/glow" rule elsewhere in this repo's standing rules. Static halo (`is-ring`, `statusdot.css` lines 28-35) uses `opacity: 0.18` on `background: currentColor` rather than a glow/shadow — correctly avoids the banned "coloured glow" pattern even though it's visually similar in intent.
- **Improvements:**
  1. `role="img"` plus `aria-label` works, but a status dot whose state changes while a screen-reader user isn't focused on it produces no announcement (no `aria-live`); for a presence indicator (online/busy/away) that's typically acceptable (comparable to a native OS presence icon), but worth a one-line comment since `notificationbadge` makes the same tradeoff for the same reason and could share the rationale.
  2. `ring` is a boolean toggle with no way to control the halo's color independent of the dot (it always matches `currentColor` from the state), which is fine, but `size` only scales the dot+halo together — there's no `thickness`-style option family shared with the rest of the group (most siblings expose `thickness`/`strokeWidth`), though a filled dot has no stroke to speak of, so this is likely a non-issue.
- **Gaps:** None relative to its own demo ("Status Dot": `state`, `ring` exercised across three mounted dots in one card).

### countdown (`src/styles/countdown-loader.js`)
- **Start/End:** Not rAF-driven — one `setTimeout` per 200ms tick reading `Date.now()` against a fixed `deadline` (lines 51-52, 64), so background-tab throttling can't desync it, exactly as the doc comment claims. Clear end state: `is-done` class added, `onDone` fired once (lines 58-62), timer cleared. No `reduced-motion` check anywhere in the file — reasonable, since the only "motion" is text content changing once per second, which isn't an animation `prefers-reduced-motion` is meant to suppress; still, this is the one style in the group with zero `matchMedia` reference, worth a one-line note rather than a silent omission. `destroy()` (lines 96-102) stops the timer and clears all injected DOM/attributes.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, strong doc comment (lines 1-9) explaining the deadline-based design. `role="timer"` with `aria-live="off"` (lines 33-34) is a deliberate, correct choice — a `timer` role that updates every second would otherwise spam `aria-live="polite"` announcements every second, which the code explicitly avoids; this should be called out as a positive pattern other per-second-updating styles (none currently exist in this group) should copy.
- **Improvements:**
  1. `warnAt` is in seconds and undocumented against `format: "ss"` vs `"mm:ss"` interaction — fine either way, but a one-line example in the doc comment would help since `meter-loader.js`'s analogous threshold (`tone: "auto"`) is hardcoded rather than configurable, an inconsistency between the two "crosses a danger threshold" styles in the same group worth resolving (either both configurable or both fixed).
  2. No way to add time (`add(seconds)`) without calling `set()` and losing elapsed precision relative to a true deadline — `set()` resets `remaining` and (via the next `start()`) a fresh deadline, which is correct behavior, just worth confirming callers extending a countdown (e.g., "+30s" button) know to call `set(remaining() + 30)` then `start()`.
- **Gaps:** None relative to its own demo ("Countdown": `seconds`, `format`, `warnAt` exercised).

### alert (`src/styles/alert-loader.js`)
- **Start/End:** One-shot edge draw with `fill:"forwards"` (line 75) — correct, clean end state. Reduced motion checked once (line 33-34), `play()` returns before touching dash properties at all when set (line 71) — the edge still gets its `d` attribute set so the layout is correct, just unanimated. `destroy()` (lines 87-92) cancels any in-flight animation and clears all DOM/attributes/classes.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8) that explicitly contrasts itself with `banner` ("the static message that lives inside a form" vs. banner's "one-shot announcement that slides in") — a good example of the "explain why" rule. `role="alert"` for warning/error, `role="status"` for info/success (line 37) — correct ARIA mapping. Tones (`TONES` object, line 12) read from CSS custom properties per tone class (`alert.css` lines 28-33) rather than hardcoded hex — this is the *correct* pattern that `banner-loader.js` should also be using (see banner's finding below).
- **Improvements:**
  1. `setText(next)` (line 85) has a real bug: `if (body.lastChild && text) body.lastChild.textContent = ...` — the `&& text` guard means `setText()` silently no-ops whenever the alert was created with an empty `text` option (even if a `title` exists), because the outer closure's `text` variable is never updated by `setText` itself. A caller that creates an alert with only a `title` and later wants to add body text via `setText()` cannot, since the method both checks the wrong condition and never appends a missing `.talert-text` node. Fix: check `body.lastChild` alone (or track the text node explicitly), and create the node lazily if it doesn't exist.
  2. No `setTitle()` counterpart to `setText()` — if an alert's bold first line needs to change (e.g., tone escalates and the message changes), only the body text is mutable.
- **Gaps:** No `onComplete` for `play()` (the edge-draw's `anim.onfinish` only clears the internal `anim` reference, lines 76-77) — minor relative to the group's general absence of completion callbacks, not specific to alert.

### banner (`src/styles/banner-loader.js`)
- **Start/End:** One-shot `show()`/`dismiss()` pair, correctly guarded against re-entry (`if (shown) return`, lines 187, 217) and against double-drawing the X on repeat shows (`xDrawn` flag, lines 185, 201-202) — this is a genuinely careful piece of state machine design. Reduced motion checked once (line 142-143); both `show()` and `dismiss()` short-circuit to the plain class toggle with no animation (lines 191, 219-222). `destroy()` (lines 265-272) calls `stop()` (which snaps the banner closed and clears the interval) and `cancelAnims()` (which force-cancels every tracked in-flight animation), then removes both injected elements and restores forced positioning — thorough and correctly tracks animations in an array (`anims`, lines 146, 151-159) rather than assuming only one is ever in flight, which matters here because `show()` can fire two animations at once (edge + X).
- **Grouping:** Correct.
- **Consistency — real issue:** `TONES` (lines 39-44) hardcodes raw hex strings (`"#6a9bcc"`, `"#788c5d"`, `"#d97757"`) directly in the JS file and assigns them via `bar.style.background`/`bar.style.borderLeft`/`edgePath.style.stroke` (lines 90-91, 137) rather than reading CSS custom properties the way `alert-loader.js`'s sibling tones do (`alert.css` lines 28-33, read via `--talert-accent`). This is the one feedback-group style that bakes its own color palette into source rather than the shared token system — and critically, `scripts/check-tokens.js` only scans `animations/*.js` and `src/css/*.css` (confirmed by reading the script: lines 46-47), **never `src/styles/*.js`**, so these hardcoded hex values are completely invisible to the token gate `npm test` runs. The values happen to match tokens already defined in `scripts/check-tokens.js`'s own `TOKENS` set, so they are not *new* colors, but they are colors a component is holding onto itself — exactly what the gate exists to prevent, just reached through a path the gate doesn't check.
- **Improvements:**
  1. Move `TONES`' accent colors into `banner.css` as `--tb-accent-{info,success,warning,error}` custom properties (mirroring `alert.css`'s pattern exactly) and have the JS only toggle a `data-tone`/class, matching `alert-loader.js`. This closes the token-gate blind spot and makes banner re-themeable the same way every CSS-driven sibling already is.
  2. The `bar.style.background` inline gradient (line 90) embeds the literal string `"var(--tl-raised, #262420)"` — a *second*, independent hardcoded fallback hex for the same token already defined once in `base.css`; if `--tl-raised` is retuned, this fallback drifts out of sync silently.
- **Gaps:** None relative to its own demo ("Update Banner": `title`, `message`, `tone`, `side`, `durationMs`, `restMs` all exercised).

### ticker (`src/styles/ticker-loader.js`)
- **Start/End:** This is the group's one genuine infinite *loop* (the rest are one-shot or static). `iterations: Infinity` keyframes (lines 55-59) are symmetric (`scaleY(0.28)` → `1` → `0.28`) so there's no visible jump at the seam — each bar returns exactly to its start value every cycle. Reduced motion checked once (line 31-32); `start()` is a no-op under it (line 52), and because the CSS default (`ticker.css` line 16) already sets `transform: scaleY(0.32)`, a reduced-motion user sees a sensible static bar-chart-like resting state rather than nothing. `stop()` (lines 64-69) cancels every animation and explicitly re-sets each bar to the resting scale — correct, deliberate static end state rather than leaving the last animated frame's arbitrary value in place. `destroy()` (lines 79-86) calls `stop()`, removes all injected bars, and restores `el.style.color`.
- **Grouping:** Borderline — this is the only forever-looping style in the "Feedback & Status" group, and its own doc comment describes it as reporting an ongoing state ("a stream that is actually playing"), which is a legitimate feedback use case (comparable to a disk/network activity light), so the current placement is defensible. But per the repo's own binding motion-quality rule ("Looping circular styles must stay under 10% of Components+Blocks... two items in one category may not share a looping motif") it's worth flagging that `ticker` is the *only* infinite-loop animation in a group whose other sixteen members are either one-shot or fully static — it reads as an outlier against its own siblings' discipline, even though it isn't a banned "pulse/orbit/glow" motif.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-6) explicitly distinguishing itself from `typing`/`marquee`. `role="img"` + `aria-label` defaulting to `"Audio playing"` (lines 37-38) — but this default is misleading for any other "stream" use case the doc comment itself gestures at (e.g., a generic activity indicator); the default text asserts a specific claim ("audio") that may not be true for every consumer, and unlike `statusdot`'s neutral default, this one should probably default to something generic like `"Activity"` with callers expected to supply a specific `label`.
- **Improvements:**
  1. Change the default `aria-label` from `"Audio playing"` to something state-neutral (e.g., `"Activity"`), or require `label` to be passed explicitly — the current default bakes in an assumption about what the ticker represents.
  2. Consider exposing a `motion: "functional"` justification for why this is the group's one infinite loop directly in the doc comment (it already half-does this by contrasting with typing/marquee, but doesn't address *why a loop is acceptable here specifically* the way `statusdot`'s comment explains why a loop is *not* used there).
- **Gaps:** None relative to its own demo ("Audio Bars": `bars`, `durationMs`, `staggerMs` all exercised).

### sparkline (`src/styles/sparkline-loader.js`)
- **Start/End:** One-shot draw via `strokeDashoffset` to 0 with `fill:"forwards"` (line 82) — clean end state. Reduced motion checked once (line 35-36); `play()` returns immediately (line 76), leaving the path at its default (unset) dash offset, i.e., fully drawn and static — correct collapse, no extra code needed since the SVG path itself already represents the final shape. `destroy()` (lines 94-99) cancels the animation, removes the injected `<svg>`, and restores color.
- **Grouping:** Correct — it's reporting a trend/status value, not decoration.
- **Consistency — real issue:** The entire chart is `aria-hidden="true"` (line 46) with **zero textual fallback** — no `aria-label` summarizing the trend (e.g., "Rising from 4 to 19"), no visually-hidden list of the underlying `values`. Every other value-bearing style in this group (`progressring`, `meter`, `progresspills`, `countdown`, `notificationbadge`) exposes its number through `aria-label`/`aria-valuenow`/visible text; `sparkline` is the only one where the entire informational content is locked inside a decorative, screen-reader-invisible SVG. This directly contradicts this audit's own stated feedback-group rule: "motion should never be the only carrier of meaning" — here it's worse than motion carrying meaning alone, it's the *whole visual* carrying meaning alone, inaccessibly.
- **Improvements:**
  1. Add an `aria-label` option (default to something computed from `values`, e.g. `"Trend: " + values[0] + " to " + values[values.length-1]`) applied to the container, and drop `aria-hidden` from the container itself (keep it on the decorative `<svg>` only if a text equivalent exists alongside it).
  2. Expose the raw `values` array on the returned controller object (it currently only returns `el`, `svg`, `play`, `isRunning`, `destroy` — no accessor for the data that was actually rendered), so a consumer wiring up its own accessible table/tooltip doesn't have to keep a second copy of the same array.
- **Gaps:** None relative to its own demo ("Trend Spark": `values`, `width`, `height`, `durationMs`, `area` all exercised) — the gap is accessibility, not feature coverage.

### shake (`src/styles/shake-loader.js`)
- **Start/End:** One-shot damped shake, explicitly deterministic (no randomness, lines 22-23, 71-87) so every playback is pixel-identical — a correct design choice for a style meant to be visually audited/screenshotted. Final keyframe is forced to `(0,0,0deg)` regardless of damping math (`i === steps` branches, lines 78-79) so the element always returns exactly to rest — no residual offset. Reduced motion checked once (line 59-60); `start()` is a no-op under it (line 90) — but because there is no CSS file and the element's `transform` is only ever set via WAAPI/inline style, which is never touched when reduced motion is on, the element simply stays at whatever transform it already had — correct, since the style never applies a resting transform in the first place (unlike `ticker`, which needs a CSS default to collapse to). `stop()` (lines 106-111) cancels the animation, clears the repeat timer, and explicitly resets `el.style.transform = ""` — necessary because WAAPI's `cancel()` alone would leave the transform at its last computed value otherwise; good defensive cleanup. `destroy()` is just `stop()` (line 113-115).
- **Grouping:** Correct — this is squarely "feedback: this needs your eyes" for a rejected action.
- **Consistency:** ES5 IIFE, exceptionally thorough doc comment (lines 1-30) that explains the physical metaphor, credits its CSS-only prior art (`csshake`), and documents the `decay` parameter's meaning precisely. No CSS file, by design (every keyframe is JS-generated) — consistent with `pop`/`wiggle`/`flash`, its three true siblings in the "attention gesture" sub-family. Options (`variant`, `durationMs`, `restMs`, `autoStart`) exist, but **`autoStart` defaults to `true`** (line 57) and the style **starts shaking immediately on `create()`** (line 117) — this is inconsistent with its closest siblings `pop`/`wiggle`(wiggle also autostarts)/`flash`: `pop-loader.js` and `flash-loader.js` have **no `autoStart` option at all** and never call `play()` on creation, requiring the caller to invoke `play()` explicitly, while `shake` and `wiggle` both autostart by default. A caller reaching for any of these four "one-shot attention gesture" styles has to remember which two autoplay and which two don't — a real cross-sibling inconsistency.
- **Improvements:**
  1. Pick one convention for the `shake`/`wiggle`/`pop`/`flash` family and apply it to all four: either every one of them exposes `autoStart` (defaulting to `false`, since realistically a shake/pop/flash is almost always triggered by a specific app event, not a page-load default) and none fires on creation, or all four fire on creation and accept `autoStart:false` to opt out. Right now it's split two-and-two with no stated rationale for the split in any of the four files' doc comments.
  2. `variant` strings (`"little"|"default"|"hard"`) are duplicated verbatim as a convention in `wiggle-loader.js` but as a completely different amplitude scale per style (shake: 1.5/3/5px, wiggle: 2/4/7deg) — reasonable since the units differ, but worth a one-line cross-reference in each doc comment so someone tuning both consistently knows the variant names are a shared vocabulary, not shared magnitudes.
- **Gaps:** No demo exercises `decay` or `restMs` explicitly in `animations/*.js` (both "Bad Field" and "Bell Tile" demos only set `variant`, implicit on defaults) — the feature exists and is documented but has no playground coverage, so a regression in the damping math wouldn't be caught by any existing visual demo.

### pop (`src/styles/pop-loader.js`)
- **Start/End:** One-shot spring overshoot, a true three-keyframe shot (rest → overshoot → rest, lines 57-61) using a single named spring easing curve (`SPRING`, line 26) — the cleanest easing implementation in the whole group (every other triggered style either inlines a `cubic-bezier` string per call site or hand-rolls a decay function). Reduced motion checked once (line 43-44); `play()` is a no-op under it (line 51), leaving the element exactly as the caller's own state styles already have it, matching the doc comment's explicit statement that "the state change the pop celebrates belongs to the caller's own styles." `stop()` (lines 71-76) cancels the animation, clears the repeat timer, and resets `transform` — correct. Mid-flight interruption restarts cleanly from wherever the element currently is (`stop()` is called at the top of `play()`, line 52) — the doc comment's claim that "mashing the button reads as eagerness, not glitch" is true: `el.animate()` starts a fresh three-keyframe animation from `scale(1)` regardless of where the cancelled animation left the element, since WAAPI keyframes are declarative, not relative — this is safe only because the first keyframe is an absolute `scale(1)`, not "current scale."
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, strong doc comment (lines 1-22) that argues for its own existence ("a fade says nothing; a pop is the visual equivalent of a nod") — a good example of "motion only when it improves usability." No CSS file, consistent with its shake/wiggle/flash siblings. As noted under `shake`, **no `autoStart` option exists at all** — the style never plays until `play()` is called explicitly, unlike `shake`/`wiggle` which autostart by default.
- **Improvements:**
  1. Same cross-sibling inconsistency flagged under `shake`: either add `autoStart` (default false, to match the apparent intent that pop is event-triggered) for symmetry with `shake`/`wiggle`'s API shape, or document in all four files' comments that two of the four autostart and two don't, and why.
  2. `scale` is clamped `1.02–1.3` (line 40) with no feedback to the caller if an out-of-range value is silently clamped — a one-line doc note on the clamp range (already present, line 30) is good; just worth mirroring the same clamp-and-document pattern consistently (`shake`/`wiggle` clamp their amplitude via a lookup table instead, which fails silently to a default rather than clamping a numeric input — a different failure mode for a conceptually similar "how strong" option across the four sibling styles).
- **Gaps:** None relative to its own demo ("Pop": `scale`, `durationMs`, `restMs` all exercised).

### wiggle (`src/styles/wiggle-loader.js`)
- **Start/End:** One-shot decaying rotation, deterministic sine-based keyframes (lines 60-73), explicitly forces the final frame toward 0 via the decay math reaching its minimum at `t=1` (not hard-pinned to exactly 0deg the way `shake` hard-pins its last frame to `(0,0,0deg)` — worth checking: at `t=1`, `damp = 1 - decay*0.75`, and `angle = sin(cycles*2π)*amp*damp`; for `cycles=2.5` (default), `sin(2.5*2π) = sin(5π) = 0` exactly, so the default case does land on 0deg, but a caller-supplied non-half-integer `cycles` value would NOT land on exactly 0deg at the end, leaving a small residual rotation after `stop()`'s `el.style.transform = ""` reset masks it anyway — so in practice this is harmless because `stop()`'s cleanup always resets the transform regardless, but the keyframe math alone does not guarantee a clean return to rest the way `shake`'s explicit `i === steps` branch does.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-21) explicitly contrasting itself with `shake` ("says no" vs. "says over here") — a good sibling cross-reference. Autostarts by default (`autoStart !== false`, line 48; called at line 96) — consistent with `shake`, inconsistent with `pop`/`flash` (see `shake`'s finding).
- **Improvements:**
  1. Mirror `shake-loader.js`'s explicit final-frame pin (force `angle = 0` when `i === steps`) rather than relying on the sine function's value at `t=1` happening to be zero for the default `cycles` — currently correct only by coincidence of the default value, not by construction.
  2. Same `autoStart` family inconsistency as `shake`/`pop`/`flash` — see that finding.
- **Gaps:** No demo exercises `decay`, `cycles`, or `restMs` explicitly (both demos — "Wiggle" in components-2.js and the bell-tile scene — only set `variant`/`durationMs`/`restMs` at default-adjacent values), so the non-default-landing-angle edge case noted above has no visual regression coverage.

### flash (`src/styles/flash-loader.js`)
- **Start/End:** One-shot `filter: brightness()` pulse, fast rise/slow decay (peak at `offset: 0.3`, line 57) matching the doc comment's stated intent exactly. Reduced motion checked once (line 43-44); `play()` is a no-op under it (line 51) — correctly leaves confirmation to the caller's own state styles, same contract as `pop`. `stop()` (lines 69-74) cancels the animation and explicitly resets `el.style.filter = ""` — correct, since WAAPI's `cancel()` would otherwise leave the filter at its last computed value.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-23) that explicitly positions flash between pop ("too much") and fade ("too little") — a clear, specific rationale. No `autoStart` option, same as `pop` — consistent with `pop`, inconsistent with `shake`/`wiggle` (see `shake`'s finding, which applies identically here).
- **Improvements:**
  1. Same `autoStart` family inconsistency as `shake`/`pop`/`wiggle` — resolve once, across all four files.
  2. `filter: brightness()` is a GPU-compositable property in most browsers but is not on the same allowed list as `transform`/`opacity` that this repo's own performance rule calls out ("animate transform/opacity only") — `flash` is the one style in this entire group (and likely the library) that animates `filter`, which is a deliberate, reasonable exception for a brightness pulse (there's no `transform`/`opacity` equivalent for "the pixels got brighter"), but it's not acknowledged anywhere in the doc comment as a conscious exception to that house rule, which a future contributor or linter might otherwise flag as a mistake.
- **Gaps:** None relative to its own demo ("Flash": `intensity`, `durationMs`, `restMs` all exercised).

---

## overlays — Overlays

### modal (`src/styles/modal-loader.js`)
- **Start/End:** Clear defined end states both ways: `open()` leaves `is-active`/`tl-open` with the frame fully traced and the close icon drawn; `close()` reverses and removes `is-active` after `durationMs` (line 220-222). Reduced motion (checked once at creation, line 133-134) collapses `open()`/`close()` to a straight class toggle with no animation (lines 181, 215-218). `destroy()` (242-254) cancels all tracked WAAPI anims, destroys the focus trap and dismissable handler, removes the backdrop/svg/close button it injected, and restores `position`/`zIndex` — fully clean.
- **Grouping:** Correct fit for "overlays."
- **Consistency:** Vanilla ES5 IIFE, window-global, matches sibling pattern. CSS (`modal.css`) uses only tokens (`--tl-stage`, `--tl-shadow-*` via `color-mix`, `--tl-accent`, `--tl-ease-out`) — no ad-hoc hex. Uses `--tl-shadow-*`? Actually `orbit-loader-modal-host`/backdrop have no box-shadow of their own (the panel's shadow is presumably the consumer's), so there's nothing ad hoc to flag. Doc comment at top explains *why* (the border-trace as "assembled" vs "appeared", lines 8-11). Gap: `el` (the dialog panel) never gets `role="dialog"` / `aria-modal="true"` / `aria-labelledby` — every other true dialog in this group (command's panel, coachmark, floatingpanel) sets `role="dialog"`; modal is the most dialog-like of all of them and is missing it.
- **Improvements:**
  1. Add `role="dialog"` and `aria-modal="true"` to `el` in `create()` (and remove them in `destroy()`), matching `command-loader.js` line 88-89 and `coachmark-loader.js` line 30-31.
  2. `measureFrame()` (149-169) runs only at `open()` time; if the panel is resized while open (e.g. responsive reflow, content growing) the traced frame goes stale. Not currently exercised by any demo, but worth a resize listener or at least a documented limitation.
  3. The close button's two `<path>` elements are created but never given `stroke-dasharray`/`opacity` initial state outside of `open()` — if `open()` is called a second time after a `close()` (same instance, real usage, not just the demo loop) the X animates again from `xLen` correctly, but if a consumer calls `close()` then inspects the icon before the next `open()`, the X paths still show at full opacity (`fill: "forwards"` leaves them drawn) with no visual bug but also no way to reset without destroying — minor, likely fine in practice.
- **Gaps:** None relative to siblings beyond the ARIA gap above; it is otherwise the most complete style in the group (focus trap, Escape/outside-click dismissal, full WAAPI cleanup).

### drawer (`src/styles/drawer-loader.js`)
- **Start/End:** `open()`/`close()` have clear end states (slide + edge draw, lines 151-186; slide out + edge retract + handle teardown, 188-216). Reduced motion checked once at creation (120-121) and both `open()`/`close()` snap with no animation (165, 194-198). `destroy()` (242-253) cancels all pushed anims, destroys the trap, removes backdrop/handle/svg, resets `transform`/`zIndex` — clean.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE pattern matches. CSS uses only tokens (`--tl-ease-inout`, `color-mix(... var(--tl-stage) ...)`). Doc comment explains *why* (edge draws toward the content so "the eye rides the reveal," lines 1-5). Gap: no `role="dialog"`/`aria-modal` on the panel (`el`) at all — modal sets none either (see above) but drawer additionally has **no Escape-to-close**. Unlike modal (line 145-147) and contextmenu (113-117), drawer never calls `TraceLoopInternals.dismissable` and has no own keydown listener, so there is no keyboard way to close it short of calling `.close()`/`.toggle()` from outside or clicking the backdrop (backdrop has `pointer-events` but, checking the JS, **no click listener is attached to the backdrop at all** — unlike modal's backdrop at line 82-84). The backdrop only dims; it does not dismiss.
- **Improvements:**
  1. Add an outside/backdrop click → `close()` listener, same as `modal-loader.js` lines 82-84.
  2. Wire `TraceLoopInternals.dismissable` (or a local Escape listener) for Escape-to-close, matching modal and contextmenu.
  3. Add `role="dialog"` + `aria-label` (or `aria-labelledby`) to the panel, and move focus into it on open (drawer calls `trapFocus` but never moves initial focus — `trapFocus` presumably handles focus containment but the first focusable element should receive focus the way `command-loader.js` focuses its input, line 263).
- **Gaps:** Side `'right'` and the bottom-sheet (`side: 'bottom'`, with its grab handle) are implemented in source but neither is demoed anywhere in `animations/*.js` — both `components.js:287` and `scenes.js:328`/`351` use `side: "left"` only (confirmed via grep across all four drawer configs). The grab-handle code path (`withHandle`, lines 102-117, 174-184) has no demo coverage at all.

### tooltip (`src/styles/tooltip-loader.js`)
- **Start/End:** `show()`/`hide()` are a clean scale+fade pair with intentional show/hide asymmetry (show `durationMs`, hide `0.6×durationMs`, lines 187-221) — well-reasoned per the doc comment. Reduced motion checked once at creation (118-119); `show()` places the bubble with no animation when reduced (returns right after `place()`, line 181), `hide()` cancels any in-flight anim and removes the shown class immediately (207-210). `destroy()` (256-268) stops the demo timer, cancels tracked anims, removes all four event listeners, clears `aria-describedby`, removes the bubble, restores forced position — thorough.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE, matches siblings. CSS uses tokens (`--tl-tooltip-bg`, `--tl-tooltip-fg`, `--tl-shadow-soft`, `--tl-border-hi`). One quirk: `bubbleBg` (lines 102-104) builds a `linear-gradient(0deg, color2e, color2e), var(...)` string from the raw `color` option concatenated with the hex alpha suffix `"2e"` — this only works if `color` is a 6-digit hex (e.g. `"#989795"` → `"#989795" + "2e"`); passing an `rgb()`/named color/CSS var breaks silently. Doc comment present and good (explains the hide-faster-than-show asymmetry and the a11y contract). ARIA: real `role="tooltip"` + `aria-describedby`, hover **and** focus wiring (232-236) — the strongest a11y story in the group.
- **Improvements:**
  1. Guard the `color` string concatenation (line 102-104) against non-hex values, or document the hex-only constraint in the option's doc comment (currently undocumented).
  2. `content` as an HTML string is mounted via `<template>` (87-98) but there's no corresponding demo in `animations/*.js` exercising rich content — only the plain `label` path is demoed (`components.js:106`), so the `tl-rich` CSS class (tooltip.css:24-29) is untested by any config.
  3. Minor: `el.addEventListener("focus", onEnter, true)` uses capture-phase focus/blur (lines 234-235) instead of the simpler `focusin`/`focusout`, which is fine but inconsistent with no other style in the group needing this trick — worth a one-line comment on why capture is required (focus/blur don't bubble).
- **Gaps:** None significant; this is the most accessible style in the group.

### toggletip (`src/styles/toggletip-loader.js`)
- **Start/End:** `show()`/`hide()` toggle `hidden` and animate opacity/transform (52-75); reduced motion is checked **inside `show()`, on every call** (line 57) rather than once at creation like every other style in this group (modal 133-134, drawer 120-121, tooltip 118-119, dropdown 131-132, command 116-117) — a live, per-call `matchMedia` check instead of the established once-at-creation pattern. `destroy()` (106-118) calls `hide()`, removes all three listeners, removes the bubble, and strips every attribute it added — clean.
- **Grouping:** Correct fit (explicitly contrasted with TooltipLoader in its own doc comment, lines 2-4).
- **Consistency:** ES5 IIFE matches. CSS uses only tokens (`--tl-muted`, `--tl-card`, `--tl-border`, `--tl-shadow-pop`). Doc comment is short but states the *why* (hover tooltips are unreachable by touch/keyboard, lines 2-4). `bubble.innerHTML = content` (line 46) sets raw HTML from the `content` option with no sanitization and no code comment warning against user-supplied input — `tooltip-loader.js` explicitly documents "Developer-provided markup only. ... never pass user input" for its own HTML-content path (line 89); toggletip takes the same kind of input (option doc says "text or HTML", line 14) without that warning.
- **Improvements:**
  1. Move the `prefers-reduced-motion` check to creation time (a `var reducedMotion = ...` near the top of `create()`), matching every sibling, instead of re-querying `matchMedia` inside `show()` on every open.
  2. Add the same "developer-provided markup only, never pass user input" comment that `tooltip-loader.js` carries (line 89), since `innerHTML` is being set directly from the `content` option.
  3. The icon SVG string template (lines 37-39) is inlined into `innerHTML` — fine for a fixed glyph, but if `icon` ever becomes more than a boolean this will need the same `<template>`-mount pattern tooltip/popover use for untrusted content.
- **Gaps:** None relative to siblings beyond the above.

### popover (`src/styles/popover-loader.js`)
- **Start/End:** `show()`/`hide()` (51-90) are a scale+fade pair with cancel-in-flight guards (`openAnim`/`closeAnim`), a defined end state (`panel.hidden` toggled), and viewport-aware flip logic (59-68). No `reducedMotion` check anywhere in the file — WAAPI `panel.animate(...)` always runs regardless of the user's motion preference. Every other style in this group checks `prefers-reduced-motion` at least once; popover does not check it at all. `destroy()` (121-130) calls `hide()`, removes the one document listener, removes the panel, strips attributes — otherwise clean, though if `hide()`'s 130ms close animation is still in flight when `destroy()` runs, `closeAnim` is left dangling (never cancelled) since `destroy()` doesn't cancel `openAnim`/`closeAnim` directly.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE matches. CSS uses only tokens (`--tl-border`, `--tl-card`, `--tl-shadow-pop`). Doc comment states the *why* (takes focus unlike toggletip, lines 2-5). ARIA: `role="dialog"` on the panel, `aria-expanded`/`aria-haspopup="dialog"` on the trigger, focus moves to the first focusable child on open (line 73-74) and back to the trigger... actually **it does not return focus to the trigger on close** — `hide()` (78-90) never calls `el.focus()`, unlike toggletip (`hide()` is called from `onKey`'s Escape branch, which itself calls `el.focus()` at line 86, but a close via outside-click or trigger-click gets no focus return) and unlike command (`close()` always calls `trigger.focus()`, line 283).
- **Improvements:**
  1. Add a `reducedMotion` check (once, at creation) that skips the `panel.animate(...)` calls in `show()`/`hide()`, matching every sibling style.
  2. Return focus to `el` (the trigger) at the end of `hide()`, not only on the Escape keyboard path, so outside-click and re-click closes also restore focus predictably (command-loader's unconditional `trigger.focus()` on every `close()` is the right model).
  3. Cancel `openAnim`/`closeAnim` explicitly inside `destroy()` rather than relying on `hide()`'s own cancellation, since `destroy()` can be called mid-animation.
- **Gaps:** No Escape dismissal check against `reducedMotion` is needed here since there's no motion check at all (see above) — that is the gap itself, not a separate one.

### contextmenu (`src/styles/contextmenu-loader.js`)
- **Start/End:** `openAt()`/`close()` (88-136) have clear end states; the WAAPI `menu.animate(...)` (103-107) runs only when `!reducedMotion`, checked once at creation (51-52) — correct. `destroy()` (199-207) calls `close()`, removes both DOM listeners it owns (`triggerEvent`, `keydown`), removes the menu, resets classes/position — clean. One gap: when `TraceLoopInternals.dismissable` is unavailable, the fallback path adds `doc.addEventListener("pointerdown", onOutside, true)` and `keydown` listeners inside `openAt()` (119-121) but never removes the `global.addEventListener("blur", close)` added at line 122 if `close()` was never called before `destroy()` runs while closed — minor, since `close()` is always called first.
- **Grouping:** Correct fit — the doc comment (10-14) explicitly argues why it isn't a Dropdown variant.
- **Consistency:** ES5 IIFE matches. CSS uses only tokens (`--tl-raised`, `--tl-border`, `--tl-shadow-pop`, `--tl-secondary`/`--tl-danger-text`). Doc comment is strong (states the *why* for a separate style, 10-14). ARIA: `role="menu"` + `aria-label`, each row `role="menuitem"`, full roving-focus arrow/Home/End support (150-165) — good. Gap: closing the menu (via Escape, outside click, or selection) never returns focus to the element that opened it (no `el.focus()` or focus restoration anywhere in `close()`, lines 125-136) — contextmenu is the one style in the group most likely to be triggered by a real right-click (pointer-initiated) so this matters less than for popover/command, but when opened via the keyboard context-menu key (`onMenuKey`, 173-181) losing focus back to the triggering element is a real a11y regression.
- **Improvements:**
  1. In `close()`, restore focus to whatever element had focus before `openAt()` was called (store it in `openAt()`), especially for the keyboard-triggered path (`onMenuKey`).
  2. The fallback (non-`TraceLoopInternals`) outside/Escape listeners (119-121) and the `dismissable`-provided ones do the same job through two different code paths — worth collapsing into one always-used local implementation to reduce the surface that can silently diverge if `TraceLoopInternals` changes shape.
- **Gaps:** None relative to siblings beyond the focus-return issue above.

### dropdown (`src/styles/dropdown-loader.js`)
- **Start/End:** `open()`/`close()` (165-244) have clear end states (border trace + staggered rows in; opacity/trace fade on close). Reduced motion checked once at creation (131-132) and both paths honor it (181-182 returns early for open motion only after layout is set; close at 237-240 skips straight to removing `tl-open`). `destroy()` (338-345) cancels all tracked anims, removes `panel`/`trigger` from the DOM, restores forced position — clean for what it owns.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE matches. **CSS consistency is good** (`dropdown.css` uses only tokens: `--tl-raised`, `--tl-border`, `--tl-shadow-pop`, `--tl-ease-out`). Doc comment is strong. ARIA: trigger has `aria-haspopup="listbox"`/`aria-expanded`, rows have `role="option"`/`aria-selected`, panel has `role="listbox"` — correct shape. **Major gap: no outside-click (or backdrop) dismissal at all.** Every other menu-shaped style in this group — popover (108-111), contextmenu (`dismissable`/fallback pointerdown, 113-121), toggletip (`doc.addEventListener("pointerdown", onDoc, true)`, 96) — closes when the user clicks elsewhere. Dropdown only closes via Escape (line 268, but **only while the trigger itself has keyboard focus**, since `onTriggerKey` is bound to `trigger`, line 279) or by calling `.close()`/`.toggle()` programmatically. Clicking anywhere outside the open panel leaves it open.
- **Improvements:**
  1. Add a document-level outside-pointerdown (or `TraceLoopInternals.dismissable`) listener that calls `close()`, matching contextmenu's pattern exactly (`contextmenu-loader.js` lines 113-121).
  2. Escape only works while `trigger` has focus (`onTriggerKey`, bound only to `trigger`, line 279); once a row has notional "active" state the actual DOM focus never leaves the trigger (by design, per the comment at 246-249), so this should already work — but there is no listener for Escape when focus is *outside* the component entirely (e.g. user tabbed to a different control while the menu was left open by a bug) — add a global/document Escape fallback.
  3. `select()`'s guard comment (284-285) says "a closed menu has no rows to select," but `select()` is a public returned method (`value: value` etc., line 359) — a consumer calling `dd.select(i)` directly without first calling `open()` silently no-ops with no error/warning, which could confuse integrators; consider auto-opening or logging in dev.
- **Gaps:** Outside-click dismissal (above) is the standout gap — every sibling menu/panel style has it and dropdown doesn't.

### command (`src/styles/command-loader.js`)
- **Start/End:** `open()`/`close()` (253-284) have clear end states (backdrop+panel classes, border trace, focus into input on open, focus back to trigger on close). Reduced motion checked once at creation (116-117); `open()` returns before the WAAPI trace animation when reduced (264), `close()` has no animation to skip either way. `destroy()` (353-366) cancels every tracked anim, removes the `keydown` listener (and the document ⌘K listener if present), removes backdrop/panel/trigger, restores color/position — clean.
- **Grouping:** Correct fit.
- **Consistency:** ES5 IIFE matches. **CSS consistency fails the token rule.** `command.css` uses ad-hoc `rgba(...)` values throughout instead of the design tokens every sibling file uses: `rgba(128, 128, 128, 0.4)` (trigger border, line 9; kbd border, line 24; panel border, line 52; input border-bottom at `rgba(128, 128, 128, 0.25)`, line 73; hint border, line 115), `rgba(0, 0, 0, 0.45)` for the backdrop (line 34), and `rgba(128, 128, 128, 0.12)`/`0.16` for row hover/active (97-98). None of these reference `--tl-border`, `--tl-stage`, `--tl-raised-hi`, etc., even though equivalent tokens exist and every other overlay stylesheet (modal, drawer, dropdown, tooltip, contextmenu) uses them. This is the clearest token violation in the group. Doc comment is strong and accurate about the a11y contract (24-28) — and the implementation backs it up: `role="dialog"` + `aria-modal="true"` on the panel, real listbox semantics (`aria-autocomplete`, `aria-controls`, `aria-activedescendant`), focus into input on open, focus back to trigger on close, Escape always works. However: **the backdrop has no click-to-close handler** (created at line 83-85, appended at 112, but never given a listener) — unlike modal's backdrop (`modal-loader.js` 82-84) — so clicking the dimmed area behind the palette does nothing. There is also **no focus trap**: Tab inside the open panel is not constrained to the input/list, unlike modal and drawer which call `TraceLoopInternals.trapFocus`.
- **Improvements:**
  1. Replace every ad-hoc `rgba(128, 128, 128, ...)`/`rgba(0, 0, 0, 0.45)` in `command.css` with the matching tokens (`--tl-border`/`--tl-border-hi` for the 1px borders, `--tl-stage` via `color-mix` for the backdrop as modal.css does at line 7, `--tl-raised-hi`/`--tl-accent-soft` for row hover/active).
  2. Add a click listener on `backdrop` that calls `close()`, matching `modal-loader.js` lines 82-84.
  3. Wire `TraceLoopInternals.trapFocus(panel)` on open / destroy on close, matching modal and drawer, so Tab can't escape the palette while it's open.
- **Gaps:** Token-compliance and backdrop-dismissal and focus-trap are all gaps relative to the modal sibling this style is clearly modeled after (shared border-trace, backdrop, focus-return pattern).

### coachmark (`src/styles/coachmark-loader.js`)
- **Start/End:** `show()`/`finish()`/`advance()`/`retreat()` (96-121) have clear end states; the only "animation" is a plain CSS `@keyframes tcm-fade` entrance (coachmark.css 8, 13) with a `prefers-reduced-motion` media override that disables it (coachmark.css 64-66) — correctly handled in CSS rather than JS, consistent with the rest of the file having no JS-side `matchMedia` check (none needed since there's no WAAPI here). `destroy()` (141-150) removes the resize listener, clears all children, strips classes/attributes/clip-path — clean, though it does not remove the `keydown` listener added at line 126 (only removable by removing the element's children, which doesn't detach a listener bound to `el` itself — this is a real leak: `el.addEventListener("keydown", ...)` at line 126 is never paired with a `removeEventListener` in `destroy()`).
- **Grouping:** Correct fit (explicitly an "overlay," per its own `aria-modal="true"`, line 31).
- **Consistency:** ES5 IIFE matches. **CSS token violation:** `coachmark.css` line 7 uses `background: rgba(10, 10, 9, 0.72)` for the dimmed overlay instead of the token pattern every sibling backdrop uses (`color-mix(in srgb, var(--tl-stage) 72%, transparent)` — see `modal.css` line 7, `drawer.css` line 9, both at the same 72% figure, suggesting this was meant to match but was hand-typed instead of using the token). Doc comment states the *why* (clip-path hole, not a DOM copy, lines 2-4). ARIA: `role="dialog"` + `aria-modal="true"` + `aria-label` — good, but there is **no focus trap** (Tab can leave the dialog into the rest of the page even though `aria-modal="true"` claims otherwise) and **no initial-focus-into-overlay beyond the Next button** (`next.focus()` at line 101 is fine as a starting point, but nothing prevents Tab from walking out to page content behind the spotlight).
- **Improvements:**
  1. Fix the `destroy()` leak: add `el.removeEventListener("keydown", <handler>)` — currently the keydown handler is an inline anonymous function (line 126) with no reference kept, so it cannot even be removed without first refactoring it to a named function. Name it and remove it in `destroy()`.
  2. Replace `rgba(10, 10, 9, 0.72)` (coachmark.css:7) with `color-mix(in srgb, var(--tl-stage) 72%, transparent)` to match modal/drawer and stay token-driven.
  3. Add `TraceLoopInternals.trapFocus(el)` on `show()` / destroy on `finish()`/`destroy()`, since `aria-modal="true"` is asserted but not enforced.
- **Gaps:** Focus trap and the keydown-listener leak are the two concrete gaps against its closest siblings (modal, drawer, command) which all trap focus.

### cookiebar (`src/styles/cookiebar-loader.js`)
- **Start/End:** `show()`/`hide()` (60-61) are a plain class toggle; the actual motion (`transform: translateY(10px)` → none, opacity 0→1) lives entirely in CSS (`cookiebar.css` 12-19) with a `prefers-reduced-motion` override at lines 44-46 that keeps opacity-only — correctly handled, no JS motion to gate. `destroy()` (72-78) clears children, removes classes/attributes/role — clean; there's nothing to cancel since there's no WAAPI/rAF/timer in this file at all.
- **Grouping:** Borderline. The taxonomy note for "overlays" is "anything that sits on top of the page" (`catalog/groups.js` line 100), which a fixed consent bar does satisfy, but functionally cookiebar has far more in common with the "feedback" group's `banner`/`toast` (persistent or dismissible messaging bars, no focus trap, no Escape, no anchor) than with the floating/anchored, pointer- or keyboard-driven overlays around it (modal, dropdown, popover, command, contextmenu) which all take and manage focus. `catalog/groups.js` line 94 already lists `banner` under "feedback" ("progress, confirmation and state") — cookiebar is a close cousin of banner, not of modal/dropdown. Worth a second look at whether it belongs in "feedback" instead; not re-filing it without broader buy-in since the taxonomy's own note technically covers it.
- **Consistency:** ES5 IIFE matches. CSS uses only tokens (`--tl-border`, `--tl-card`, `--tl-shadow-pop`, `--tl-accent`). Doc comment states the *why* well (equal-weight Accept/Decline, lines 2-4). One real CSS bug: `.tcb-btn:hover { background: var(--tl-raised); }` (cookiebar.css line 40) is a no-op — `.tcb-btn`'s own base `background` (line 34) is already `var(--tl-raised)`, so the `:hover` rule changes nothing. No `role`/ARIA issue: `role="region"` + `aria-label="Cookie consent"` is appropriate for a non-modal bar.
- **Improvements:**
  1. Fix the dead hover rule (cookiebar.css:40) — give `.tcb-btn:hover` an actual different value (e.g. `var(--tl-raised-hi)`, which is exactly what it's for) so hover gives feedback.
  2. Reconsider the group placement against `banner` (see Grouping) — if a decision is made, document it in `catalog/groups.js`'s note rather than leaving the ambiguity implicit.
  3. No Escape-to-dismiss exists, which is appropriate for a non-modal consent bar — but there's also no persistence/storage guidance in the doc comment (every real cookie-consent integration needs to not re-show after a choice); worth a one-line usage note since this is the one component in the group with a strong "don't re-ask" product requirement that the current doc comment doesn't mention at all.
- **Gaps:** None structurally; the hover bug and grouping ambiguity above are the two findings.

### floatingpanel (`src/styles/floatingpanel-loader.js`)
- **Start/End:** `close()` (119-125) has a clear end state (scale+fade out, then `teardown()` removes the DOM and calls `onClose`), gated by `reducedMotion` checked once at creation (27-28) — when reduced, it tears down immediately with no animation (line 120). There is no `open()`/entrance animation at all — the panel simply exists once `create()` runs (`apply()` is called synchronously at line 78) with no fade/scale-in, unlike every triggered sibling in this group (modal, drawer, dropdown, command all animate an entrance). `destroy()` (132-134) only removes the panel from the DOM; it does **not** remove the `pointerdown`/`pointermove`/`pointerup`/`pointercancel` listeners on `bar`/`panel` (83-101) or the `keydown` listener on `bar` (105-117) — since the whole `panel` element is removed from the DOM, the listeners become unreachable garbage with it, so this isn't a live leak, but it's inconsistent with every sibling's explicit listener teardown (e.g. tooltip's four explicit `removeEventListener` calls, lines 260-264).
- **Grouping:** Reasonable fit per the taxonomy note ("sits on top of the page") — it is a floating, draggable surface over content, closer to command/modal than to a card.
- **Consistency:** ES5 IIFE matches. CSS uses only tokens (`--tl-raised`, `--tl-border`, `--tl-shadow-pop`, `--tl-sunken`, `--tl-muted`, `--tl-light`). Doc comment states the *why* well (owns position, caller owns content, lines 2-5). **Icon rule violation:** the close button renders `closeBtn.textContent = "×"` (line 50) — a Unicode glyph used as an icon, which the project's own binding rule says is never allowed ("No emoji or unicode glyphs as icons or decoration — inline SVG stroke paths only"; every sibling close affordance in this group uses real SVG — modal's close button is explicitly Lucide `x` geometry via two `<path>`s, `modal-loader.js` 117-128). This is the one concrete rule violation in the group. ARIA: `role="dialog"` + `aria-label` on the panel — fine, but there is no focus trap and Escape only works while the title bar (`bar`) itself has keyboard focus (105-117), not while focus is inside `body`'s injected content, and initial focus on creation is never set (no `.focus()` call anywhere), unlike command/coachmark which focus their primary control on open.
- **Improvements:**
  1. Replace the `"×"` text glyph (line 50) with the same Lucide `x` SVG geometry `modal-loader.js` already uses (117-128) — this is a direct rule violation, not a style opinion.
  2. Add an entrance animation (fade/scale-in) consistent with every other triggered overlay in the group, or explicitly document in the doc comment why this one is instant (e.g. "panels are typically created already-visible, not triggered open/closed like a dialog").
  3. Move the Escape handler from `bar`'s `keydown` (105-117) to the whole `panel`, so Escape closes the panel regardless of which descendant (bar or body content) currently has focus — matching coachmark/command, which both close on Escape regardless of focus location within the dialog.
- **Gaps:** SVG-icon-rule violation (above) and the lack of an entrance transition and body-wide Escape handling are the concrete gaps against its siblings.

---

## cards — Cards & Containers

### accordion (`src/styles/accordion-loader.js`)
- **Start/End:** Clear end states for open/close (height snaps to measured value or `closedHeight`). `startOpen` gives a defined rest state. Gap: `reducedMotion` (checked once, line 99-100) only cancels the **edge draw** (`drawEdge` returns `null` early, line 125) — the panel's `height` CSS transition (`el.style.transition = "height " + durationMs + ...`, line 66) is set unconditionally and is never disabled for reduced motion, and `accordion.css` has no `@media (prefers-reduced-motion: reduce)` block at all. So a reduced-motion user still watches a 420ms height animation, just without the edge line. `destroy()` (lines 206-212) cancels the in-flight WAAPI anim, removes the SVG and chevron, and restores `position` — complete.
- **Grouping:** Fits "cards" — a container that answers the pointer (click/toggle).
- **Consistency:** ES5 IIFE, window-global, correct. CSS uses no ad-hoc hex and no elevation shadow (none needed for a flush accordion). No hover-scale. Doc comment at top explains why (edge-draw vs jump-to-end). Options (`durationMs`, `restMs`, `color`, `autoStart`) are consistent with sibling triggered styles (speeddial, flip).
- **Improvements:**
  1. Gate the `height` transition on `reducedMotion` (e.g. skip setting `el.style.transition` or add `transition: none` under the media query in `accordion.css`) so reduced-motion truly snaps, per the project's "static first frame" rule.
  2. `measureEdge()` is called on every `open()`/`close()`, forcing a layout read each toggle; for a FAQ list with many items this could be batched/cached since `closedHeight` and the panel's natural height rarely change between toggles.
- **Gaps:** None relative to siblings; `isOpen()`/`isRunning()` cover the expected inspection API.

### split (`src/styles/split-loader.js`)
- **Start/End:** Not animation-driven (drag/keyboard only); correctly reports `isRunning: () => dragging` — truthful, no loop/jump concerns. No `prefers-reduced-motion` check needed since nothing autoplays; appropriate. `destroy()` (lines 140-153) removes all five listeners, the divider node, resets classes and custom properties — complete.
- **Grouping:** Fits "cards" (a container responding to the pointer/drag), though it reads closer to a layout/control primitive than a "card." Acceptable as-is; no stronger alternative group exists (not a `controls` value-picker, not an `overlay`).
- **Consistency:** ES5 IIFE, correct. `split.css` divider uses `border-radius: 3px` (line 25) — not on the project's radius scale (8 surface / 6 control / 4 chip / 99-999 pill, per `scripts/check-radius.js`'s own documented scale). `scripts/check-radius.js` only scans `animations/*.js` inline/box radii, not `src/css/*.css`, so this drift in the component's own stylesheet is invisible to the gate. Uses `var(--tl-border)`, `var(--tl-accent)` tokens correctly; no ad-hoc hex. No shadow/hover-scale issues. Good doc comment (explains the `role="separator"` choice).
- **Improvements:**
  1. Change `.tsplit-divider` `border-radius` from `3px` to `4px` (chip-scale, closest fit for a thin draggable control) to match the documented two-scale system.
  2. `onMove` computes `getBoundingClientRect()` on every pointermove with no coalesced-event handling (unlike `dock-loader.js`'s `getCoalescedEvents` use) — for a drag-heavy control this is an easy, consistent perf win already proven in a sibling.
- **Gaps:** No `onChange`-adjacent `onDragEnd` callback — siblings like `swipe` fire `onAction` only at commit; split only fires `onChange` continuously during drag, never a "drag finished" signal, which a consumer persisting layout would want.

### dock (`src/styles/dock-loader.js`)
- **Start/End:** Loop-free: scale is computed live from pointer position and resets to `base` on `pointerleave` (`onLeave`, lines 104-107) — clean, no seam. `reducedMotion` checked once (lines 39-40) and `onMove`/`onLeave` both no-op when set (lines 93, 105), with `tdock-no-anim` also disabling the CSS transition and forcing `transform: none !important` (dock.css lines 18-24) — thorough. No `destroy()` leak: listeners removed, inline styles cleared (lines 121-131).
- **Grouping:** Borderline. The group's own note is "containers that answer the pointer," which dock satisfies, but a macOS-style dock is conventionally a *navigation* affordance (an app/icon launcher) rather than a content container. Could arguably sit in "nav" instead; "cards" is defensible but not the strongest fit.
- **Consistency:** ES5 IIFE, correct. CSS transition-only transform, no ad-hoc hex, no shadow needed, no hover-scale (the magnify is proximity-based, not a hover pseudo-class, and is the documented exception to "no hover-scale" — explicitly called out in the file's own doc comment, lines 10-13). Good doc comment.
- **Improvements:**
  1. `isRunning()` always returns `frames.length > 0` (line 119) but `frames` is declared (line 44) and never pushed to anywhere in the file — it's dead state. Either wire it up or simplify to `isActive()`'s logic; right now `isRunning()` is unconditionally `false`, which is misleading dead code.
  2. `measure()` runs on every `pointerenter` (line 109) — fine for a static dock, but if items can reflow (e.g. responsive layout) there's no `resize`-triggered re-measure like `cellglide` and `sharedtooltip`'s siblings don't have either; still, add a documented caveat or a `reset()`-on-resize pattern for parity.
- **Gaps:** `isRunning` is unused dead code (see above) — the project's own CLAUDE.md rule against "dead code" applies directly here.

### emptystate (`src/styles/emptystate-loader.js`)
- **Start/End:** One-shot icon draw with clear completion (`anim.onfinish` clears the handle, line 78); reduced motion (checked once, lines 27-28) skips `play()` entirely (line 70) leaving the path fully visible via its default stroke (no `stroke-dasharray` applied) — correct static end state. `destroy()` cancels any in-flight animation and clears all children (lines 87-91).
- **Grouping:** Fits "cards" — a container state.
- **Consistency:** ES5 IIFE, correct. CSS (`emptystate.css`) uses only `var(--tl-...)` tokens, no ad-hoc hex, no shadow/hover-scale. Good, purpose-driven doc comment.
- **Improvements:**
  1. `el.innerHTML = ""` (line 33) wipes any pre-existing content without warning — unlike `swipe-loader.js`, which explicitly moves the caller's existing children into `.tsw-content` before rebuilding. If a consumer mounts onto a non-empty element expecting their markup preserved, it silently disappears; document this destructive behavior in the options doc comment.
  2. `action.addEventListener` has no matching removal in `destroy()` — harmless since the whole button is removed via `el.firstChild` loop, but note the button is also never reachable from the returned API object (no `action:` key) despite `title`/`text` elements likewise not being exposed either — minor API-surface gap vs. `chat-loader.js`, which exposes its key nodes (`bubble`, `avatar`).
- **Gaps:** No `setTitle`/`setText`/`setAction` setters analogous to `chat-loader.js`'s `setText`/`setTime` or `blurup-loader.js`'s `setSrc` — a consumer that wants to recycle one empty-state element for different lists (a very plausible UI pattern) must destroy and recreate instead of updating in place.

### cellglide (`src/styles/cellglide-loader.js`)
- **Start/End:** Not a loop/one-shot animation in the traditional sense; the glide is a CSS-transitioned highlight driven by `place()`. No reduced-motion JS check at all (relies solely on `cellglide.css`'s `@media (prefers-reduced-motion: reduce) { .tcg-ink { transition: none; } }`, lines 29-31) — functionally fine (CSS alone fully collapses the motion) but inconsistent with most siblings (accordion, flip, chat, speeddial, blurup) which all check `prefers-reduced-motion` in JS too, even when CSS also handles it. `destroy()` removes the resize listener and clears content/classes/custom properties — complete.
- **Grouping:** Fits "cards" — a grid container that answers the pointer.
- **Consistency:** ES5 IIFE, correct. CSS uses `rgba(147, 146, 144, 0.16)` and `rgba(147, 146, 144, 0.34)` directly (lines 15-16) instead of a `var(--tl-...)` token — an ad-hoc color value the project's token-check (`scripts/check-tokens.js`) is meant to catch for "surfaces," though this is a semi-transparent overlay rather than a flat surface fill, which may be why it wasn't flagged. `border-radius: 7px` on `.tcg-ink`/`.tcg-cell` (lines 12, 29) again drifts from the 8/6/4/99/999 scale (closest: 8, surface). No hover-scale, no shadow misuse.
- **Improvements:**
  1. Replace the two `rgba(147, 146, 144, ...)` literals with a token (e.g. a `--tl-ink` or reuse `--tl-raised-hi` with opacity) so the highlight tracks theme changes instead of a hardcoded warm-gray.
  2. Change `border-radius: 7px` to `8px` to match the surface scale.
  3. `onKey`'s arrow-key math (`i - cols`, `i + cols`, lines 83-84) doesn't clamp to the current row for `ArrowLeft`/`ArrowRight` at grid edges — moving `ArrowRight` from the last cell of a row jumps to the first cell of the next row (standard grid-nav would stop at the row boundary, matching the `elasticstack` sibling's own left/right wrap behavior intentionally, but cellglide's wrap crosses rows unpredictably depending on total cell count vs. `columns`).
- **Gaps:** No `reducedMotion` JS branch for consistency with siblings, even though functionally covered by CSS — worth a one-line comment at minimum explaining the deliberate CSS-only approach so a future reader doesn't "fix" it as a bug.

### elasticstack (`src/styles/elasticstack-loader.js`)
- **Start/End:** CSS-transitioned `flex-grow` trade with no loop/seam concerns; `isRunning()` truthfully returns `false` (nothing animates independently). No JS reduced-motion check (same CSS-only pattern as cellglide) but `elasticstack.css`'s media query does cover it (see below for a defect in that block).
- **Grouping:** Fits "cards."
- **Consistency:** ES5 IIFE, correct, with a real XSS-safety `esc()` helper for user-supplied `title`/`text` (lines 26-30) — good practice other styles building HTML from options (e.g. `thread.append`) do not have. However `elasticstack.css` has a genuine code-quality defect: the comment `/* A panel header that runs out of room ends in an ellipsis, not mid-letter (the audit measured 26px of it missing). */` is pasted verbatim **three times** (on `.tse-text`, `.tse-panel.is-active .tse-text`, and inside the `@media (prefers-reduced-motion: reduce)` block), each time followed by a redundant restatement of `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;` that was already declared on `.tse-text` moments earlier. The reduced-motion block in particular only needs `transition: none` — the triplicated ellipsis properties there do nothing new. `border-radius: 9px` on `.tse-panel` (line 20) again drifts from the 8px surface scale.
- **Improvements:**
  1. Delete the two redundant copies of the ellipsis comment/properties and keep the single declaration on `.tse-text`; the reduced-motion block should only contain `transition: none`. This is the clearest "AI-slop" style defect found in the group — duplicated code with a comment restating itself three times, directly against the project's own "no dead/duplicated code" rule.
  2. Change `border-radius: 9px` to `8px`.
- **Gaps:** None relative to siblings in function; keyboard nav (`ArrowRight`/`ArrowLeft`, lines 72-73) wraps correctly within the row, unlike cellglide's cross-row jump noted above — worth porting that wrap logic back into cellglide for consistency.

### lift (`src/styles/lift-loader.js`)
- **Start/End:** Clean hover/focus in-out with `pointerenter/leave` and `focusin/out` paired symmetrically (lines 46-49); `reducedMotion` checked once and both `up()`/`down()` no-op the transform while still toggling the `is-lifted` class so the CSS shadow transition (a non-motion cue) still provides feedback (line 32-44, confirmed by `lift.css`'s comment "Reduced motion keeps the shadow"). `destroy()` fully restores the prior inline transform and removes all four listeners (lines 58-65).
- **Grouping:** Fits "cards" precisely — this is the canonical "pointer answers back" card interaction the group's note describes.
- **Consistency:** ES5 IIFE, correct. `lift.css` correctly uses `var(--tl-shadow-pop)` (line 10) — the one style in this group that visibly follows the elevation-token rule by the book. No hover-scale **by default** (`scale` option defaults to `1`, line 24, so `transform` has no `scale()` term unless a consumer opts in) — but the demo config (`animations/components.js:803`, "Card Lift") explicitly sets `scale: 1.012` on a plain content card, which *is* a hover-scale on a card. It is tiny (1.2%) and under the binding ≤8% ceiling for a "primary press affordance," but Card Lift is a hover card, not a FAB press — the demo therefore sits right at the edge of the "no hover-scale on cards" rule's stated exception, which is reserved for FAB triggers specifically.
- **Improvements:**
  1. Drop `scale: 1.012` from the "Card Lift" demo config (`animations/components.js` line 803) or document in `lift-loader.js`'s own doc comment that `scale > 1` is discouraged on card content per the binding rule, reserving it for button/FAB consumers of `LiftLoader`.
  2. `lift.css`'s final two lines (`.tlift-no-anim { transition: box-shadow 180ms ease; }` followed immediately by an empty `.tlift-no-anim { }` rule, lines 15-16) is dead/duplicate CSS — the second empty block does nothing and should be deleted.
- **Gaps:** None relative to siblings.

### shimmer (`src/styles/shimmer-loader.js`)
- **Start/End:** Excellent one-shot/loop handling: `sweep()` plays once, `start()`/`stop()` manage the looping demo with a `gapMs` rest, and `reducedMotion` (checked once, lines 90-92) adds `t-shine-no-anim`, which `shimmer.css` uses to fully hide the band (`display: none`, line 36) — a true static end state, not just a paused animation. `destroy()` cancels the timer and animation, removes the band node, and restores `el.style.color` (lines 156-163) — complete and careful (even reversing the `surfaceIsLight` color-detection side effect).
- **Grouping:** Weak fit. The group's note is "containers that answer the pointer," but shimmer is explicitly an **autoplaying, pointer-independent** sweep (`autoStart` loop) used for badges/pills/skeletons — its own doc comment (lines 2-5) frames it against "a pulsing ring" as an alternative *loader* aesthetic, and the "loaders" group already contains the literal sibling concept `skeleton`. Shimmer reads as a strong candidate for "loaders," not "cards."
- **Consistency:** ES5 IIFE, correct. No ad-hoc hex in the shared CSS (`shimmer.css` uses `rgba(255,255,255,...)` for the band gradient, lines 17-24, which is deliberate per-surface compositing rather than a themed color — reasonable given the JS-side `surfaceIsLight()` adaptation, lines 63-78). No hover-scale, no elevation-shadow need. Exceptional doc comment explaining the *why* (band vs. ring silhouette argument).
- **Improvements:**
  1. Reconsider the group assignment: move `shimmer` to the "loaders" group (or add it there if a style may only have one group, confirm with `scripts/check-groups.js`'s one-group-per-style rule) since it functions and reads as a loading/attention loop, not a pointer-responsive container.
  2. `surfaceIsLight()` walks `node.parentNode` up to `document.body` on every `create()` call (lines 64-76) — fine at creation time, but if the component is reused inside a themed container that changes background after creation (e.g. a dark-mode toggle), the light/dark gradient choice goes stale with no re-check hook exposed.
- **Gaps:** No live theme-aware refresh method (see above) — `blurup-loader.js`'s simpler, hardcoded-white sweep has the opposite problem (never adapts at all); neither style's shimmer effect shares logic, which is architecturally correct per the "sibling module" rule but means the surface-detection logic in `shimmer-loader.js` isn't available to `blurup-loader.js`, which would benefit from it (see blurup's own Gaps).

### cornerbrackets (`src/styles/cornerbrackets-loader.js`)
- **Start/End:** Purely CSS-driven (`:hover`/`:focus-within`, `cornerbrackets.css` lines 32-33) with no JS animation to seam or leak; `isRunning()` truthfully returns `false`. No JS `prefers-reduced-motion` check, but the CSS media query (lines 36-38) narrows the transition list to `opacity` only, which still fades gently rather than fully snapping — a deliberate, reasonable reduced-motion compromise (width/height jump instantly since they're dropped from the transition list, opacity still eases) though it isn't a true "no motion at all" state.
- **Grouping:** Fits "cards" well — "the cheapest way to say this panel is the target" is exactly "a container that answers the pointer."
- **Consistency:** ES5 IIFE, correct. CSS uses `var(--tcb-color, var(--tl-accent))` — tokenized with a sensible fallback, no ad-hoc hex. No shadow, no hover-scale. Concise doc comment with rationale (dot + growing arm vs. border/glow).
- **Improvements:**
  1. The `destroy()` doesn't remove `--tcb-color` from the **CSS custom property on the corner spans** themselves (it's set on `el`, which is correctly cleaned up, lines 52-54) — this is fine; no actual bug, just noting it was checked.
  2. Consider documenting the `:focus-within` reduced-motion behavior explicitly in the top doc comment, since it's currently only inferable by reading the CSS — the project's "every file explains why" rule is satisfied for the JS but the CSS's reduced-motion tradeoff (opacity still eases) isn't explained anywhere.
- **Gaps:** None functionally; this is one of the cleanest, smallest styles in the group.

### blurup (`src/styles/blurup-loader.js`)
- **Start/End:** One-shot `reveal()` on `img load`, clear end state (`is-loaded` class, opacity/filter settled, lines 44-52); `error` event handled separately with its own end state (`is-error`). `reducedMotion` checked once; `reveal()` returns before the WAAPI blur-fade when set (line 48), and `blurup.css`'s media query also disables the CSS `::after` shimmer sweep and shortens the `tbu-img` transition (lines 37-40) — doubly covered, consistent with other well-handled styles. `destroy()` clears all children and removed properties (lines 73-79).
- **Grouping:** Weak fit, mirrors shimmer's issue in reverse: the group's note is "containers that answer the pointer," but `BlurUpLoader` responds to an **image load event**, not the pointer, and its entire subject is a picture. The "media" group ("pictures that respond to the pointer," with siblings `reveal`, `pixeldissolve`, `lightbox`) is a closer functional match even though blurup doesn't literally respond to the pointer either — but it is unambiguously about an image, which "media" is for and "cards" is not.
- **Consistency:** ES5 IIFE, correct. `blurup.css`'s `::after` shimmer sweep (lines 10-17) hardcodes `rgba(255, 255, 255, 0.06)` — only visible/correct on a dark placeholder background; on a light theme or light consumer background this sweep is invisible or wrong, unlike `shimmer-loader.js`'s sibling effect, which explicitly detects surface lightness (`surfaceIsLight()`) and flips its gradient and blend mode accordingly. `border-radius: 9px` (line 7) again drifts from the 8px surface scale. No hover-scale.
- **Improvements:**
  1. Either make the placeholder sweep theme-aware (duplicate `shimmer-loader.js`'s light/dark detection, since style modules intentionally don't share JS) or drop the white-only assumption from the doc comment so a consumer on a light page knows to override it.
  2. Change `border-radius: 9px` to `8px`.
  3. There is no `onError`/`onLoad` callback option — `setSrc()` lets a caller swap images, but there's no way to be notified when `reveal()`/error actually fires except polling `loaded()`; `chat-loader.js` and `speeddial-loader.js` both expose callback options (`onDone`, `onSelect`) for their terminal events, which blurup lacks.
- **Gaps:** No callback option (see Improvements #3) and no light-background-safe shimmer (see Improvements #1) relative to its closest conceptual sibling (`shimmer-loader.js`'s theme-aware sweep).

### swipe (`src/styles/swipe-loader.js`)
- **Start/End:** Clear committed/uncommitted end states (`setOffset` snaps fully open or back to `0` past the drag, `end()` lines 65-76); dragging is live pointer-tracked, no loop concerns. No JS `prefers-reduced-motion` check, but `swipe.css`'s media query removes the `.tsw-content` transition entirely under reduced motion (lines 36-38) — the drag itself is still pointer-driven 1:1 so this is adequate (there's no autoplay to collapse). `destroy()` resets transform/transition, clears children, removes classes/attribute (lines 93-99).
- **Grouping:** Fits "cards" well.
- **Consistency:** ES5 IIFE, correct. `swipe.css` border-radius `8px` on the container (line 7) correctly matches the surface scale — the one CSS file in this group whose radius is on-scale throughout. Uses `var(--tl-danger-deep)` for the action background with an explicit contrast-ratio comment (lines 20-21) — good, careful accessibility note. No hover-scale, no ad-hoc hex.
- **Improvements:**
  1. `content.addEventListener("pointerdown", ...)` guards against starting a drag from a button/link/input (`ev.target.closest("button, a, input")`, line 53) but doesn't release pointer capture or reset `dragging` if the pointer leaves the window entirely without a `pointerup`/`pointercancel` (e.g. an OS-level focus switch mid-drag) — a `pointerleave` fallback like `dock-loader.js` has for its own pointer tracking would harden this.
  2. `action.addEventListener("click", ...)` (lines 81-84) always swipes fully open and calls `onAction` even if the row is already closed and not mid-gesture — fine for a "click to archive" affordance, but there's no debounce against a double-click firing `onAction` twice.
- **Gaps:** No `direction: "both"` or multi-action variant (unlike some chat-app swipe patterns that reveal two actions, one per side) — acceptable scope-wise (YAGNI), just noting the single-action, single-direction ceiling.

### flip (`src/styles/flip-loader.js`)
- **Start/End:** Model example for this criterion: `play()` ends with `settled()`, which clears all inline styles so the element's own CSS takes back over (lines 128-137), and the overshoot (lines 106-115) is explicitly designed to avoid "stops dead." `reducedMotion` checked once; `play()` short-circuits straight to `settled()` (line 100) and `reset()` is a no-op when reduced (line 92) — both paths leave the element in its natural, final state with zero transform. `destroy()` cancels any in-flight animation and clears all inline styles/classes (lines 144-151).
- **Grouping:** Fits "cards" well — explicitly framed by its own doc comment as the entrance for "a card, avatar, or stat tile."
- **Consistency:** ES5 IIFE, correct. `flip.css` sets up 3D context only (`transform-style`, `backface-visibility`, `transform-origin`) with no colors/shadows/radii at all, so there's nothing to drift. No hover-scale (this is an entrance, not a hover state). The doc comment is the most thorough in the group, explicitly distinguishing this style from `swap-loader` and `route-loader`'s related-but-different transforms.
- **Improvements:**
  1. `DIRECTIONS` maps `up`/`down` to the same signs as `left`/`right` (`{ left: 1, right: -1, up: 1, down: -1 }`, line 29) but `axis` only toggles between `rotateY`/`rotateX` (line 58) — there's no validation that `direction: "up"` is paired with `axis: "x"` (using "up" with the default `axis: 'y'` silently reuses the `left`-equivalent rotation value). A console warning or doc clarification on valid `axis`/`direction` pairs would prevent a confusing silent misconfiguration.
  2. `onDone` fires once per `play()` (line 136) but there's no `onReset` counterpart for symmetry with `reset()` — minor, since `reset()` is synchronous and has no async completion to signal.
- **Gaps:** None significant; this is one of the most complete styles in the group.

### speeddial (`src/styles/speeddial-loader.js`)
- **Start/End:** `open()`/`close()` both have well-defined, reversed-stagger end states (lines 183-233); `reducedMotion` checked once and both snap instantly while still updating ARIA state correctly (lines 190, 209-213). `destroy()` is thorough: stops the demo loop, cancels all tracked animations via `cancelAnims()`, removes the global `keydown` listener, both DOM nodes, classes, and restores `color`/`position` (lines 272-281) — one of the most complete cleanups in the group.
- **Grouping:** Borderline, same shape of issue as sharedtooltip. A speed dial is fundamentally a **trigger + floating action menu**, which is exactly what the "overlays" group already holds (`dropdown`, `command`, `floatingpanel`, `popover`). "Cards & Containers" is a looser fit; the fanned action list isn't a "container that answers the pointer" so much as a transient menu that happens to be built from buttons.
- **Consistency:** ES5 IIFE, correct. `speeddial.css`'s `.tsd-trigger:hover { transform: scale(1.06); }` (line 24) is a hover-scale — but on a FAB-style trigger button, which is the documented, deliberate exception in the binding rule ("a small (≤8%) scale on a primary press affordance (FAB trigger) is allowed"); 6% is within the ≤8% ceiling, so this is compliant, not a violation. Elevation uses `var(--tl-shadow-soft)` on both the trigger (line 17) and the fanned-out action rows (line 55) — the trigger is correctly a "small control," but the fanned actions are a **floating overlay** once open, which per the three-token rule ("`--tl-shadow-pop` for floating overlays") arguably deserves `--tl-shadow-pop` rather than `--tl-shadow-soft`.
- **Improvements:**
  1. Change `.tsd-action`'s `box-shadow` from `var(--tl-shadow-soft)` to `var(--tl-shadow-pop)` since once open these rows are a floating menu over page content, not an inline small control.
  2. Reconsider grouping into "overlays" alongside `dropdown`/`command`/`floatingpanel`, which share the same trigger+menu shape and reversed-stagger-adjacent interaction patterns.
  3. The demo config in `animations/scenes-13.js` (line 231, "Compose Dial") declares `motion: "static"` even though the style fans actions out with staggered WAAPI scale-in on open/close — this contradicts the project's own binding rule that "a finished block is `static` with `parts: []`," since this block has a non-empty `parts` array (line 241) driving real motion; it should be `"state"` or `"functional"`, not `"static"`.
- **Gaps:** None functionally; see grouping/motion-classification notes above.

### sharedtooltip (`src/styles/sharedtooltip-loader.js`)
- **Start/End:** `show()`/`hide()` are simple class/opacity toggles with no loop or one-shot seam to manage; CSS transitions (`sharedtooltip.css` lines 29-31) handle the easing. No JS `prefers-reduced-motion` check (relies on the CSS media query at lines 33-35, which disables both the tip's and avatars' transitions) — consistent with the cellglide/elasticstack CSS-only pattern, if inconsistent with the majority JS-checking pattern in this group. `destroy()` clears content and removes role/attribute/custom-property state (lines 76-83) — complete.
- **Grouping:** Borderline. `SharedTooltipLoader`'s entire behavior is tooltip positioning/showing, which is literally what the "overlays" group's `tooltip` and `toggletip` siblings do — the avatar-stack container is incidental scaffolding around a shared tooltip mechanism, not the point of the component. "Overlays" is arguably the stronger, more literal fit per the taxonomy's own rule ("chosen by what the style does").
- **Consistency:** ES5 IIFE, correct. CSS uses tokens throughout (`var(--tl-card-hi)`, `var(--tl-border)`, `var(--tl-secondary)`, etc.) — no ad-hoc hex. `border-radius: 5px` on `.tst-tip` (line 32) drifts from the 4px/6px scale (closest: 4, treating the tip as a chip-like label). No hover-scale, no shadow misuse (no shadow at all on the tip, which — being a floating label over content — could reasonably use `var(--tl-shadow-soft)` for lift, though its omission isn't a rule violation).
- **Improvements:**
  1. Change `.tst-tip`'s `border-radius: 5px` to `4px`.
  2. Add `box-shadow: var(--tl-shadow-soft)` to `.tst-tip` — it floats above the avatar row and currently has only a 1px border to separate it from the background, unlike `thread-loader.js`'s `.tth-jump`, which correctly uses `var(--tl-shadow-pop)` for an analogous floating label.
  3. Reconsider grouping into "overlays" alongside `tooltip`/`toggletip`.
- **Gaps:** No keyboard-arrow traversal between avatars (only `focus`/`pointerenter` per-item, lines 44-45) — a user tabbing through the list gets the shared-tooltip behavior "for free" via focus, which is good, but there's no `ArrowLeft`/`ArrowRight` roving-tabindex pattern the way `cellglide`/`elasticstack` siblings in this same group provide for their own keyboard navigation.

### chat (`src/styles/chat-loader.js`)
- **Start/End:** Clean one-shot `replay()` with a defined end state (`fill: "none"` combined with the element's own layout classes providing the resting position, lines 96-105) — correctly returns early for `enter: "none"` or reduced motion (line 97) and leaves the row in its final document position either way, since the entrance is a visual-only transform/opacity animation, not a layout-affecting one. `destroy()` cancels any animation, clears all children, removes classes/attributes, restores color (lines 121-129) — complete.
- **Grouping:** Fits "cards" reasonably — a message row is a self-contained container.
- **Consistency:** ES5 IIFE, correct. `chat.css`'s `.tchat-bubble` uses `border-radius: 12px` (line 36) — off the documented 8px-surface scale; a chat bubble is the kind of rounded "surface" the 8px rule targets. No hover-scale, no ad-hoc hex (presence-dot colors correctly use `var(--tl-green)`, `var(--tl-gold)`, `var(--tl-danger)`, lines 39-41). Good doc comment on why "rise" specifically (landed vs. thrown metaphor).
- **Improvements:**
  1. Change `.tchat-bubble`'s `border-radius: 12px` to `8px` (keeping the squared-off 4px "tail" corner override as-is, since that's a deliberate detail, not a drift).
  2. `initialsOf()` strips non-word characters with `/[^\w\s]/g` (line 49) before splitting on whitespace — this will mangle non-Latin names (e.g. accented characters are `\w`-safe in most engines but some emoji/CJK names could degrade to "?" unexpectedly); worth a short test/comment on the expected input range, since the function is public-facing via `author`.
- **Gaps:** No `delivered`/`read`/`sending` state indicator (a very common chat-row feature, and `presence` already exists for the avatar) — reasonable omission for a sibling-module scope (YAGNI), just flagging since `thread-loader.js` (the sibling transcript container) also has no delivery-state concept, so the gap is consistent rather than isolated.

### thread (`src/styles/thread-loader.js`)
- **Start/End:** Not an animation in the traditional sense; `toBottom()` optionally uses smooth `scrollTo` gated by `reducedMotion` (checked once, lines 38-39, honored at line 78) — falls back to an instant `scrollTop` assignment either way, so there's no "unfinished" scroll state possible. `destroy()` removes both listeners, the jump button, the `orbit-loader-thread` class, and resets `overflowY` if the element doubled as its own scroller (lines 159-165) — complete.
- **Grouping:** Fits "cards" — a scrollable transcript container.
- **Consistency:** ES5 IIFE, correct. `thread.css` uses tokens throughout and is the one file in the group whose single floating element (`.tth-jump`) correctly uses `var(--tl-shadow-pop)` (line 30) for a floating overlay-style control, exactly per the three-shadow-token rule — a good reference example for `speeddial`'s and `sharedtooltip`'s shadow gaps noted above. No hover-scale, no ad-hoc hex. Pill radius (`999px`, line 23) is correctly on-scale.
- **Improvements:**
  1. `append()`'s fallback default (`"<div>Newest message, appended just now.</div>"`, line 110) and the `typeof html === "string"` branch both set `innerHTML` directly from the `html` argument (line 115) with the comment "repo-authored markup, same rule as the catalog" — but `append()` is a **public API method** a consumer calls with their own message content, not repo-authored config; if a consumer ever passes user-generated chat text through this path (a very plausible real-world use for a chat transcript), it's an XSS vector with no escaping, unlike `elasticstack-loader.js`'s `esc()` helper for the same kind of user-supplied `title`/`text`. Document loudly that callers must pass pre-sanitized HTML or a DOM node, or add an escaping fast-path for a plain-string message instead of assuming it's markup.
  2. `onScroll()`'s "show jump button" condition (`target.scrollHeight > target.clientHeight + threshold`, line 88) re-evaluates on every scroll event with no throttle/rAF batching, unlike `dock-loader.js`'s pointer handler, which explicitly calls out coalesced-event handling as a deliberate perf pattern; a passive scroll listener firing this arithmetic at native scroll-event frequency is usually fine but is worth the same treatment for consistency given how perf-conscious the rest of the codebase is.
- **Gaps:** None relative to siblings beyond the sanitization note above, which is a real gap worth prioritizing given it's a public, consumer-facing method that builds DOM from a string by default.

---

## media — Media & Galleries

### tilt (`src/styles/tilt-loader.js`)
- **Start/End:** One-shot per hover gesture, not a loop. `onLeave` (lines 96-110) animates back to flat via WAAPI and resets `transform`/`willChange` on finish — clean end state. `reducedMotion` is checked once at creation (line 38-39) and `onMove`/the spring-back both no-op under it, collapsing to a static card. `destroy()` (lines 116-125) removes all three listeners, cancels any pending rAF, removes the glare node, and restores the original `transform`/`willChange` — complete.
- **Grouping:** Questionable. TiltLoader leans *any* container (the demo box is a plain text card, `animations/components.js:706-721`, no image). It is functionally identical in kind to `lift`/`cornerbrackets`/`blurup` in the "cards" group ("containers that answer the pointer") rather than "pictures that respond to the pointer." Media's own note is about pictures; tilt has no picture-specific logic (no `<img>` handling, no aspect-ratio awareness). Consider moving to `cards`.
- **Consistency:** ES5 IIFE, `window`-global — fine. Doc comment explains why (lines 1-13). Issue: the glare custom properties are named `--gx`/`--gy` (tilt.css:16) instead of the sibling convention used elsewhere in this group (`--tgf-x`/`--tgf-y` in glowfollow, `--tct-color` in cursortrail) — an unprefixed, collision-prone name. Also `src/css/tilt.css` has two empty rule bodies: `.orbit-loader-tilt.ttilt-no-anim { }` (line 21) and `@media (prefers-reduced-motion: reduce) { .orbit-loader-tilt { } }` (lines 22-24) — dead CSS left over from a presumably-removed rule; it does nothing since the JS already gates all motion. No touch/coarse-pointer guard: `onMove`/`onEnter`/`onLeave` fire for any pointer type, so a touch device gets the full 3D tilt and glare, which `docs/*` resilience rules call out only for GL canvases but the same "additive, not stuck" principle applies here — see Improvements.
- **Improvements:**
  1. Prefix the glare custom properties (`--ttilt-gx`/`--ttilt-gy`) to match sibling naming and avoid collisions with any other `--gx`/`--gy` user.
  2. Delete the two empty CSS rules in tilt.css:21-24, or implement them (they currently communicate nothing).
  3. Guard `onMove` behind `matchMedia('(hover: hover) and (pointer: fine)')` (or at least skip the 3D transform for `pointerType === 'touch'`) so a coarse pointer isn't driven into a sustained 3D lean; a window-blur handler that calls `onLeave()` would also close the gap where alt-tabbing away while the pointer sits over the card leaves it leaning indefinitely (no `blur` listener exists today).
- **Gaps:** No `blur`/`visibilitychange` handling to flatten the card if the window loses focus mid-hover — every sibling pointer-tracking style in this group (glowfollow, cursortrail, cursorcard) shares this same gap; see their sections.

### avatar (`src/styles/avatar-loader.js`)
- **Start/End:** One-shot arrival animation (`play()`, lines 188-195) — ring draws, dots/discs settle, then `running` flips false on a timeout. `reducedMotion` (line 68) is checked once and short-circuits `drawRing`/`settleStack`/`play`; the ring is still painted solid at rest (lines 229-232) so a reduced-motion user never sees a status-less avatar. `destroy()` (lines 234-253) cancels all tracked animations, removes listeners, removes every DOM node it added, and restores `el.style.color` — complete cleanup.
- **Grouping:** Reasonable fit — a person's photo/initials is "media" even without a literal image.
- **Consistency:** ES5 IIFE pattern, doc comment present (lines 1-18), uses CSS tokens throughout (`--tl-raised`, `--tl-card`, `--tl-stage`, `--tl-accent`, `--tl-gold`, presence colors via `--pg-green`/`--tl-green` fallbacks) — no ad-hoc hex. No elevation token used, but avatar discs have no shadow by design (flat disc), so that's not a gap. No gradient text/glow/hover-scale. Group spread on hover/focus (`setSpread`) is additive and resets on `pointerleave`/`focusout` — no stuck-state risk since it is a toggle class, not a continuous pointer-follow effect.
- **Improvements:**
  1. `setPresence()` (lines 198-209) calls `buildRing()` on-demand if no ring exists yet but never re-appends `dotEl`'s event listeners or re-checks `reducedMotion` state drift — fine today, but if `prefers-reduced-motion` changes after creation (OS-level toggle while the page is open) the next `setPresence` call would still run `drawRing()`'s check against the *stale* `reducedMotion` captured at creation. Consider re-reading `matchMedia` inside `setPresence` since it's a user-triggered, infrequent call (cheap to re-check).
  2. `discs.push(disc)` in `makeDisc` (line 91) happens even for the "+N" spill disc, which is also pushed into the public `discs` array returned to the caller — the doc comment doesn't mention the spill disc is included, so a caller iterating `av.discs` expecting one entry per person will get an extra non-person node. Document or filter it out of the returned array.
- **Gaps:** None relative to siblings — this is the most complete `destroy()` in the group.

### zoom (`src/styles/zoom-loader.js`)
- **Start/End:** One-shot `open()`/`close()`, both have well-defined end states: `open()`'s WAAPI animation ends with `fill: "forwards"` at the target rect; `close()` flies the clone home and tears the overlay down on `finish` *and* a backing `setTimeout` (lines 271-273) so a lost `finish` event can't strand the overlay — a deliberately defensive design. `reducedMotion` (line 87-88) is checked once and both `open`/`close` snap instead of animating. `destroy()` (lines 301-306) calls `stop()` (which forces `isOpen = false` and clears any overlay), removes the `keydown` listener, and restores the host's forced `position` — complete.
- **Grouping:** Correct — this is exactly "a picture that responds to the pointer" (click to zoom).
- **Consistency:** ES5 IIFE, doc comment is the most thorough in the group (lines 1-36), explaining the *why* of the clone-per-open design. Uses `--tl-shadow-modal` (zoom.css:34) correctly for the floating clone. Backdrop tint is an ad-hoc `rgba(0, 0, 0, 0.6)` (zoom.css:9) rather than a token, but this matches every other overlay/backdrop in the codebase (command.css:34 uses `rgba(0, 0, 0, 0.45)`) — there is no `--tl-overlay`/`--tl-scrim` token anywhere yet, so this is a library-wide gap, not a media-specific inconsistency.
- **Improvements:**
  1. Introduce a shared `--tl-overlay` token in `base.css` and have zoom.css/lightbox.css/command.css consume it, so backdrop opacity stays systematic instead of three independent ad-hoc values (0.6, 0.92, 0.45).
  2. `close()`'s backing timeout is `durationMs * 0.8 + 60` (line 273) — a magic-number safety margin with no comment on why 60ms specifically; a one-line note would help the next reader trust it's deliberate, not arbitrary.
- **Gaps:** None against siblings; this is the group's reference implementation for a shared-element transition. Notably, `lightbox` claims to reuse this "motion vocabulary" in its own doc comment but doesn't actually implement the shared-element fly — see lightbox's section.

### carousel (`src/styles/carousel-loader.js`)
- **Start/End:** Not a loop by design (`autoPlay` defaults false per the doc comment, lines 10-14, matching the motion-quality rule against unprompted looping). Drag-to-settle has a clear end state via `snapTo()`'s WAAPI animation with `fill: "none"` combined with an immediate `track.style.transform` write to the target (line 199) before the animation starts, so the end state is always correct even if the animation is cancelled mid-flight. `reducedMotion` (line 51-52) collapses `snapTo` to an instant transform. `destroy()` (lines 351-374) removes pointer/keydown listeners and resets slide attributes — but misses one: the `pointerleave` handler added at line 324 is an **anonymous inline function** (`function () { if (dragging) onUp(); }`) that is never captured in a variable, so `destroy()` cannot `removeEventListener` it — a real listener leak on every `destroy()`.
- **Grouping:** Reasonable — carousels are the canonical gallery/media pattern even when slide content is non-image (as in the demo).
- **Consistency:** ES5 IIFE, excellent doc comment explaining the velocity-vs-distance design rationale (lines 1-15). CSS (carousel.css) uses tokens throughout, no ad-hoc hex, has a `prefers-reduced-motion` block (lines 129-137). No elevation token used — arrows/dots have no shadow, which is appropriate for flat flush controls, not a defect. Window-blur / coarse-pointer gap: a drag is only released on `pointerup`/`pointercancel`/viewport `pointerleave`; alt-tabbing away mid-drag (no pointer event fires) leaves `dragging = true` and `is-dragging` class stuck, with the track frozen at whatever offset the pointer last reached — the carousel will not settle to a slide until another pointer gesture occurs.
- **Improvements:**
  1. Fix the listener leak: name the `pointerleave` handler (e.g. `onViewportLeave`) and remove it in `destroy()`.
  2. Add a `blur` (or `visibilitychange`) listener that calls `onUp()` if `dragging` is true, so losing window focus mid-drag always settles the shelf instead of leaving it stuck at a rubber-banded offset.
  3. The demo config (`animations/components.js:462`) passes `autoStart: false`, but `CarouselLoader` has no `autoStart` option (only `autoPlay`, which already defaults to `false`) — this option is silently ignored. Either add the alias or fix the demo config so it doesn't imply a non-existent knob.
- **Gaps:** Sibling `coverflow` has the identical drag pattern with the identical blur gap — see that section.

### coverflow (`src/styles/coverflow-loader.js`)
- **Start/End:** State-driven, not a loop; `set(i)` is idempotent once at a value (line 94-99) and CSS transition (`is-animated` class, coverflow.css:37-40) gives every move a clear settle via `transitionend`-free CSS (no WAAPI tracking, so `isRunning()` always returns `false` — line 145 — which is arguably untruthful while a CSS transition is still visually in flight, unlike every sibling that tracks WAAPI animations for `isRunning()`). `reducedMotion` (line 44-45) is checked once and only used to withhold the `is-animated` class (line 135), which is correct. `destroy()` (lines 146-159) removes all 5 listeners, clears the DOM, and removes every class/attribute/custom-property it set — thorough.
- **Grouping:** Correct — literal 3D carousel/gallery pattern.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9), escapes consumer-supplied `image`/`alt`/`label` strings (lines 30-34) before writing them into `innerHTML` — good defensive practice, and the only style in this group to do so explicitly for arbitrary consumer data (hoverpreview and lightbox both take `image`/`src` but only assign via `img.src`/`.textContent`, which is already safe, so coverflow's escaping isn't inconsistent, just extra-careful because it builds `innerHTML` directly). Uses tokens (`--tl-border`, `--tl-raised`, `--tl-text`, `--tl-accent`) — no ad-hoc hex.
- **Improvements:**
  1. Make `isRunning()` reflect the CSS transition in flight (e.g. track via a `transitionrun`/`transitionend` pair on the track, or switch the per-item move to WAAPI like `carousel`'s `snapTo` does) so callers polling `isRunning()` get a truthful answer during a drag-settle.
  2. Same as carousel: `down()`/`move()`/`up()` (lines 108-125) have no `blur` handling — alt-tabbing mid-drag leaves `is-dragging` set and `dragStart` non-null, so a later `pointermove` from an unrelated gesture could still compute a stale `move()` if the browser ever redelivers one without a fresh `pointerdown`.
  3. `maxTurn`/`depth`/`gap` have no documented interaction with very long item lists (more than ~8 items) — items beyond `abs > 4` are set to `opacity: 0` (line 84) but are still in the DOM, still focusable via Tab since only `aria-hidden` is set and not `inert`/`tabindex="-1"` — a keyboard user can tab into fully transparent items.
- **Gaps:** Tab-reachable but invisible items (opacity 0, not `aria-hidden` enforced via focus-trapping) — none of the siblings with "hidden off-screen" items (carousel) have this gap because carousel sets `pointer-events: none` *and* relies on `aria-hidden` plus natural DOM order, but carousel's off-stage slides are not opacity-0, they're just scrolled out of the clipped viewport, so they aren't reachable the same way. Coverflow should adopt the same `pointer-events: none` treatment (currently only `aria-hidden`, no `tabindex="-1"`) for items with `abs > 0`.

### hoverpreview (`src/styles/hoverpreview-loader.js`)
- **Start/End:** Not animated beyond a CSS opacity fade on the panel (hoverpreview.css:47, `opacity 160ms ease`) — a genuinely static/state style, no loop, no rAF, no WAAPI. End state is trivially correct (CSS `is-shown` class). No `reducedMotion` check in the JS at all, but the only motion is the 160ms CSS opacity fade which is already disabled under `prefers-reduced-motion` in the CSS file (hoverpreview.css:54-58) — correct split of responsibility (CSS owns the only motion, so it owns the reduction).
- **Grouping:** Correct — literally an image preview panel.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9). No `destroy()` listener cleanup is needed since all listeners are added to nodes the function itself creates and `destroy()` clears via `el.innerHTML`-style removal (lines 85-89) — those nodes and their listeners are garbage collected together, so this is fine despite not calling `removeEventListener` explicitly (unlike coverflow/carousel, which attach to the *container* they didn't create). Tokens used throughout (`--tl-muted`, `--tl-text`, `--tl-raised`, `--tl-border`) — no ad-hoc hex, no elevation/shadow (flat by design, appropriate for an inline list+panel).
- **Improvements:**
  1. `img.alt` is set once at creation to `""` (line 40) and only updated on `set()` when an item has an `image` (line 69); if the first item in `items` has no `image`, the panel still shows `is-shown` (line 71 runs unconditionally) with an empty `<img>` — a broken-image box rather than a hidden panel. Guard `panel.classList.add("is-shown")` behind `item.image` truthiness.
  2. No keyboard "leave" handling — `set()` triggers on `focus` but there is no corresponding "unfocus the list entirely" reset; the panel stays on the last-focused row's image forever, which is reasonable, but might be worth documenting explicitly since siblings like `cursorcard` do reset on blur/leave.
- **Gaps:** The demo config (`animations/components.js:1661-1665`) passes `image: ""` for all three list items, so the style's entire reason for existing — swapping a real preview image — is never actually exercised in the live demo; the panel stays visually empty throughout. The demo should supply at least placeholder SVG data URIs (as `lightbox`'s demo does) so the component's core behavior is visible.

### cursorcard (`src/styles/cursorcard-loader.js`)
- **Start/End:** Not a loop; show/hide toggle driven by `pointerenter`/`pointerleave`/`focus`/`blur`. End state is binary (`is-shown` class), opacity-only CSS transition (cursorcard.css:26), reduced under `prefers-reduced-motion` (lines 31-33). No `reducedMotion` check in JS — none needed since the only CSS motion (a 140ms fade) is already handled in CSS. `destroy()` (lines 93-98) calls `hide()`, removes the one `pointerenter` listener it kept a reference to, removes the card node — but **does not remove** the `pointermove`, `pointerleave`, `focus`, or `blur` listeners (lines 72-81), because those are anonymous inline functions, same leak class as `carousel`'s stray `pointerleave` handler.
- **Grouping:** Questionable. This is structurally a tooltip/popover that happens to follow the pointer instead of anchoring to the trigger element — the "overlays" group already hosts `tooltip`, `popover`, `dropdown`. CursorCard's own doc comment (lines 2-6) frames it purely as a hover-preview-card UX pattern, not an image/media concern — its `html` option is arbitrary markup, not necessarily a picture. Consider `overlays` as a better home, parallel to `tooltip`/`popover`.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9). Tokens used (`--tl-border`, `--tl-card`, `--tl-text`, `--tl-shadow-pop`) — correctly uses the elevation token for a floating overlay, unlike `tilt`'s glare (no shadow needed there) or `lightbox` (missing one, see below). `options.html` is injected via `card.innerHTML = options.html || ""` (line 35) with **no escaping** — every sibling that accepts consumer strings into markup (`coverflow`, `deckfan`) escapes them first; this one takes raw HTML by design (the API is explicitly "pass HTML"), which is a reasonable but different trust contract from its siblings and should be called out in the doc comment as "caller-supplied HTML, not escaped — do not pass untrusted content," since nothing says so today.
- **Improvements:**
  1. Name the four anonymous listeners (`pointermove`, `pointerleave`, `focus`, `blur`) and remove them in `destroy()` to close the leak.
  2. Add one sentence to the doc comment stating `options.html` is trusted/unescaped markup, mirroring the explicit escaping comment style used in `coverflow-loader.js:25` and `deckfan-loader.js:25`.
  3. Add a `blur`/`visibilitychange` handler to `hide()` the card if the window loses focus while a trigger is hovered — same stuck-state gap as `tilt`/`glowfollow`/`cursortrail`.
- **Gaps:** No coarse-pointer guard — `pointerenter`/`pointermove` fire for touch too, and a touch tap would show a cursor-anchored card with no corresponding "leave" gesture on most touch UIs, likely leaving it stuck open until the next unrelated tap elsewhere (`pointerleave` rarely fires for touch). None of its siblings handle this either (see tilt), but cursorcard is the one most likely to visibly misbehave on touch since the entire point is pointer-following.

### deckfan (`src/styles/deckfan-loader.js`)
- **Start/End:** One-shot `open()`/`close()` toggle via a real `<button>` trigger, not pointer-tracking — the cleanest interaction model in the group. End state (`is-open` class plus the WAAPI animation's final frame) is well-defined; the CSS `.tdf-card` rule (deckfan.css:37-40) also sets the resting `transform`/`opacity` for the open state independent of the WAAPI call, so even if the animation is interrupted the CSS class alone produces a correct end state. `reducedMotion` (lines 37-38) is checked once and skips the WAAPI animate calls entirely (the CSS class toggle still applies the end state instantly) — correct collapse.
- **Grouping:** Questionable, and the file's own doc comment makes the case against "media": "SpeedDialLoader fans *buttons* in an arc; this fans *cards* on a shared origin" (lines 3-5) — `SpeedDialLoader` lives in the `cards` group. DeckFan is explicitly positioned as `speeddial`'s sibling, and its demo uses plain text labels ("A", "B", "C", "D"), not images. This reads as a stronger `cards`-group candidate than a media/gallery one.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9), escapes consumer `image`/`label` strings before writing to `innerHTML` (lines 26-30) — consistent with `coverflow`. Tokens used throughout (`--tl-border`, `--tl-raised`, `--tl-secondary`), no ad-hoc hex, no gradient/glow. One rough edge: `destroy()` calls `el.removeAttribute("style")` (line 101) which wipes out *any* inline style the caller may have set on the container before `create()` was called, not just the `--tdf-duration` custom property this module added — every sibling instead removes only the specific properties it set (e.g. `glowfollow.destroy()` calls `style.removeProperty()` four times individually). This is a real regression risk for a caller who styled the container inline.
- **Improvements:**
  1. Replace `el.removeAttribute("style")` with `el.style.removeProperty("--tdf-duration")` to avoid clobbering caller-owned inline styles.
  2. `deckfan.css`'s reduced-motion block (lines 60-62) sets `transition: opacity 140ms ease` instead of `none` — under `prefers-reduced-motion` the card still animates its opacity on open/close (just not the rotation/translate). If the intent is "static end state," this should be `transition: none` like every other sibling's reduced-motion block; if the intent is "keep a minimal fade," it should say why in a comment.
  3. Consider moving to the `cards` group per its own doc comment's framing against `speeddial`.
- **Gaps:** None relative to media siblings; the gaps here are grouping/consistency, not missing features.

### glowfollow (`src/styles/glowfollow-loader.js`)
- **Start/End:** Not a loop — the glow tracks the pointer in real time via custom properties, no rAF, no WAAPI, "costs nothing per frame" per the doc comment (line 3). `isRunning()` truthfully always returns `false` (line 54) since nothing animates on its own — correctly honest, unlike coverflow's `isRunning()`. No explicit `reducedMotion` check in the JS; the only CSS motion is the opacity fade (`--tgf-fade`, glowfollow.css:20) which the CSS file disables under `prefers-reduced-motion` (lines 29-31) — again, correct division of responsibility (same pattern as hoverpreview/cursorcard).
- **Grouping:** Questionable, same reasoning as `tilt`: this is a generic pointer-reactive *container* effect (the demo box is a plain text card, `animations/components.js:1489-1495`, not an image), structurally closer to `lift`/`cornerbrackets` in the `cards` group than to "pictures that respond to the pointer."
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). CSS uses custom properties consistently named `--tgf-*` (good internal naming, better than `tilt`'s unprefixed `--gx`/`--gy`). No ad-hoc hex — default color is `rgba(147, 146, 144, 0.2)` (glowfollow.css:16) as a *fallback value inside `var()`*, overridable via the `color` option, which is the established pattern across this group (same shape as `cursortrail`'s `var(--tct-color, var(--tl-accent))`). No gradient text, no hover-scale.
- **Improvements:**
  1. Add a `blur` listener that calls `leave()` so alt-tabbing away while the pointer sits over a lit card doesn't leave the glow stuck lit — same stuck-state class of bug as `tilt`.
  2. Same as `tilt`: no coarse-pointer/touch guard; a touch tap will light the glow at the touch point and it will likely never properly un-light since `pointerleave` is unreliable for touch.
  3. Consider pulling the default color fallback (`rgba(147, 146, 144, 0.2)`) out into a shared token (e.g. `--tl-glow-default`) since `tilt`'s glare and `glowfollow`'s glow both hand-roll very similar warm-neutral translucent whites/greys independently.
- **Gaps:** None beyond the shared blur/touch gap already called out for `tilt`.

### cursortrail (`src/styles/cursortrail-loader.js`)
- **Start/End:** Decorative, explicitly framed as such in the doc comment ("it is decoration by nature, so it is written as such," lines 2-5) — runs only while the pointer is inside (`enter`/`leave`, lines 86-94), caps node count (`Math.min(20, ...)`, line 27). `reducedMotion` (line 32-33) is checked once and, if set, the three listeners are never even attached (lines 96-100) — the cleanest reduced-motion collapse in the group (no dead nodes, no half-wired state). `destroy()` (lines 108-117) cancels the pending rAF, removes listeners, clears all child nodes, removes the one custom property it set — complete.
- **Grouping:** Weak fit, but defensible by elimination. The style decorates *any* surface with a trailing cursor effect; it has nothing to do with pictures specifically (the demo is a plain text box, `animations/components.js:1505-1510`). It doesn't fit `cards` either (it's not container-state feedback) — it's closest in spirit to ambient/decorative "scenes" content, but it is pointer-coupled rather than ambient. No other group is a clearly better fit, so leaving it in `media` ("pictures that respond to the pointer" stretched to "surfaces that respond to the pointer") is acceptable by elimination rather than by strong fit.
- **Consistency:** ES5 IIFE, doc comment present. One naming oddity: `move()`'s inner loop (lines 70-77) computes `tx` and stores `nodes[i].__dx` but the value is never read anywhere except `void tx;` on line 76 — dead code left over from an earlier lag-calculation approach that the comment above it ("why: one rAF per frame...") doesn't actually describe. This is the kind of commented-out/dead-path code the project's own "Code Quality" rules forbid.
- **Improvements:**
  1. Remove the dead `__dx`/`tx` bookkeeping (lines 71-73, 76) — it computes nothing that affects the rendered transform (the actual position math on line 74-75 doesn't use `tx` or `__dx` at all).
  2. Add a `blur` handler that calls `leave()`, matching the fix suggested for `tilt`/`glowfollow`/`cursorcard`, so alt-tabbing mid-hover doesn't leave a decorative trail frozen mid-surface.
  3. `followMs` is documented as "how lazily the tail catches up" (line 19) but is only ever used to set each node's `transitionDuration` (line 46) — the actual per-frame position math (lines 70-77) is instantaneous/snap-to-cursor with a fixed geometric offset (`spread`), so the "lazy catch-up" feel comes entirely from the CSS transition, not from any lag logic in JS. Worth a one-line comment clarifying that `followMs` is a pure-CSS effect, since a reader expecting physics-based lag (like `carousel`'s drag velocity) will be confused by the dead `__dx` code nearby.
- **Gaps:** None relative to siblings beyond the shared blur gap.

### reveal (`src/styles/reveal-loader.js`)
- **Start/End:** Genuinely one-shot: `once` defaults `true` (line 48) and the doc comment is explicit about why ("content that re-animates every time it scrolls back into view is the thing everyone complains about," lines 13-15). End state is `fill: "both"` on the WAAPI animation (line 82) plus the `is-revealed` CSS class, so interrupting mid-reveal via `destroy()` or `reset()` still leaves a defined state. `reducedMotion` (lines 50-51) is checked once; reduced-motion items get `is-revealed` added with no animation (line 74-75), and the CSS backs this up by forcing `opacity: 1` under `.treveal-no-anim` (reveal.css:16-19) even without the class on individual items — a doubly-safe collapse. `destroy()` (lines 137-144) disconnects the `IntersectionObserver`, cancels in-flight animations, and strips the class from every item — complete.
- **Grouping:** Weak fit. This is a generic scroll-triggered entrance for *any* content (the demo rows are plain labelled cards, `animations/components.js:473-478`, "Deploys"/"Tests"/"Docs" — no images). It is conceptually a one-shot UI transition, the exact description the `transitions` group uses for `tab`/`page`/`button`/`toast`/`progress` ("one-shot, triggered animations for real UI actions"). `reveal` is one-shot and triggered (by intersection rather than a click), which is a closer match to `transitions` than to "pictures that respond to the pointer." Recommend moving to `transitions`.
- **Consistency:** ES5 IIFE, doc comment is excellent and explains the *why* twice (observer vs. scroll handler, and the "once" design) — the best-justified doc comment in this group. No ad-hoc hex (CSS only sets opacity, no colors at all). No elevation/shadow needed (correct — it's a visibility effect, not a surface).
- **Improvements:**
  1. Move to the `transitions` group given its functional identity matches that group's own description better than media's.
  2. `reveal()` (line 69-95) sets `item.classList.add("is-revealed")` unconditionally even for items missing `.animate` (line 73's `continue` only skips the animation call, not the class add on line 74 — wait, line 74 runs *before* the `if (reducedMotion) continue;` check on line 75, so an item without `.animate` still gets `is-revealed` without ever having a comment explaining why the class-add is split from the animate-skip). A short comment at line 74 clarifying "the class is the opacity fallback for elements that can't animate" would remove the need to trace the logic to understand it's intentional.
  3. `rootMargin` default `"0px 0px -8% 0px"` (line 27 option doc) has no explanation anywhere of why -8% specifically (as opposed to e.g. -10% or -5%) — a one-line comment on the intended trigger point (e.g. "fires when the item is 8% past entering the bottom edge, so it reveals slightly before it's fully in view") would help future tuning.
- **Gaps:** None against siblings for functionality; the only real gap is the grouping mismatch above.

### pixeldissolve (`src/styles/pixeldissolve-loader.js`)
- **Start/End:** One-shot `revealAt(x, y)` (lines 63-82) with a clear end state (`fill: "forwards"` per-cell, line 80) and `is-revealed` class; `reset()` (lines 91-97) cancels in-flight animations and clears the `opacity` inline style back to CSS defaults, restoring the field. `reducedMotion` (lines 33-34) is checked once; `revealAt` still sets `is-revealed`/flips `revealed` but returns before touching any cell (line 71) — and the CSS backs this up by hiding the whole `.tpd-field` under `.is-revealed` + reduced-motion (pixeldissolve.css:36), a clean instant collapse. `destroy()` (lines 110-119) removes the `pointerdown` listener, cancels animations, removes the field node, clears all custom properties — complete.
- **Grouping:** Weak fit, same reasoning as `reveal`: this is a generic "reveal whatever is underneath, triggered by touch" effect — the demo's content is a text label ("Tap to reveal," `animations/components.js:1634`), not an image specifically. It reads as a one-shot triggered transition (closer to `transitions`'s own description) rather than a media/gallery concept. That said, it is weaker than `reveal`'s case for moving, since "dissolve to reveal a photo underneath" is a very common gallery/media pattern — it's defensible either way.
- **Consistency:** ES5 IIFE, doc comment present and explains the *why* of rings vs. uniform fade (lines 61-62) — good. CSS tokens used (`--tpd-color` falls back to `--tl-raised`), no ad-hoc hex, no elevation needed (it's a flat grid overlay).
- **Improvements:**
  1. `autoReveal` (default `false`) calls `reveal()` which reveals from the exact center (lines 84-87) — but the whole point of the style per its own doc comment is that the origin should be "where the user touched" to "feel caused rather than played" (lines 4-5). An auto-revealed dissolve from dead center contradicts that premise; worth a one-line doc-comment caveat that `autoReveal` sacrifices the "caused, not played" feeling by design, or reconsider whether `autoReveal` belongs on this style at all.
  2. `onDown` only listens for `pointerdown` (line 99) — there's no keyboard-equivalent trigger (e.g. Enter/Space revealing from center) for a user who can't produce pointer coordinates, so the entire effect is inaccessible via keyboard alone (unlike `deckfan`'s button trigger or `carousel`'s keyboard arrows).
  3. `cellMs`/`ringMs` interact to produce a total duration that is never exposed or computable from the returned controller (no `totalMs()`/duration getter) — a caller chaining content changes after the dissolve finishes has to compute `cellMs + ringMs * maxRingDistance` themselves with no help from the API.
- **Gaps:** No keyboard trigger path (see above) — `lightbox` and `carousel` both support full keyboard operation; `pixeldissolve` is pointer-only.

### lightbox (`src/styles/lightbox-loader.js`)
- **Start/End:** One-shot `show()`/`hide()` toggle. End states are correct (`viewer.hidden` flips, focus moves predictably to `closeBtn`/`thumb`). However, the *entrance animation itself* doesn't do what its own doc comment and inline comment claim: the doc comment says the viewer "opens from the thumbnail's rect, closes back into it" (line 4) using "our zoom/focus styles [as] the motion vocabulary" (line 3), and the inline comment at line 104-105 says "Enter from the thumbnail's rect: the stage scales out of where the thumbnail is" — but the actual WAAPI call (lines 108-114) is a plain `scale(0.4)` → `scale(1)` with no translation at all, and the thumbnail rect `r` computed on line 106 is captured and then explicitly discarded (`void r;`, line 116) without ever being used. This is dead code masquerading as the shared-element technique `zoom-loader.js` actually implements — the lightbox never flies from the thumbnail's position, it just scales up in place in the fixed, centered stage.
- **Grouping:** Correct — full-screen image viewer with thumbnails is squarely "media."
- **Consistency:** ES5 IIFE, doc comment present but inaccurate (see above). CSS uses tokens for most surfaces (`--tl-border`, `--tl-raised`, `--tl-sunken`, `--tl-accent`, `--tl-light`) but the full-screen backdrop is an ad-hoc `rgba(10, 10, 9, 0.92)` (lightbox.css:37) — a *different* ad-hoc value from `zoom`'s `rgba(0, 0, 0, 0.6)` (zoom.css:9) and `command`'s `rgba(0, 0, 0, 0.45)`, despite all three being the same conceptual "full-screen scrim" role; three different hand-picked opacities/colors for the same job is exactly the drift a shared token would prevent. None of `tllb-stage`/`tllb-caption`/`tllb-nav`/`tllb-close` use any of the three elevation tokens (`--tl-shadow-soft/pop/modal`) even though they're floating controls over a backdrop — `cursorcard` correctly uses `--tl-shadow-pop` for an analogous floating surface, so this is a real, fixable inconsistency. Also: `destroy()` (lines 149-154) removes DOM nodes but never calls `removeEventListener` on `thumb`/`closeBtn`/`prevBtn`/`nextBtn`/`viewer` — harmless in practice since the nodes themselves are detached and garbage-collected together, but inconsistent with the explicit-removal hygiene every other style in this group follows (`tilt`, `cursortrail`, `cursorcard`, `pixeldissolve` all explicitly `removeEventListener`).
- **Improvements:**
  1. Either implement the real shared-element fly (reuse `zoom-loader.js`'s `flyTransform`/`targetRect` approach, translating from the thumbnail's measured rect into the centered stage) or rewrite the doc comment and inline comment to stop claiming it, and delete the now-pointless `r`/`void r` lines (106, 116).
  2. Give `tllb-nav`/`tllb-close`/`tllb-stage` a `--tl-shadow-pop`/`--tl-shadow-modal` so the floating controls read as elevated over the backdrop, consistent with `cursorcard`'s card and `zoom`'s clone.
  3. Consolidate the backdrop color with `zoom`'s and `command`'s into one shared scrim token (see also `zoom`'s Improvements #1) — lightbox, zoom and command currently hand-pick three different opacities/colors for the same full-screen-dimming job.
- **Gaps:** No explicit `removeEventListener` calls in `destroy()` (cosmetic/hygiene gap, not a functional leak since nodes are detached together) — every true peer in this group does this explicitly.

---

## data — Data & Lists

### timeline (`src/styles/timeline-loader.js`)
- **Start/End:** Clear end states both ways: `revealAll()` settles every spine segment at `strokeDashoffset: 0` and every row at `is-revealed` (src/styles/timeline-loader.js:271-274), `reset()` retracts to 0 items. `reduceMotion` is read once at creation (line 123-124) and collapses reveal/reset to instant snaps (`animateSegment`, line 195-198). `destroy()` (line 304-313) calls `stop()`, `cancelAnims()`, removes the resize listener, removes the list/svg DOM, and restores `color`/`position`— complete.
- **Grouping:** Fits "data" — it's an ordered feed/list of status events, consistent with the group's "tables, trees and selection" note in spirit (a list, even if not literally tabular).
- **Consistency:** ES5 IIFE, `window`-global, doc comment present (lines 1-31) explaining why (eye follows the line instead of jumping). CSS: one ad-hoc color found — `src/css/timeline.css:30` `box-shadow: 0 0 0 3px rgba(128, 128, 128, 0.18);` is a hand-picked ring color, not a token (should be built from `--tl-accent-soft`/`--tl-accent-rule` or a new ring token). No gradient text, no glow, no hover-scale.
- **Improvements:**
  1. Replace the ad-hoc `rgba(128, 128, 128, 0.18)` ring in `src/css/timeline.css:30` with a token-based value (e.g. a new `--tl-ring` role, or reuse `--tl-accent-soft`).
  2. `onResize` (line 294-301) re-measures and resnaps every segment's dasharray/offset even when nothing changed, on every window resize — fine at this scale, but there's no debounce; for a page with many timelines this fires once per instance per resize event.
  3. Expose a `collapsed`/`onReveal` callback so a consumer can react to each node arriving (currently only the whole controller's `revealed` getter is exposed — no per-step hook).
- **Gaps:** No ability to style individual node states (e.g. "current" vs "done" vs "pending") — every revealed node looks identical. The demo (`animations/components.js:121-136`, "Order Tracker") implies a status tracker (order placed → shipped → delivered) where a "current step" treatment would be expected; the component has no such option.

### sortheader (`src/styles/sortheader-loader.js`)
- **Start/End:** One-shot per click: `cycle()` → `paint(true)` ends at a stable `none`/`asc`/`desc` state with `aria-sort` set (line 52). Reduced motion is read live inside `paint()` on every call (line 57), not once at creation like its siblings — functionally fine since it only gates whether an animation runs, but it's the odd one out (see Consistency). `destroy()` (lines 85-94) cancels anims, clears children, and removes `role`/`tabindex`/`aria-sort`/`data-direction` — complete.
- **Grouping:** Correct fit — this is literally a table column header.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8, though terser than siblings — one line, no options block prose beyond the JSDoc-style comment at line 12). CSS uses only tokens (`src/css/sortheader.css`), no ad-hoc hex, no box-shadow. One inconsistency: every other style in this group checks `prefers-reduced-motion` once at creation and caches it; `sortheader-loader.js:57` re-reads `matchMedia` on every `paint(true)` call instead of caching a `reducedMotion` var at create-time — harmless in practice (the media query doesn't change mid-session for this use) but inconsistent with the pattern documented in CLAUDE.md ("Reduced motion read once at creation") and used by every sibling (timeline line 123, beams line 53, compare line 102, table line 33).
- **Improvements:**
  1. Cache `reducedMotion` once at the top of `create()` instead of calling `matchMedia` inside `paint()` on every invocation, matching the sibling pattern.
  2. `cycle()` always goes `none → asc → desc → none`; there's no option to start the cycle at `asc` only (e.g. a column that should never show "no sort" once touched) — minor, but worth a `allowNone` option if a future table wants it.
- **Gaps:** None relative to siblings — it's the smallest, most focused file in the group and does its one job well. The demo config (`animations/components.js:1189-1203`) is a standalone header with no actual table beside it, so the "aria-sort says which way" behavior can't be seen driving real rows in the playground — only `table-loader.js` demonstrates that end-to-end.

### sortable (`src/styles/sortable-loader.js`)
- **Start/End:** This is a persistent interactive component, not a one-shot/loop animation, so "start/end" doesn't directly apply; the drag gesture ends cleanly in `onUp()` (lines 101-109), clearing the transform and `is-dragging` class. No reduced-motion check anywhere in the file — there's no WAAPI/CSS-transition entrance to collapse, only drag-time `transform` writes that are instantaneous (not animated via a duration), so this is likely fine, but it's worth confirming: `destroy()` (lines 127-132) removes children, classList, and `aria-label`, but does not remove the `pointerdown`/`keydown` listeners added per-row in `build()` — harmless because the rows themselves are detached, but inconsistent with `CompareLoader`/`BeamsLoader`, which explicitly null out all registered handles.
- **Grouping:** Correct fit for "data" — this is literally a reorderable list.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). CSS issue: `src/css/sortable.css:17` `border-bottom: 1px solid rgba(255, 255, 255, 0.05);` is an ad-hoc hairline color rather than a token (should be e.g. `var(--tl-border)` at reduced opacity, or a new hairline token) — the same ad-hoc pattern recurs in `actionlist.css:17` and `:28`, suggesting a missing shared token for "hairline divider inside a raised row."
- **Improvements:**
  1. Replace `rgba(255, 255, 255, 0.05)` in `src/css/sortable.css:17` with a token.
  2. `move()` (lines 68-75) calls `build()` on every single-step move, which tears down and rebuilds all row DOM and re-attaches all listeners — for a long list this is wasteful; an in-place DOM reorder (`insertBefore`) would avoid the rebuild and preserve any consumer-attached state on rows.
  3. The drag affordance only reorders adjacent-ish rows one at a time as the pointer crosses a boundary (line 94-97); there's no visual "drop placeholder" gap — the dragged row's own `transform` is the only feedback, so drops can feel abrupt. A thin inserted placeholder would make the destination clearer.
- **Gaps:** No `onReorder`-style callback distinguishing a completed drag from a completed keyboard move (both call the same `onChange`), and no public `destroy()` cleanup of the per-row listeners as noted above — matches siblings' looseness here (sortheader/actionlist have the same gap), so not unique to this style, but worth fixing across the group together.

### treeview (`src/styles/treeview-loader.js`)
- **Start/End:** Interactive component; toggle state ends cleanly (`toggle()`, lines 70-76) via `hidden`/`aria-expanded`. No animation at all beyond the CSS `transition: transform 160ms` on the twisty icon (`src/css/treeview.css:33`), which is covered by a reduced-motion media query (lines 40-42). `destroy()` (lines 145-150) clears children and `role`/`aria-label` — complete for what little state exists.
- **Grouping:** Correct fit — the canonical "tree" of the group's note.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-8). CSS uses tokens only, no ad-hoc hex. One correctness note: `visibleRows()` (line 107-109) filters by `r.offsetParent !== null`, which is a reasonable "is it visually reachable" check but will also be `null` if the tree itself is inside a `display:none` ancestor (not just a collapsed group) — a edge case, not a group-specific issue.
- **Improvements:**
  1. `expandAll()`/`collapseAll()` (lines 124-143) walk `allRows` and look up each row's child group with `r.querySelector(":scope > [role='group']")` — this re-queries the DOM for every row on every call; caching each row's child-group reference at build time (the way `nodes`/`segments` are cached in `timeline-loader.js`) would be more consistent with sibling style.
  2. No keyboard "Home"/"End" to jump to the first/last visible row (siblings `compare-loader.js` and `table-loader.js` do support Home/End for their own navigation) — would make keyboard parity across the group's interactive styles.
- **Gaps:** No `selected`/multi-select state — `onSelect` fires but there's no visual "selected" marker distinct from focus, unlike `actionlist-loader.js`'s explicit `is-selected` class. For a sibling style whose whole job is "disclosure + selection" this is a reasonable gap to flag since the demo (`animations/components.js:1228-1243`, "Tree View") only exercises expand/collapse, never `onSelect`.

### actionlist (`src/styles/actionlist-loader.js`)
- **Start/End:** Interactive, no animation beyond the CSS `background-color` transition on selection toggle (`src/css/actionlist.css:21`), covered by its own reduced-motion block (lines 49-51). `destroy()` (lines 99-106) clears children and all added attributes — complete.
- **Grouping:** Correct fit — the Primer-style selectable action list is squarely "data & lists."
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9), explicitly naming its provenance ("Primer action list"). CSS issues: `src/css/actionlist.css:17` `rgba(255, 255, 255, 0.05)` ad-hoc hairline (same issue as sortable, see above) and line 28 `background: rgba(147, 146, 144, 0.13);` for `.is-selected` — another ad-hoc tint rather than `--tl-accent-soft` (which already exists at `rgba(250, 249, 245, 0.10)` in base.css:24 and would serve the same purpose).
- **Improvements:**
  1. Replace `rgba(255, 255, 255, 0.05)` (line 17) and `rgba(147, 146, 144, 0.13)` (line 28) with tokens — `--tl-accent-soft` is the obvious fit for the selected-row tint.
  2. `role="listbox"` is set unconditionally (line 34) even though the ternary (`multiple ? "listbox" : "listbox"`) suggests a single-select variant was meant to use a different role (e.g. plain `list`/`menu`) — the ternary is dead code (both branches are identical), which is exactly the kind of "AI slop" CLAUDE.md asks to avoid; either remove the ternary or give it a real second branch.
  3. Arrow-key navigation wraps around via modulo (line 59) but never updates `aria-activedescendant`-style focus management beyond moving `tabindex` — fine for this scale, but there's no Home/End support, inconsistent with `compare-loader.js`'s and `table-loader.js`'s own keyboard handling.
- **Gaps:** None beyond the CSS token issue — the demo (`animations/components.js:1116-1133`, "Action List") plausibly exercises multi-select with realistic file names/sizes.

### actionbar (`src/styles/actionbar-loader.js`)
- **Start/End:** One-shot show/hide: `show()`/`hide()` (lines 48-63) end at `is-up` (opacity 1, translateY 0) or `hidden`. CSS transition (`src/css/actionbar.css:14`) is collapsed to `opacity` only under reduced motion (lines 42-44) — transform removed, which is the correct reduced-motion treatment (no slide, just fade). No JS-side reduced-motion check is needed since there's no WAAPI, only CSS-driven transition — consistent with the "CSS media query is enough" cases elsewhere in the group. `destroy()` (lines 74-80) clears children, classes, and attributes, and explicitly un-hides the element (`el.hidden = false`) before removal, which is a thoughtful touch so a reused container isn't left `hidden`.
- **Grouping:** A borderline case: functionally it's a context-sensitive toolbar driven entirely by another component's selection state, not itself a list/tree/table. It reads as "data" only by pairing with `actionlist`/`sortable`/`treeview` (its sibling is literally "the other half of a selectable list," per its own doc comment at line 4). An argument could be made for "overlays" (it's a floating, conditionally-shown bar, same functional shape as a toast or banner) but keeping it beside `actionlist` for discoverability is reasonable since the two are meant to be composed together.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9). CSS uses tokens throughout, including `--tl-shadow-pop` for its floating elevation (line 11) — correct per the three-tier elevation rule. No ad-hoc hex found.
- **Improvements:**
  1. `show(n)` with `n <= 0` calls `hide()` (line 50) — reasonable, but there's no debounce/guard against rapid `show(3)` → `show(0)` → `show(2)` calls within one animation frame; nothing breaks today, but there's also no `isRunning()` based on transition state (it always returns semantically "false," see Gaps).
  2. `isRunning()` (line 73) always returns `false` — it should reflect whether the enter/exit CSS transition is in flight, the way `sortheader`'s `isRunning` checks `playState` and `beams`'s checks `running && timer != null`. As written it provides no signal at all.
- **Gaps:** `isRunning()` is a stub that never reflects actual transition state (see above) — every other style in the group that has any animation at all (timeline, sortheader, beams, compare, table) ties `isRunning()` to real playback state; actionbar's is the only one that's unconditionally `false` despite having a real CSS transition to track.

### beams (`src/styles/beams-loader.js`)
- **Start/End:** This is a true loop (`loop` option, default `true`) — `cycle()` (lines 147-155) re-triggers itself via `setTimeout` after `durationMs + delayMs`. Because each pass is a fresh WAAPI animation from `strokeDashoffset: len` to `-len` (lines 140-144) rather than a CSS `infinite` keyframe, there is no seam/jump to check for — each pass starts and ends cleanly and the next pass is scheduled, not chained mid-flight. `prefers-reduced-motion` is read once at creation (line 53) and fully disables motion, leaving only the static guide path visible (`tbeam-no-anim` class, line 192-193, matched in `src/css/beams.css:33-35`). `destroy()` (lines 206-213) stops timers/animations, disconnects the `ResizeObserver`, removes the SVG, and restores `position` — complete and thorough, on par with `compare-loader.js`.
- **Grouping:** Poor fit. The group's own note is "tables, trees and selection" (`catalog/groups.js:136`) and every other sibling operates on a list/tree/table/selection of data. Beams is a generic "draw a connector + travel a light between any two DOM elements" primitive — it has no concept of rows, items, or selection, and its demo (`animations/components.js:519-535`, "Connected Nodes", tags `['beams','connect','path','nodes','light','flow','diagram']`) is an architecture-diagram connector (API → Queue), not a data list. It reads much closer to **"scenes"** (decorative, SVG/CSS-only, showcase motion per its own `motion: "showcase"` tag) or arguably **"media"**/a new "diagrams" niche. Recommend moving it to `scenes`, or at minimum re-examining whether "data" is being used as a catch-all for "things with SVG paths between elements."
- **Consistency:** ES5 IIFE, doc comment present (lines 1-17), explicit about *why* it measures DOM rects instead of taking a fixed `d` (layout-reactive endpoints). CSS uses only `currentColor`/opacity, no ad-hoc hex, no gradient, no glow — clean.
- **Improvements:**
  1. Move to the `scenes` or a diagram-specific context per the Grouping note above — as filed, a developer looking for "data" components (tables, selection, trees) will not expect to find a decorative node-to-node connector.
  2. `nodeOf()` (lines 72-78) falls back to `doc.querySelector(ref)` globally when the ref isn't found scoped to `el` — on a page with two Beams instances using the same class name for endpoints, the second instance could silently light up the first instance's elements. Scoping should be strict (fail/skip the pair) rather than falling through to a global match.
  3. `cycle()`'s `setTimeout` reschedule loop has no jitter/visibility check — on a background tab it keeps firing (`setTimeout` degrades but doesn't stop); pairing it with a `visibilitychange` pause would match the "pointer motion is additive" / background-safety spirit of the CLAUDE.md resilience rules, though this is a minor concern since WAAPI itself is cheap when not composited.
- **Gaps:** No `color` per-pair override (all beams in one instance share the single `options.color`/`currentColor`) — if a future "flow diagram" use case wants different-colored beams for different pair types (success/error paths), there's no way to do that today.

### compare (`src/styles/compare-loader.js`)
- **Start/End:** Clear one-shot entrance: `play()` draws the handle line and sweeps the divider from 0 to its start value, ending with `place(target)` and `running = false` (lines 138-166) — the entrance is driven by a 16ms `setInterval`, explicitly chosen over `rAF` because rAF doesn't fire before first paint (documented rationale at lines 136-138, a good "why" comment). `reducedMotion` is read once at creation (line 102) and fully collapses the entrance to an instant placement (line 140). `destroy()` (lines 202-221) is the most thorough in the group: clears the interval, removes both global pointer listeners, removes the handle, resets both layers' clip-paths and classes, restores `color`/`position`/`role`/all aria attributes — a model implementation.
- **Grouping:** Poor fit, similar to beams. The group's note is "tables, trees and selection"; a before/after image comparison slider has none of those — no rows, no hierarchy, no multi-item selection, just two stacked visual layers and a draggable divider. Its own demo is literally named "Photo Compare" (`animations/components.js:243-265`) and its box content is two labeled image panels ("Original"/"Duotone"). This is much closer to **"media"** (pictures that respond to the pointer — the group's own note at `catalog/groups.js:123`) than to data/lists. Recommend moving to `media`.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-23), thorough on accessibility (`role="slider"` with truthful `aria-valuemin/max/now`, line 96-100). CSS issues: `src/css/compare.css:46,52` use `rgba(250, 249, 245, 0.9)` as the *fallback* value for custom properties `--tcmp-line`/`--tcmp-knob` — that literal happens to equal `--tl-paper` (`base.css:17` is `#faf9f5` = `rgba(250,249,245,1)` at full opacity) but is written as a raw rgba rather than referencing the token, so a re-theme that changes `--tl-paper` would silently diverge from Compare's handle color. Line 54 also uses an ad-hoc `filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.45))` rather than one of the three elevation tokens — understandable since `box-shadow` doesn't apply to SVG shapes, but the value should still be derived from `--tl-shadow-soft`'s numbers rather than invented fresh.
- **Improvements:**
  1. Move to the `media` group per the Grouping note — "Data & Lists" is an odd place to look for an image diff/before-after slider.
  2. Fix the fallback literals in `src/css/compare.css:46,52` to reference `--tl-paper` instead of repeating its rgba value by hand.
  3. Derive the knob's `drop-shadow` (line 54) from the soft-elevation token's numeric values for consistency, with a comment noting why it's a `filter` and not `box-shadow`.
- **Gaps:** None functionally — this is one of the most complete, best-documented files in the group; its only real issue is the taxonomy placement.

### picklist (`src/styles/picklist-loader.js`)
- **Start/End:** One-shot per move: `flash()` (lines 99-109) animates the connector's `strokeDashoffset` from ±40 to 0 over 260ms with a fixed easing, ending cleanly via `a.onfinish` clearing the dasharray. There is **no `prefers-reduced-motion` check anywhere in this file** — every other style in the group (timeline, sortheader, beams, compare, table) reads `matchMedia("(prefers-reduced-motion: reduce)")` at least once; picklist never does, so the connector-flash animation always plays regardless of the user's OS setting. `destroy()` (lines 139-146) removes `left`/`middle`/`right`/`connector` and the top-level class — complete for cleanup, but the missing reduced-motion gate is the real defect here.
- **Grouping:** Correct fit — a dual-list transfer control is squarely a "data & lists" pattern, consistent with `actionlist`/`sortable`.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9), naming its research provenance (PrimeReact picklist/orderlist). CSS uses tokens throughout, no ad-hoc hex, no gradient/glow. One structural inconsistency: list items (`<li class="tlpl-item">`, line 87-94) have **no `tabindex`** and no `keydown` handler — moving an item is only possible by mouse/pointer click (`wire()`, lines 123-128, listens for `click` only). Every sibling with discrete rows (`sortable`, `actionlist`, `treeview`) supports full keyboard operation (Alt+Arrow, Space/Enter, Arrow keys respectively); picklist is the one component in the group that is mouse-only.
- **Improvements:**
  1. Add the missing `prefers-reduced-motion` check and skip/instant-complete the `flash()` animation when set, matching every sibling.
  2. Make rows keyboard-operable: give each `<li>` `tabindex="0"`/`role="option"` and a `keydown` handler (e.g. Enter/Space to move the focused item, matching `actionlist-loader.js`'s pattern) — right now there is no way to move an item without a pointer, which is a real accessibility gap, not just an inconsistency.
  3. `move()` calls `render()` on every move (line 116), which rebuilds both `<ul>`s from scratch and loses any item-level focus — once keyboard support is added, focus should be restored to the moved item's new row after `render()`, the way `sortable-loader.js`'s `move()` re-focuses `rows[to]` (line 72).
- **Gaps:** No `moveAll`/`moveAllToTarget` convenience (PrimeReact's own picklist, cited as the research source, offers "move all" buttons) — only single-item transfer exists. Given the doc comment explicitly names PrimeReact as the study source, this is a plausible expected capability that's missing.

### datascroller (`src/styles/datascroller-loader.js`)
- **Start/End:** The skeleton shimmer is a true CSS-driven loop (`@keyframes tlds-shimmer`, `src/css/datascroller.css:60-63`, `animation: tlds-shimmer 900ms linear infinite`) that is disabled under reduced motion via its own media query (lines 81-83) — clean, no JS-side check needed since there's no WAAPI/rAF in the JS file at all. The loading sequence itself (`load()`, lines 84-100) has a clear end: either `appendRows()` + re-observe, or `done = true` with the tail and sentinel hidden — a well-defined terminal state when the feed is exhausted. No `destroy()` leak: `IntersectionObserver` is disconnected (line 130) and all four appended nodes (`list`, `tail`, `sentinel`, `more`) are removed (lines 132-135).
- **Grouping:** Correct fit — infinite list with lazy loading is squarely "data & lists."
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9). CSS uses tokens throughout; the one `linear-gradient` (`datascroller.css:57`) is a shimmer sweep built from `var(--tl-border)`, not an ad-hoc hex and not "gradient text" — compliant with the unslop rule (that rule targets gradient *text*/decorative glows, not a token-built loading shimmer, which is the standard skeleton pattern used elsewhere in the library per `src/styles/*skeleton*`).
- **Improvements:**
  1. `observe()` is called both initially and again after every successful `appendRows()` (line 98), each time doing `if (io) io.disconnect();` then creating a *new* `IntersectionObserver` (lines 105-109) — reusing the same observer instance and just re-observing the (same) sentinel node would avoid the churn of constructing a fresh observer object on every page load.
  2. The 8-second-style "handler never responds" safety net that `terminal-loader.js` has (a timeout that force-resolves a stuck handler) is absent here — if a consumer's `loadMore` callback never calls `done(...)`, the tail spins (`is-loading` class) forever with no recovery path. Given the sibling `terminal-loader.js` already established this exact pattern (line 88: `global.setTimeout(function () { done(null); }, 8000);`), adding the same safeguard here would be a direct, low-risk consistency fix.
- **Gaps:** None beyond the above — the demo (`animations/components-2.js:151-186`, "Data Scroller") uses a `pages` array of plausible article-style titles and dates and genuinely exercises the loadMore flow with a real 420ms delay, which is a solid, non-fake demo.

### terminal (`src/styles/terminal-loader.js`)
- **Start/End:** There's no entrance/exit animation to evaluate for Start/End in the "does it finish cleanly" sense — the caret blink (`@keyframes tlte-blink`, `src/css/terminal.css:53-56`) is a CSS `infinite steps(1)` loop with a clean 0/1 opacity toggle (no interpolation, so no mid-step visual artifact) and is disabled under reduced motion (lines 58-60). The 8-second runaway-handler timeout (line 88) is a good defensive end-state guarantee: a command always eventually "finishes" even if the consumer's `onCommand` never calls `done`. `destroy()` (lines 99-103) removes `scroll` and `line` (which contains the input and caret) — but the pending `setTimeout` from an in-flight command is not cleared on `destroy()`, so if `destroy()` is called while a command is running, `done(null)` still fires 8 seconds later against now-detached DOM nodes (harmless, since `print()` on a detached `scroll` just does nothing visible, but it's a stray timer the way `beams`/`compare`/`timeline` are careful to avoid).
- **Grouping:** Weak fit. A command-line/REPL console is not a table, tree, or selection structure — it doesn't operate on an item list at all. Its own doc comment cites "primereact terminal" as its lineage, but PrimeReact itself files Terminal under its "Panel"/"Misc" components, not alongside its DataTable/data-grid family. It would sit more naturally in its own category or alongside `command-loader.js` (command palette, filed under `overlays`) given both are keyboard-input-driven, transcript-producing UI — "terminal" has much more in common functionally with a command palette than with a sortable table.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-9). CSS issue: `src/css/terminal.css:43` sets `.tlte-input { outline: none; }` on the real `<input>` element and supplies **no `:focus-visible` replacement anywhere in the file** — every other interactive style in this group (`sortheader.css:17`, `sortable.css:27`, `treeview.css:23`, `actionlist.css:26`, `actionbar.css:39`, `table.css:56-59`) defines an explicit `:focus-visible` outline using `--tl-accent`. Terminal's input is the one focusable element in the whole group with its native focus ring suppressed and nothing standing in for it — a real accessibility regression, not just a style inconsistency.
- **Improvements:**
  1. Add `.tlte-input:focus-visible { outline: 2px solid var(--tl-accent); outline-offset: ...; }` (or style the parent `.tlte-line` on `:has(.tlte-input:focus-visible)` if outline-on-input looks wrong against the monospace line) — this is the single highest-priority fix in the whole group's CSS.
  2. Clear the runaway-handler `setTimeout` in `destroy()` (store its id and `clearTimeout` it, mirroring how `compare-loader.js` clears `sweepTimer` and `beams-loader.js` clears its `timer`).
  3. Reconsider the group placement per the Grouping note — it may belong with `command-loader.js` under `overlays`, or in a future small "consoles" niche, rather than "Data & Lists."
- **Gaps:** The demo config (`animations/components-2.js:188-200`, "Terminal") supplies only `prompt` and `greeting`, with **no `onCommand` handler** — typing anything into the live playground card will echo the typed command but never print a response (the `onCommand` callback branch at line 74 returns early when it's not a function), so the component's actual headline feature ("you own the command handler; this owns the transcript") is not demonstrated at all in its own demo. This is the clearest "demo doesn't show what the style claims to do" gap found in the whole group — at minimum the demo should wire a toy `onCommand` (e.g. `help`, `clear`, `echo <text>`) so the card is interactive in a meaningful way.

### table (`src/styles/table-loader.js`)
- **Start/End:** The one motion is the FLIP-lite row reorder on sort (`paint(animate)`, lines 137-182): old positions are measured, the DOM is rebuilt, new positions are measured, and each moved row is given a one-time `transform` that is cleared on the next frame with a 160ms transition (lines 169-181) — a clean, self-terminating animation with no loose end (no `transitionend` listener is needed since the inline style is simply overwritten once). `reduced` is read once at creation (line 33) and collapses the FLIP both via a JS-side skip (`animate && !reduced`, line 139) and belt-and-suspenders via the CSS media query (`table.css:113-117`) — "collapsed twice over," exactly as the CSS file's own header comment (line 3) states. No `destroy()` leak: the only async handle is the `requestAnimationFrame` scheduled per moved row (line 176), which is extremely short-lived and self-clears; `destroy()` (lines 203-206) clears the class and `innerHTML`, though it does not reset `el.dataset.tltbBuilt` (set at line 48), which is a harmless but slightly loose end if the same `el` is later re-created by a caller that checks that flag itself.
- **Grouping:** Correct, central fit — a sortable `<table>` is the canonical "data & lists" component and the one other styles in this group (`sortheader`, `sortable`) are clearly in support of.
- **Consistency:** ES5 IIFE, doc comment present (lines 1-11), explicitly cross-references its own motion vocabulary to `flipmove` ("the same transform vocabulary as the flipmove style, at state-change scale") — exactly the kind of *why* comment CLAUDE.md asks for. CSS uses tokens throughout, no ad-hoc hex, no gradient/glow, elevation not applicable (flat surface, no shadow needed). The sort-direction marker is a hand-drawn CSS triangle (`table.css:62-75`) rather than an inline SVG stroke path — this breaks the repo-wide "SVG iconography, always... never CSS-drawn pseudo-icons" rule (CLAUDE.md, Design rules section), and is inconsistent with `sortheader-loader.js` literally two files away, which draws its sort arrow as a real `<svg>`/`<path>` that animates in (lines 33-46 of `sortheader-loader.js`).
- **Improvements:**
  1. Replace the CSS border-triangle sort marker (`table.css:62-75`) with the same inline SVG arrow approach `sortheader-loader.js` already uses, for both rule-compliance and visual/motion consistency between the two sibling sort affordances.
  2. Clear `el.dataset.tltbBuilt` in `destroy()` (line 203-206) so a destroyed-and-recreated table doesn't rely on the caller never re-checking that internal flag.
  3. `sortBy()` always does a full `rows.sort()` + full re-render (`paint(true)`, line 130) even for a no-op re-sort of an already-sorted column by the same key/direction — not a bug, but for large row counts a short-circuit (compare current `sortKey`/`sortDir` against the requested ones before re-sorting) would avoid unnecessary FLIP churn.
- **Gaps:** No column resizing, no multi-column sort, and no row-selection/checkbox column — all reasonable future asks given the component explicitly positions itself as "the tabular-data component the audit flagged as the form family's neighbour gap," but none are implemented yet; worth a `docs/ROADMAP.md` entry rather than scope creep here. The demo's mock data (`animations/components-2.js:248-262`, services/env/deploys) reads as entirely plausible real data — no issues there.

---

## loaders — Loaders

### orbit (`src/styles/orbit-loader.js`)
- **Start/End:** Loop is seamless — the dashoffset tween runs exactly `-total`/`total`, congruent with the dasharray period (lines 146-153), so there is no jump at the seam, and the metronome mode's final keyframe (`-(i+1)*slice`, line 143) is also congruent mod `total`. `destroy()` (lines 188-193) cancels both animations and clears every inline style it set. `prefers-reduced-motion` is read once at creation (lines 125-126) and makes `start()` a no-op (line 171) — but this does not collapse to a visible resting state: `.orbit-loader-thread` defaults to `opacity: 0` and only reaches `opacity: 1` via the `is-active` class added in `start()` (base.css lines 109-117), which never runs under reduced motion. The net effect is the thread never becomes visible at all, not "a sensible static/resting state."
- **Grouping:** Correctly in loaders — a classic path-crawling spinner.
- **Consistency:** ES5 IIFE/window-global, correct. Doc comment at top explains the "why" (why one dasharray/dashoffset tween, not a separate shape) and documents every option with defaults. Options (`durationMs`, `color`, `strokeWidth`, `direction`, `activeClass`, `autoStart`) match sibling naming exactly. No ad-hoc hex in CSS (uses `currentColor`).
- **Improvements:**
  1. Give reduced motion a real resting frame instead of invisibility — e.g. add `is-active` (or a dedicated class) so the thread/guide render statically at `segmentFraction`'s position, matching how `skeleton` and `gyro` handle reduced motion.
  2. `update()` (line 84) silently no-ops `breathe`/`breatheMs` live changes that require a `beginAnimation()` restart only when `wasRunning` — a mid-breath retune still visibly resets the breathe animation's phase; document this or dedupe with the lap restart.
  3. The `breathe` option is real but undemoed in `animations/*.js` except via `looping-shapes.js` (one entry) — add a `looping.js` demo so the metronome-adjacent "breathing outline" mode gets playground visibility alongside `steps`.
- **Gaps:** None relative to siblings — it's the most complete option set in the group (the core other path-based styles extend from).

### dot (`src/styles/dot-loader.js`)
- **Start/End:** Loop is seamless (rAF position wraps via double-mod, lines 168-171). `destroy()` (lines 274-285) removes every dot/twin/ghost it created and clears inline fills. Reduced motion checked once at creation (lines 148-149); like orbit, `start()` is a no-op and dots never reach `opacity: 1` (dot.css: `opacity: 0` default, `.is-active` only added in `start()`), so again nothing is shown rather than a static resting dot.
- **Grouping:** Correctly in loaders.
- **Consistency:** ES5 IIFE, consistent `durationMs`/`color`/`activeClass`/`autoStart` naming with orbit. Doc comment thorough. CSS has no ad-hoc hex. The ticker integration (`global.TraceLoopInternals.tickerAdd`, lines 244-246) is the one style in this group using a shared rAF ticker rather than its own `requestAnimationFrame` call — worth confirming other rAF-driven siblings (none currently; ripple/pulse/typing are WAAPI) don't need the same treatment for consistency as more get added.
- **Improvements:**
  1. Same reduced-motion gap as orbit — give the dot(s) a static resting position/opacity instead of full invisibility.
  2. `relay` is "ignored when `crossing` is also set" (per the doc comment, lines 60-65) but this isn't enforced or warned anywhere in code — a caller passing both silently gets `crossing` behavior with no signal that `relay` was dropped.
  3. `wobble`/`trail`/`crossing`/`relay` are four distinct visual modes layered onto one `create()`; consider documenting which combinations are mutually exclusive in one place (currently scattered across inline comments at lines 60-69, 193-207, 208-215) rather than only in the frame loop.
- **Gaps:** None relative to siblings.

### ripple (`src/styles/ripple-loader.js`)
- **Start/End:** Each ring's animation has period `durationMs` and the stagger (`delay: i * durationMs / circles.length`, line 115) persists forever since every ring loops on the same period — no jump. `destroy()` (lines 127-131) cancels animations and removes the injected SVG. Reduced motion checked once (lines 94-95); again `start()` no-ops and rings stay at `opacity: 0` (ripple.css), so nothing renders under reduced motion rather than a resting ring.
- **Grouping:** Correctly in loaders.
- **Consistency:** Container-based `create()`/`wrap()` alias, matching pulse/typing's pattern exactly (line 149: `wrap: create`). `durationMs`/`color`/`strokeWidth`/`activeClass`/`autoStart` match siblings. Doc comment explains why it's a sibling file and the mechanics. No ad-hoc hex.
- **Improvements:**
  1. Reduced-motion resting state: show one static ring at `startScale` instead of nothing.
  2. `startScale` (default 0.15) and `rings` beyond the default 3 are never exercised in any `animations/*.js` config — the only demo (`"Ripple"`, animations/looping.js:88-100) uses the defaults for both; add a second demo varying `rings`/`startScale` so Tune's empty-state risk (an option nobody has seen exercised) doesn't go unnoticed.
  3. `wrap: create` alias (line 149) has no comment restating *why* at its definition site the way pulse/typing do inline — it only appears right above the assignment; fine as-is, but if another ripple-like style is added, keep the one-line "nothing for wrap() to build" comment pattern.
- **Gaps:** No `guideOpacity`/offset-style option — not needed since rings radiate from center rather than tracing a path, so this is not a real gap, just a structural difference from path-based siblings.

### pulse (`src/styles/pulse-loader.js`)
- **Start/End:** Rings loop with a half-period stagger (line 186) that holds forever since all rings share one period. `destroy()` (lines 214-218) cancels animations and removes the SVG. Reduced motion checked once (lines 163-164); same gap as the rest of the group — `start()` no-ops, rings/dot stay at `opacity: 0` default (no inline opacity set until the animation runs), so nothing is visible rather than a resting halo.
- **Grouping:** Correctly in loaders.
- **Consistency:** `create`/`wrap` alias matches ripple/typing. Options (`durationMs`, `strokeWidth`, `color`, `activeClass`, `autoStart`) match siblings; `rings`, `minScale`, `maxOpacity`, `dot` are pulse-specific and reasonably named. No ad-hoc hex — the shape-aware rounded-rect path (lines 110-117) computes purely from the container's own computed style, not a hardcoded color/radius.
- **Improvements:**
  1. Same reduced-motion visibility gap as the rest of the group.
  2. The shape-aware branch (lines 101-130) reads `el.clientWidth`/`clientHeight` and `getComputedStyle(...).borderTopLeftRadius` at creation only — if the container is resized or its border-radius changes after `create()`, the ring silhouette goes stale (no `ResizeObserver`, unlike `scrollvelocity`). Worth a one-line doc caveat at minimum, since `scrollvelocity-loader.js` demonstrates the `ResizeObserver` pattern already used elsewhere in the group.
  3. `maxOpacity`/`minScale` are demoed only via the "Pulse Badge" config (animations/looping.js:222-231); the shape-aware rounded-rect branch (the most novel part of this file) has no playground demo at all on a rounded container — add one so that code path gets visual verification.
- **Gaps:** None relative to siblings.

### chase (`src/styles/chase-loader.js`)
- **Start/End:** Seamless — dasharray period is `total` by construction (line 78: `gap = total/segments - seg`), and the dashoffset tween is `-total`/`total` (lines 100-101), congruent with that period. `destroy()` (lines 110-115) clears dasharray/stroke/strokeWidth. Reduced motion checked once (lines 89-90); `start()` no-ops and the dashes "sit still on the path" per the doc comment (line 52) — but since `.orbit-loader-thread` defaults to `opacity: 0` and `is-active` is only added in `start()` (never called), the dashes don't actually sit visibly still, they're invisible, contradicting the doc comment's own claim.
- **Grouping:** Correctly in loaders — same family as orbit, just multi-dash.
- **Consistency:** ES5 IIFE, `durationMs`/`color`/`strokeWidth`/`direction`/`activeClass`/`autoStart` exactly match orbit/handshake naming. Doc comment explains why it's a sibling file rather than an orbit option. `wrap()` resolves `OrbitLoaderShapes` shape specs (lines 146-152) exactly like orbit's convenience layer, good consistency. No ad-hoc hex.
- **Improvements:**
  1. Fix the doc-comment vs. behavior mismatch directly: either make reduced motion actually show the dashes statically (matching the comment), or correct the comment to say "the dashes stay invisible."
  2. `segmentFraction` silently clamps to `0.9/segments` (lines 74-76) with no return value or warning to the caller — a caller who asked for a specific fraction and got a smaller one has no way to detect the clamp happened short of comparing it themselves; consider exposing the effective fraction on the returned controller.
  3. Only two demos exist (`Chase Triple`, `Chase Word` in animations/looping.js:232-261) and neither varies `direction: "reverse"` — add a reverse-direction demo since `direction` is a documented option here and tested elsewhere (orbit's "Underline Sweep").
- **Gaps:** No `steps`/metronome mode or `breathe` option that orbit has — reasonable, since chase's whole identity is the multi-dash formation, not a candidate for either.

### typing (`src/styles/typing-loader.js`)
- **Start/End:** Loop holds forever via per-dot stagger on a shared period (line 112), same pattern as ripple/pulse. `destroy()` (lines 124-128) removes the injected SVG. Reduced motion checked once (lines 89-90); same group-wide gap — `start()` no-ops, dots stay at `opacity: 0` (typing.css) rather than resting visibly mid-bounce.
- **Grouping:** Correctly in loaders — the canonical "typing…" indicator.
- **Consistency:** `create`/`wrap` alias matches ripple/pulse exactly. `durationMs`/`color`/`activeClass`/`autoStart` match siblings; `dots`, `staggerMs`, `lift`, `dotRadius` are reasonably named and match `dot-loader.js`'s own `dots`/`dotRadius` naming for the analogous concepts. No ad-hoc hex.
- **Improvements:**
  1. Same reduced-motion visibility gap as the rest of the group.
  2. `lift` is clamped to `[0, 1]` (line 55) but documented only as "how high a dot rises, as a fraction of the SVG's height" — doesn't say what happens at the extremes (0 = no bounce at all, which is a valid but unstated degenerate case); worth one clause.
  3. Single demo in `animations/looping.js` (lines 71-85) and one in `scenes.js`/`scenes-11.js` as embedded chat UI — none varies `dots` count or `staggerMs`; low risk but a second demo at e.g. `dots: 5` would catch spacing math regressions (`step = 100 / (dots + 1)`, line 75) that a 3-dot demo can't surface.
- **Gaps:** None relative to siblings.

### handshake (`src/styles/handshake-loader.js`)
- **Start/End:** The keyframe timeline (lines 112-118) ends each cycle back at `dash(0)`/`offset(0)` for both paths, so consecutive iterations are seamless. `destroy()` (lines 140-146) restores the original path's opacity and removes the cloned second path. Reduced motion checked once (lines 95-96); `start()` no-ops, and since `pathA`/`pathB` get inline `opacity: 0.8` set unconditionally at creation (lines 83-84, before any reduced-motion check), the two segments are actually visible but static at zero dash-length (`dash(0)` is the default dasharray state until `start()` runs) — this is the one style in the group whose reduced-motion behavior actually matches "nothing moves" rather than "nothing renders," because handshake sets its opacity inline rather than relying on an `is-active`-gated CSS default.
- **Grouping:** Correctly in loaders.
- **Consistency:** `durationMs`/`color`/`strokeWidth`/`activeClass`/`autoStart` match orbit/chase. `meetAt`/`overlap` are handshake-specific and clearly documented (lines 42-47). No dedicated CSS file — correctly relies on `orbit-loader-thread`/`orbit-loader-path` from base.css, same as chase; consistent with the "path-based, no separate stylesheet" pattern.
- **Improvements:**
  1. `prevOpacity` is saved only from `pathEl` (the original, becomes `pathA`) before the unconditional `opacity: 0.8` override (lines 82-84); if a caller's path had no inline opacity (`""`), destroy correctly restores `""`, but if the *class* (not inline style) set an opacity, that's untouched and fine — this is correct, but worth a one-line comment next to `prevOpacity` since it's easy to assume the clone (`pathB`) needs the same restoration logic (it doesn't, since `pathB` is fully owned and removed).
  2. Only one demo exists (`"Handshake"` in animations/looping-shapes.js) and it uses defaults for `meetAt`/`overlap` — add a demo with `meetAt` off-center (e.g. 0.75) to verify the asymmetric-meeting-point math visually.
  3. `pathB.setAttribute("class", pathEl.getAttribute("class") || "")` (line 76) copies the class string at clone time but not the `is-active` state if the caller passed a path that was already mid-animation from another controller — an edge case, but worth a guard or a comment ruling it out.
- **Gaps:** None relative to siblings — it's the only two-mover choreography in the group by design.

### skeleton (`src/styles/skeleton-loader.js`)
- **Start/End:** The shimmer band's translateX loop is a simple two-keyframe infinite WAAPI animation per bar (lines 103-109); each bar loops independently with a fixed stagger delay, which holds forever by construction. `destroy()` (lines 121-127) removes the frame and restores color. Reduced motion is read once (lines 90-91) and, unlike every other style audited above, correctly collapses to a real static resting state: `el.classList.add("tsk-no-anim")` (line 92) triggers `skeleton.css`'s `.tsk-no-anim .tsk-band { display: none }`, leaving the gray placeholder blocks themselves fully visible and readable as "content is coming" — exactly the "sensible static state" the audit criteria ask for.
- **Grouping:** Correctly in loaders — the textbook loading placeholder.
- **Consistency:** Container-based `create`/`wrap` alias (line 146) matches ripple/pulse/typing. `durationMs`/`staggerMs`/`color`/`autoStart` match sibling naming. Adds `aria-busy`/`aria-hidden` accessibility handling that no other style in this group does (lines 57, 68, 81) — a positive outlier other container styles could learn from, not a consistency problem.
- **Improvements:**
  1. `skeleton.css`'s `.tsk-block` background (`rgba(128, 128, 128, 0.22)`, line in skeleton.css) and `.tsk-band`'s fallback (`var(--tsk-band, rgba(255, 255, 255, 0.16))`) are ad-hoc rgba values rather than tokens from `base.css` — every other loader in this group uses `currentColor`/`fill: currentColor` exclusively. Define `--tl-skeleton-block`/`--tl-skeleton-band` tokens (or reuse an existing muted role like `--tl-border`) instead of the inline rgba fallbacks.
  2. `startScale`-equivalent tuning for skeleton (`shortLast`, `avatar`) is only demoed with `avatar: true` (animations/looping.js:270-275) — no demo shows `avatar: false, shortLast: false` or a `rows: 1` single-line skeleton, both real supported configurations.
  3. `isRunning()` (line 129) returns the `running` flag but doesn't account for `reducedMotion` — calling `start()` under reduced motion silently returns (`running` never set to `true`, line 99), so `isRunning()` correctly reports `false`; this is fine, just worth a one-line comment since every other style in the group repeats this same `reducedMotion ||` guard pattern and a future refactor could accidentally reorder the checks.
- **Gaps:** None relative to siblings — if anything it's the most accessibility-complete style in the group.

### marquee (`src/styles/marquee-loader.js`)
- **Start/End:** The seamless-loop math is correct: the track travels exactly one copy's width (`span = first.getBoundingClientRect().width + gap`, line 95) per cycle, so the wrap point is invisible. `destroy()` (lines 154-162) cancels the animation, detaches the track, and restores the caller's original children — but it never removes the `pointerenter`/`pointerleave`/`focusin`/`focusout` listeners added at lines 148-151 when `pauseOnHover` is true. Those listeners stay attached to `el` after `destroy()`, calling `pause()`/`resume()` against a controller whose `track`/`anim` have been torn down — `pause()` (line 135-139) checks `running` first so it no-ops safely, but this is still a real listener leak on `el`, unlike `scrollvelocity-loader.js`'s `destroy()` (lines 220-222) which correctly removes the equivalent listeners. Reduced motion is read once (lines 84-86) and correctly collapses to a real static row via `tmq-no-anim` (marquee.css: mask removed, `overflow-x: auto`) — another good resting-state example.
- **Grouping:** Weakest fit of the twelve. The loaders group's own note is "waiting, drawn" and its sibling styles all communicate a loading/pending state; a marquee's function is "scroll content endlessly" (logos, announcements, price feeds per its own doc comment, lines 2-3) — it does not represent waiting at all. Per `catalog/groups.js`'s binding rule ("grouped by what it does, never how it looks"), this reads closer to a `scenes`/decorative-loop candidate, or its own "ticker/display" niche, than a loading indicator. Worth a deliberate call: either the loaders group's scope is intentionally "anything that loops forever" (broader than "waiting"), in which case the group's `note: "waiting, drawn"` text is misleading and should be revised, or marquee/scrollvelocity belong elsewhere.
- **Consistency:** Container-based `create`/`wrap` alias matches siblings. `speed` (px/s) replaces `durationMs` because the loop length is content-dependent, not fixed — a reasonable, documented deviation (lines 33-35) rather than an oversight. `color`/`autoStart` match sibling naming. No ad-hoc hex (`marquee.css`'s gradient mask uses `#000`/`transparent` for an alpha mask, not a color gradient, so it does not violate the no-gradient-text/no-glow rule).
- **Improvements:**
  1. Remove the `pointerenter`/`pointerleave`/`focusin`/`focusout` listeners in `destroy()` (add the mirror of lines 148-151 there), matching the pattern already proven correct in `scrollvelocity-loader.js`.
  2. `attempt()`'s retry loop (lines 113-125) gives up silently after 60 tries (~1s) with no error, warning, or callback — a host that never becomes measurable leaves the controller in a permanently non-running state with no signal to the caller; consider logging a console warning on give-up, which `scrollvelocity-loader.js` could also use since it has a similar measurement dependency.
  3. `second.setAttribute("aria-hidden", "true")` (line 75) hides the whole clone group, which is correct, but the clones' interactive children (if a marquee item were a link/button) stay in the tab order unless also given `tabindex="-1"` — worth a guard for consumers who pass focusable content, even though the demoed use case (plain text logos) doesn't surface it.
- **Gaps:** No `pauseOnHover`-equivalent "pause when offscreen"/IntersectionObserver handling that `scrollvelocity-loader.js` has (lines 179-186) — a marquee scrolling behind other content or off-screen keeps animating indefinitely, burning a WAAPI animation for no visible benefit, where its sibling already solved this.

### scrollvelocity (`src/styles/scrollvelocity-loader.js`)
- **Start/End:** The rAF loop wraps `offset` modulo `unitWidth` (lines 145-146), so the loop point is seamless as long as `unitWidth` stays accurate (kept in sync via `ResizeObserver`/`buildCopies()`, lines 193-199). `destroy()` (lines 215-228) is the most complete in the group: it disconnects the `IntersectionObserver` and `ResizeObserver`, removes the resize/visibility/pointer listeners, cancels the rAF, restores the caller's original children, and resets the container's class/color — a model other container styles in this group (marquee) should match. `prefers-reduced-motion` is read once at creation (lines 58-62) and correctly leaves the row static and readable (never starts the rAF loop, content stays in place) — a proper resting state.
- **Grouping:** Same concern as marquee: this is a scroll-coupled content ticker, not a loading/waiting indicator. Its own doc comment (lines 2-5) describes it as answering "the page," not communicating a pending state — functionally it's closer to a scroll-driven display effect than a loader. Flagging the same grouping question raised for marquee.
- **Consistency:** `speed`/`gap`/`color`/`autoStart` match marquee's naming for the shared concepts (both use `speed` in px/s, unlike gyro's unrelated `speed` as a 0–3 multiplier — a naming collision worth resolving across the group: "speed" means two different things in gyro vs. marquee/scrollvelocity). `reactivity` is a scrollvelocity-specific, well-documented addition (lines 34, 40-44). No ad-hoc hex (gradient mask is an alpha mask, same as marquee's). Doc comment is unusually thorough about attribution — explicitly credits the Magic UI technique it's inspired by and states it was rewritten from scratch (lines 11-14), which is exactly the project's "scrape for inventory, never for code" rule applied correctly.
- **Improvements:**
  1. Resolve the `speed` naming collision with `gyro`'s `speed` option (px/s vs. unitless multiplier) — not fixable without a breaking rename, but worth a glossary note in `docs/STYLES.md` so consumers don't assume the same unit across styles.
  2. `onResize()` (lines 194-199) computes `unitWidth` twice (once before the `buildCopies()` call, once after, lines 196 and 198) — the first computation is dead code since `buildCopies()` immediately overwrites `copies`; simplify to one measurement after the rebuild.
  3. Single demo (`"Velocity Row"`, animations/looping.js:301-323) never exercises `pauseOnHover: true` or `direction: "right"`, both real options — add a second demo covering at least one of them.
- **Gaps:** None relative to its closest sibling (marquee) — if anything scrollvelocity is the more complete implementation and marquee should borrow its cleanup/observer patterns (see marquee's Gaps above).

### kinetictext (`src/styles/kinetictext-loader.js`)
- **Start/End:** The bob/skew loop is a symmetric 3-keyframe WAAPI animation per letter returning to its start state (lines 60-66), so it loops seamlessly. `destroy()` (lines 83-89) cancels animations, clears the container, and removes the `role`/`aria-label` attributes it added. Reduced motion is read once at creation (lines 34-35) and `start()` no-ops (line 57) — but since letters are plain `<span>` text nodes with no opacity/transform state tied to the `is-active`/running flag (unlike the SVG-based styles), the text itself is always visible regardless of whether the animation is running. This means kinetictext is actually the cleanest reduced-motion story in the whole path/dot/ripple/pulse/typing/chase/handshake family: the word "Loading" just sits there, readable, with no animation — a genuine static resting state, achieved almost by accident because it's DOM text rather than an SVG stroke gated by `opacity: 0`.
- **Grouping:** Fits loaders well — its own doc comment (lines 2-5) explicitly frames it as a loader alternative to a spinner, and its one demo (`animations/components.js:1614-1623`) is tagged `['loader', 'text', 'kinetic', 'typography', 'loop', 'bob']` and `group: "loaders"`. Worth noting its demo config lives in `animations/components.js` rather than `animations/looping.js` (where every other style in this group's demos live) — functionally harmless since the config object itself declares `group: "loaders"` and the playground reads that field, not the file it's defined in, but it's an organizational inconsistency: `animations/looping.js`'s own header comment (lines 1-11) frames itself as the home for "looping configs," and kinetictext is a looping config that ended up filed elsewhere.
- **Consistency:** This is the weakest-consistency file in the group. It has no `color` option at all (every one of its eleven siblings supports `color`, either via `currentColor` override or, for gyro, `tone`) — the letters inherit `currentColor` from CSS with no way to override it per-instance the way `orbit`/`dot`/`ripple`/`pulse`/`typing`/`chase`/`handshake`/`skeleton`/`marquee`/`scrollvelocity` all allow. It also has no `activeClass` option and no `autoStart` documented in the doc comment (though `autoStart !== false` is implemented at line 75, it's missing from the options list at lines 14-21) — every sibling's doc comment lists `autoStart`. The top-of-file doc comment (lines 1-9) is noticeably thinner than every sibling's — it doesn't explain *why* this needs to be its own file/mechanism the way orbit/dot/ripple/handshake do, just what it does.
- **Improvements:**
  1. Add a `color` option (`if (options.color != null) el.style.color = options.color;`, matching skeleton/marquee's exact pattern) so kinetictext can be recolored like every sibling.
  2. Document `autoStart` in the options doc comment (currently implemented but undocumented) and add the "why a separate file" rationale the rest of the group's headers carry — right now a reader can't tell from the comment alone why this isn't, say, an option on typing-loader.
  3. Move its demo entry from `animations/components.js` to `animations/looping.js` for organizational consistency with the rest of the group's demos, or add a comment in `looping.js`'s header noting kinetictext is the one loaders-group exception and why.
- **Gaps:** No `strokeWidth`-equivalent sizing option (e.g. font-size is entirely up to the host CSS, which is fine) and no `activeClass` hook for CSS-side fade-in/out that every SVG-based sibling provides via `is-active`.

### gyro (`src/styles/gyro-loader.js`)
- **Start/End:** The ring rotation angles are pure functions of shell time `t` (`ringMatrix`, lines 186-192), so the loop is continuous and gapless by construction (no explicit "lap" to seam). `destroy()` (lines 250-253) delegates to `shell.destroy()` (the shared WebGL foundation) and removes its own class — consistent with the "the shell owns the GL context" pattern. Reduced motion is read once at creation (lines 103-104) and, per its own doc comment (lines 22-24), correctly renders a complete static first frame at staggered resting angles (`ringMatrix`'s `reduced` branch, line 188) rather than either running slow or vanishing — this is the single best reduced-motion implementation in the entire group, and the only one of the twelve that explicitly satisfies "the frame is complete on the first paint" as called for by this repo's own Resilience Rules.
- **Grouping:** Fits loaders — explicitly documented and tagged as a loader (`animations/looping.js:324-336`, tags include `'loader'`).
- **Consistency:** This is a structurally different mechanism (WebGL via `src/webgl/gl-core.js`) from every other style in the group (SVG/WAAPI/rAF), which the doc comment explains (lines 9-13) — a legitimate architectural exception, not an oversight, since "WireGlobe" and other GL styles share this foundation elsewhere in the catalog. That said, its options (`rings`, `speed`, `dots`, `zoom`, `tone`) share no names with the rest of the group except `rings`/`dots`, and even those mean different things: siblings' `rings`/`dots` option values of "how many of this shape" line up conceptually, but `speed` here is a 0–3 rate multiplier where marquee/scrollvelocity's `speed` is literal px/s, and there is no `durationMs`, no `color` (there is `tone`, a 0–1 grayscale value, not a CSS color), and no `activeClass`/`autoStart` documented at all (though `start`/`stop`/`pause`/`resume` exist on the returned controller, mirroring the shell's own API rather than this group's `start()`/`stop()`/`isRunning()` convention — it does implement `isRunning()`, `start()`, and `stop()`, so the controller shape is actually compatible, just undocumented as such).
- **Improvements:**
  1. Accept a `color` option that maps a hex/CSS color into the `tone` uniform (or accepts `tone` as an alias) so gyro doesn't require learning a separate color mechanism from every sibling — even a simple luminance-derived `tone` from a passed hex would close this gap without changing the shader.
  2. Document `autoStart` behavior explicitly — `create()` never calls `shell.start()` itself at the end (there's no `if (autoStart) start();` call visible in the file, unlike every sibling); confirm whether `Core.shell()`'s own `draw` callback wiring auto-starts the shell, and if so, state that in the doc comment, since every sibling explicitly documents `autoStart (default true)`.
  3. Only one demo exists (`"Gyroscope"`, animations/looping.js:324-336) using default `zoom`/`tone` — add a second demo varying `zoom` or `tone` so those code paths get playground coverage, matching the "at least one demo per meaningfully different option" bar the rest of the group mostly clears.
- **Gaps:** No `strokeWidth` equivalent (ring line width is hardcoded via `g.lineWidth = 1`, line 225, and WebGL line width is notoriously unreliable across GPUs/browsers at values >1 anyway, so this may be an intentional constraint rather than a gap — worth a one-line comment saying so if intentional).

---

## transitions — Transitions

### page (`src/styles/page-loader.js`)
- **Start/End:** Two real defects. (1) `done()` (lines 291–325) opens with `if (!running || variant !== "bar") return;` — for every wipe variant (`curtain`, `iris`, `slide`, `bars`) `done()` is a hard no-op. The module's own doc comment advertises exactly two calls, `start()`/`done()`, as the whole API (lines 13–22), but for four of the five variants `done()` cannot ever signal "the real data arrived" — the cover just keeps auto-cycling on its own `restMs` timer via `runCycle()` until `stop()` is called. (2) Rapid re-trigger: `start()` (lines 270–284) never cancels `fadeAnim`, the in-flight sweep-and-fade `Animation` created inside `done()` (line 303). Calling `start()` again immediately after `done()` (a very plausible sequence — fetch finishes, you call `done()`, a *new* fetch starts, you call `start()`) leaves the old `sweep` animation still writing `strokeDasharray`/`opacity` via WAAPI on the same `<path>` while the new `tick()` rAF loop simultaneously writes the same properties via `bar.style.*` — a real glitch, not just theoretical. Reduced motion is read once at creation (lines 144–145) and gates the only entry point, `start()` (line 271), so under reduced motion the component produces no bar and no cut-to-end state at all — defensible for an ambient progress bar, but note it is not the same "animated become instant" pattern used by `route`/`pathwipe`.
- **Grouping:** Correct — a triggered, two-call loading transition is squarely "one screen becoming another."
- **Consistency:** ES5 IIFE, `window`-global, doc comment explains the "why" (path-based trickle vs. NProgress clones). CSS (`src/css/transitions.css`, `src/css/page-variants.css`) uses only `currentColor`/tokens, no ad-hoc hex. No `onDone`/`onComplete` option at all, unlike `route`'s and `pathwipe`'s `onDone` — understandable since `done()` is caller-invoked, but it means nothing in the wipe variants tells the caller when the auto-loop's cover/reveal actually finished.
- **Improvements:**
  1. Make `done()` actually finish a wipe-variant cycle (cancel the loop timer, let the current in-flight animation finish, then stop re-arming `runCycle`) instead of silently ignoring the call for 4 of 5 variants.
  2. Have `start()` cancel `fadeAnim` (and clear `restTimer`) before re-arming, so `done()` immediately followed by `start()` can't leave two competing animations writing the same SVG attributes.
  3. The demo config (`animations/transitions.js:39`) sets `options: { variant: "default" }`, but `create()` only recognizes `"bar"`, `"bars"`, `"curtain"`, `"iris"`, `"slide"` (lines 63, 86–141) — `"default"` matches none of them and falls through the final `else` branch (line 126), which is the `slide`/`iris` branch, so the "Page Traverse" playground card silently renders a sliding full-cover panel instead of the trickle bar its own `note` text describes. Fix the demo config to `"bar"` (or add `"default"` as a recognized alias of `"bar"`).
- **Gaps:** `done()` has no effect on wipe variants (see above); no completion callback; the demo card doesn't actually demo the variant it claims to.

### route (`src/styles/route-loader.js`)
- **Start/End:** Clean. `to()` (lines 289–324) is the single, unambiguous trigger; `settle(current)` (line 298) cancels every in-flight animation and removes the half-dead outgoing page before a new transition starts, so a second `to()` mid-flight never tears — exactly as the doc comment promises (lines 63–66). Completion is signaled via `onDone`/per-call `opts.onDone`, fired from the real WAAPI `finish` event (`crossFade` line 239, `crossWipe` line 278), not synchronously. Reduced motion is read once (line 116–117) and collapses `to()` to an instant unmount/mount with no animation (lines 302–308), still calling `done()`. No issues found.
- **Grouping:** Correct — explicitly the route/page-content transition; the doc comment (lines 13–18) is careful to distinguish it from `swap` by content lifecycle ownership, which matches the taxonomy's "what it does" rule.
- **Consistency:** ES5 IIFE, `window`-global, doc comment explains the "why" at length. CSS (`src/css/route.css`) uses only `var(--tl-card)` and structural properties, no ad-hoc hex. Options (`durationMs`, `exitMs`, `direction`, `onDone`) are named consistently with `swap` (`durationMs`, `exitMs`) and `pathwipe` (`durationMs`, `onDone`, `direction`).
- **Improvements:**
  1. `distance` (line 101, default 8) has no documented unit guard (unlike `amplitude` in `pathwipe`, which is clamped `Math.min(0.5, Math.max(0, ...))`) — an absurd value like `500` would slide pages far off past the container with no clamp. Clamp it to a sane range (e.g. 0–50).
  2. `wipeColor` falls back to CSS `var(--tl-card)` only via the stylesheet default — there's no runtime validation that a bogus string doesn't just silently fail to paint; low priority, but worth a code comment noting the CSS fallback exists for exactly that reason.
  3. None else of substance — this is the most complete style in the group.
- **Gaps:** No significant gaps relative to siblings.

### pathwipe (`src/styles/pathwipe-loader.js`)
- **Start/End:** Clean. `reveal()`/`conceal()` (lines 292–333) are the explicit triggers; `conceal()` mid-reveal reads the in-flight animation's *computed* transform (lines 320–329) to resume from wherever the edge actually is, so it never snaps or flashes — a notably careful re-trigger path, better than most siblings. `show()`/`hide()` are the instant equivalents and are exactly what reduced motion collapses to (lines 297, 311, checked once at line 187–189). `destroy()` (lines 378–388) cancels all anims, strips the clip-path, and removes both injected SVGs. No issues found.
- **Grouping:** Correct — one-shot reveal/conceal of content already in the DOM, explicitly distinguished from `route`'s rectangular content-swap wipe in the doc comment (lines 12–15).
- **Consistency:** ES5 IIFE, `window`-global, thorough doc comment. CSS (`src/css/pathwipe.css`) has no color/tokens at all beyond structural positioning (correct — the "color" here is `edgeColor`, a runtime option, not a stylesheet concern). Options (`durationMs`, `direction`, `onDone`, `restMs`, `autoStart`) match `route`'s naming exactly.
- **Improvements:**
  1. `buildCustom()` (lines 129–161) creates a throwaway `<svg>`, appends it to `document.body`, measures, and removes it — every single call to `reveal()`/`conceal()` with a custom `d` pays this DOM round-trip. Cache the computed region per `(d, w, h, dir)` tuple (it's already recomputed on every call via `regionFor()` anyway, but at minimum the body-append/measure/remove could be hoisted so it only reflows once per resize instead of once per reveal).
  2. `ensureDefs()`'s comment (lines 218–220) admits `el.style.clipPath` must be reapplied every call because `show()` clears it — this is working as designed, but it means `destroy()` followed by stale closures calling `reveal()` again would silently recreate `defs`; a `destroyed` guard would make misuse fail loudly instead of quietly resurrecting DOM.
  3. None else — the mid-flight direction-change handling (line 321, "a direction change mid-flight snaps to the new region's open end") is a reasonable, documented tradeoff.
- **Gaps:** No significant gaps relative to siblings.

### swap (`src/styles/swap-loader.js`)
- **Start/End:** `swapTo()` (lines 145–186) is the one-shot trigger. Re-trigger safety relies on a documented but looser strategy than its siblings: it does not cancel the previous `swapAnims` before issuing new `animate()` calls (comment at lines 140–144 says "the newer animation wins per property"), which is true for CSS/WAAPI's stacking order but means an interrupted swap's old animations keep running in the background until their own clock runs out (170–300 ms) rather than being explicitly canceled like `route`'s `settle()` or `pathwipe`'s `cancelAnims()`. In practice the durations are short enough this is harmless, but it is a different, weaker guarantee than its siblings give. `onSwapCb` (line 185) fires synchronously at the moment `swapTo()` is called, not when the animation actually finishes — unlike `route`'s and `pathwipe`'s `onDone`, which fire on the WAAPI `finish` event. A consumer wiring a step-indicator off `onSwap` (as the "Wizard Steps" block does via `onSwapMark`) gets the callback before the panel has visually arrived. Reduced motion is read once (lines 84–85) and collapses `swapTo()` to an instant class toggle (lines 156–160). `destroy()` (lines 225–244) correctly cancels `swapAnims` and `heightAnim`. No issues beyond the above.
- **Grouping:** Correct — panels trading places is a transition by function, not a "card" or "overlay" concern.
- **Consistency:** ES5 IIFE, `window`-global, doc comment explains the "why" (exit-accelerate/enter-decelerate rule, shared with `route`). CSS (`src/css/swap.css`) uses no hex. Options (`durationMs`, `exitMs`, `distance`, `axis`) line up with `route`'s (`durationMs`, `exitMs`, `distance`, `direction`) almost one-for-one — `axis` ('x'/'y') vs. `route`'s `direction` (4-way) is a reasonable difference since swap only trades between two fixed panels.
- **Improvements:**
  1. Rename the semantics of `onSwap` to fire from the arriving panel's `animate().onfinish` (already tracked at line 178 for cleanup) rather than synchronously at call time, for parity with `onDone` elsewhere in the group.
  2. Cancel the previous `swapAnims` explicitly at the top of `swapTo()` (mirroring `route.settle()`/`pathwipe.cancelAnims()`) instead of relying on CSS's "last animate() wins" stacking — cheap insurance against a future duration change making the overlap visible.
  3. None else — the self-healing sanitize pass for non-trading panels (lines 151–155) and `matchHeight` reflow handling are solid.
- **Gaps:** `onSwap` fires at trigger time, not completion — inconsistent with `onDone` on `route`/`pathwipe`.

### flipmove (`src/styles/flipmove-loader.js`)
- **Start/End:** `play()` (lines 89–117) is the trigger; it self-measures (First/Last) and is one-shot per call. Re-trigger is handled correctly: `play()` calls `cancelAll()` first (line 92) and re-measures live `getBoundingClientRect()` for the "before" state, which correctly captures the current *visual* (mid-transform) position, so a `play()` fired while a previous move is still animating restarts cleanly from wherever elements actually are — no glitch. Reduced motion (lines 38–39) collapses `play()` to a no-op that just drops the pending snapshot (line 91) — items land at their already-laid-out final positions with no entrance fade either, a reasonable instant-cut equivalent. There is, however, no completion callback of any kind: the only way to know a move finished is to poll `isRunning()` (lines 171, 78–85), unlike every triggered style elsewhere in this group (`route`, `pathwipe` have `onDone`; `swap` has `onSwap`).
- **Grouping:** Debatable. The style's own doc comment (lines 2–11) frames it purely as "any list, animated on insert/remove/reorder" and explicitly contrasts itself with `SortableLoader` (drag) — `sortable` lives in the **data** group ("tables, trees and selection"). FlipMoveLoader is a closer functional sibling to `sortable`/`treeview` than to `route`/`pathwipe`/`swap`, none of which touch list mutation at all; it animates a *list changing*, not "one screen becoming another" (the group's own note, line 160 of `catalog/groups.js`). Transitions is a defensible home given it's a one-shot, triggered animation like its group-mates, but **data** is arguably the better functional fit — worth revisiting against the "what it does, never how it looks" rule.
- **Consistency:** ES5 IIFE pattern overall, but two deviations from its six siblings: (1) it uses `new Map()` (line 61) for the snapshot, the only ES6 built-in API used anywhere in this group — `route`/`pathwipe`/`swap` all use plain objects/arrays; (2) its closing IIFE guard is `(typeof window !== "undefined" ? window : this)` (line 189) vs. `page`/`route`/`pathwipe`/`swap`'s `: undefined` — and its export pattern (`if (global.FlipMoveLoader) { ...merge... } else { ... }`, lines 183–188) differs from the simpler `if (global) global.XLoader = {...}` used by the first four styles. Doc comment present and explains the "why" (FLIP, comparison to Sortable/Reveal). CSS (`src/css/flipmove.css`) uses no ad-hoc hex.
- **Improvements:**
  1. Add an `onComplete`/`onDone` option fired when the last tracked animation in a `play()` batch finishes, for parity with `onDone`/`onSwap` elsewhere in the group.
  2. Drop `new Map()` in favor of a plain array of `[node, rect]` pairs (as `takeSnapshotSilent()` effectively duplicates anyway, lines 151–159) for consistency with the rest of the group's pure-ES5 object patterns, or note explicitly in the doc comment why `Map` was chosen here and nowhere else.
  3. The `MutationObserver` path (lines 131–146) references `lastSnapshot` before it's declared (`var lastSnapshot = null;` is at line 149, after the observer callback that closes over it at line 138) — this works today only because of `var` hoisting and the callback not running synchronously; it's fragile to reorder and worth a comment or reordering the declarations for clarity.
- **Gaps:** No completion callback (see above); `Map`/IIFE-guard/export-pattern inconsistencies with the rest of the group.

### stackcards (`src/styles/stackcards-loader.js`)
- **Start/End:** This style doesn't fit the "one-shot, triggered" contract the other six share at all — there is no `start()`/`play()`/`reveal()` call and no completion event; it's a continuous scroll-position-to-CSS-variable mapper (`measure()`, lines 52–63, driven by a `scroll`/`resize` listener, lines 65–72). That's a legitimate, different kind of style, but it means criterion A's "unambiguous start trigger / clean completion / rapid re-trigger cancellation" doesn't apply in the way it does to `page`/`route`/`pathwipe`/`swap`. Reduced motion is read once (lines 35–36) and correctly makes `measure()` an early-return no-op (line 54) while the CSS (`src/css/stackcards.css:21-23`) independently forces `position: static; transform: none; opacity: 1` under the same media query — belt-and-suspenders, which is good, but means the reduced-motion behavior lives in two places that could drift apart.
- **Grouping:** Borderline. It is scroll-position-driven, not triggered-and-played, which makes it mechanically closer to `nav`'s `scrollprogress`/`stickyheader`/`scrollshadow` (also scroll-coupled, continuously-read styles) than to `route`/`pathwipe`/`swap`'s discrete trigger-and-finish model. The "one screen becoming another" framing is a stretch for a style with no start/end at all. It's defensible in transitions as "the deck-being-dealt" effect the doc comment frames it as (lines 2–4), but it's the second of two styles in this group (with `flipmove`) that don't share the group's dominant start/end pattern.
- **Consistency:** ES5 IIFE, `window`-global. Export pattern (`if (global.StackCardsLoader) {...} else {...}`, lines 96–101) and closing guard `: this` (line 102) match `flipmove`'s pattern, not `page`/`route`/`pathwipe`/`swap`'s. Doc comment explains the "why" (no reliance on `animation-timeline: scroll()` for browser support). CSS (`src/css/stackcards.css`) uses `var(--tl-border)`, `var(--tl-raised)`, `var(--tl-shadow-pop)` — tokens only, no ad-hoc hex. No `durationMs`/`easing`/`onComplete` options exist because there is nothing to time — consistent with its own nature, inconsistent with the rest of the group's option vocabulary.
- **Improvements:**
  1. `target` (option, default `window`) has no validation — if a caller passes a non-EventTarget, `target.addEventListener` (line 71) throws with a raw TypeError rather than the module's usual `throw new Error("StackCardsLoader.create: ...")` style used for the container check (line 28). Validate and throw a matching, named error.
  2. The per-card custom properties (`--tsc-scale-step`, `--tsc-fade-step`, lines 44–45) are set once at creation from options but there's no setter to change them later (e.g. in response to a Tune-panel option change) without calling `destroy()`/`create()` again — minor, but every other style in this group exposes its tunables as live-adjustable where the playground's Tune tab needs it.
  3. Consider consolidating the reduced-motion handling into one place (JS-only or CSS-only) rather than both `measure()`'s early return and the CSS media query, so a future change to one doesn't quietly diverge from the other.
- **Gaps:** No start/end/completion API at all — breaks from the shared contract of the other five triggered styles in this group; no live option updates.

### scattersettle (`src/styles/scattersettle-loader.js`)
- **Start/End:** `settle()` (lines 60–65) is idempotent and the clear, intended trigger (fired automatically via `IntersectionObserver`, or manually by a consumer); `reset()` (lines 67–71) is the documented replay path. One real bug: `reset()` calls `observe()` (line 70) unconditionally, and `observe()` (lines 73–84) unconditionally creates a **new** `IntersectionObserver` and overwrites the `observer` variable (line 78) without disconnecting whatever `observer` already held — if `reset()` is called a second time before the item ever re-settles (so `settle()`'s own `observer.disconnect()` at line 64 never ran), the first observer is silently orphaned, still watching `el` with its old callback, and only the newer one gets disconnected by a later `settle()`/`destroy()`. There is no completion callback for `settle()` itself (no `onDone`), and since each item can have its own `--tss2-dur`/`--tss2-delay` the only way to know "everything has visually settled" is to listen for `transitionend` yourself. Reduced motion (lines 33–34) is read once and correctly calls `settle()` immediately at creation (line 87) with no scatter ever shown — clean collapse.
- **Grouping:** Reasonable fit — a one-shot, viewport-triggered entrance, which is close enough to `route`/`pathwipe`'s "becomes visible" framing even though the trigger is automatic (scroll into view) rather than an explicit call. Could also be argued as `media` (it's framed around "photos" in its own doc comment, line 3, and the demo config's note, `components.js:1787`), but by function it's a generic grid-reveal, not something that cares what the content actually is — transitions is the better "what it does" fit per the taxonomy's own rule.
- **Consistency:** ES5 IIFE, `window`-global. Export pattern and `: this` guard match `flipmove`/`stackcards`, not `page`/`route`/`pathwipe`/`swap`. Doc comment explains the "why" (seeded, not random, so a returning visitor sees the same composition — lines 40–41). CSS (`src/css/scattersettle.css`) uses `var(--tl-ease-enter)` for the settle transition and plain `ease` for opacity — tokens where it counts, no ad-hoc hex. No `durationMs`/`onDone` at the instance level in the same shape as `route`/`pathwipe` (it has `durationMs` as an option, but it drives a per-item CSS transition rather than a trackable WAAPI `Animation`, so there's nothing to attach `onfinish` to without extra plumbing).
- **Improvements:**
  1. Fix the observer leak: `observe()` should disconnect any existing `observer` before creating a new one (`if (observer) observer.disconnect();` at the top of the function), or `reset()` should guard against calling `observe()` when one is already active.
  2. Add an `onSettle`/`onDone` callback, fired via a `transitionend` listener on the last-staggered item (`staggerMs * (items.length - 1) + durationMs`) or simply via `setTimeout` at that computed delay, for parity with the rest of the group's completion signaling.
  3. `seed()` (lines 41–44) is a deterministic PRNG keyed only on index `i` — fine for a fixed item count, but if `items` changes length between creates (e.g., a CMS feed growing), every item's scatter position shifts because `seed(i)` and `seed(i+7)` are purely index-based with no stable per-item key; document this as a known limitation or key the seed off something more stable (e.g., a data attribute) if content reordering is a real use case.
- **Gaps:** Observer leak on repeated `reset()` before settling; no completion callback.

---

## scenes — Backgrounds & Effects

### aurora (`src/styles/aurora-loader.js`)
- **Start/End:** First frame renders correctly without JS: `create()` sets inline custom properties and the three `.tau-blob` spans synchronously, so even if the CSS animation never starts the blobs sit in their resting positions (lines 43-50 of the source, `aurora.css` lines 23-25). `prefers-reduced-motion` is read once at creation (line 33-34) and also mirrored in a plain `@media` block in `aurora.css` (lines 36-38) as a belt-and-suspenders static collapse — both paths leave a still, fully-colored scene, not a blank one. No canvas/WebGL, so DPR/per-frame-allocation/`destroy()` disposal criteria don't apply; `destroy()` (lines 61-68) clears children and custom properties cleanly. No tab-switch/blur handling exists or is needed — it's a pure CSS animation that the compositor/browser already pauses in a background tab.
- **Grouping:** Correctly in "scenes" — it is decorative background motion, not a loading indicator or a triggered component action.
- **Consistency:** Vanilla ES5 IIFE, `window`-global, matches sibling pattern exactly. Doc comment at top explains the *why* (CSS-only, "felt rather than watched"). CSS uses only `var(--tau-*)` custom properties and the colors passed in by the consumer (or `TraceLoopPalette` defaults) — no ad-hoc hex in `aurora.css` itself. No GL canvas, so the "one responsibility" rule is moot.
- **Improvements:**
  1. `isRunning()` (line 60) checks `document.body.contains(el)` but never checks `document.hidden` — unlike every canvas-based sibling (dither, particlefield) which stop on tab-hide, aurora's CSS animation keeps "running" (by the browser, off the main thread) while backgrounded; this is actually fine performance-wise but `isRunning()` reports true in a hidden tab, which is a minor truthfulness gap versus the canvas styles' contract.
  2. `wrap` is just aliased to `create` (line 74) with no distinction — consistent with other scene styles, but worth confirming in docs that scene styles have no meaningful create/wrap split (same for rays, lightlines, wavegrid, gridplane).
  3. No `pause`/`resume` methods are exposed (only `destroy`/`isRunning`), unlike the canvas/GL scene styles which all expose `pause`/`resume`/`step`. A consumer wanting to pause the drift (e.g., to save battery when scrolled off) has no API; `animation-play-state` isn't exposed either.
- **Gaps:** Siblings rays/lightlines/wavegrid/gridplane also lack pause/resume, so this is a group-wide gap, not aurora-specific — see "Gaps" note under gridplane. No GL, so the webglcontextlost/restored gap doesn't apply (compliant by not needing it).

### rays (`src/styles/rays-loader.js`)
- **Start/End:** Static first frame renders immediately (CSS custom properties set synchronously, `rays.css` paints the conic gradient at mount). Reduced motion read once at creation (line 30) plus a static `@media` fallback in CSS (lines 37-39) stops the `::before` animation — resting frame is the gradient at rotation 0, correctly visible, not blank. No canvas/GL.
- **Grouping:** Correct — decorative rotating background.
- **Consistency:** ES5 IIFE, consistent with siblings. Doc comment at top explains why (cheapest possible version of the effect). `rays.css` uses `hsl(var(--try-hue, 18) ...)` — a hue value, not a hardcoded color — compliant.
- **Improvements:**
  1. `hue` option (line 27, default 18) is a bare HSL hue number disconnected from the palette tokens entirely (it bypasses `base.css` tokens by design, using `hsl()`), which is reasonable for a "light rake" effect but is the one scene style whose color model isn't grey/palette-based at all; worth a one-line note in docs/STYLES-UI.md flagging that `hue` picks an arbitrary color outside the monochrome system, since every other scene uses `TraceLoopPalette` or inherited grey.
  2. Like aurora, no `pause`/`resume`.
  3. `count` option is clamped 3–40 (line 25) but the demo only exercises 14 — fine, no action needed beyond noting under Gaps.
- **Gaps:** Same pause/resume gap as aurora/lightlines/wavegrid/gridplane. No GL, context-lost gap N/A.

### lightlines (`src/styles/lightlines-loader.js`)
- **Start/End:** Lines are created and positioned synchronously in `create()` (lines 39-51) before any animation runs, so the first frame shows a full field of correctly placed hairlines, not an empty box. Reduced motion collapses correctly both via the JS-set `is-still` class (line 53) and the CSS `@media` fallback (lines 29-31 of `lightlines.css`). No canvas/GL.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, consistent. Doc comment explains why (uneven seeding avoids a periodic look). CSS color option: `--tll-color` defaults to `var(--tl-paper-dim)` (line 16 of `lightlines.css`) — a real token, compliant.
- **Improvements:**
  1. The per-line seed (`(i * 37 % 100) / 100`, line 44) is a fine deterministic pseudo-random spread, but with `count` above ~15 the `% 100` period starts repeating seeds (e.g. i=0 and i mod reflecting into similar values at higher counts isn't exactly periodic since 37 and 100 are coprime, so this is actually fine up to 100 lines — no real bug, retracting this point).
  2. No `pause`/`resume`, consistent gap with other CSS-only scenes.
  3. `color` option only accepts a single CSS color string (line 35); for a multi-tone "light" effect (closer to aurora's multi-color support) there's no way to vary per-line color, but this is a reasonable, deliberate simplicity choice for a hairline curtain — not a real defect.
- **Gaps:** Same pause/resume gap as siblings. No GL, context-lost N/A.

### wavegrid (`src/styles/wavegrid-loader.js`)
- **Start/End:** The grid background and the wave element are both painted in the first synchronous frame (`create()` lines 32-41; `wavegrid.css` grid is a static `background-image`, not an animation). Reduced motion correctly collapses the wave to `opacity: 0.5` and no animation (CSS lines 44-47, plus the JS `is-still` class at line 43) — a genuinely resting, visible state rather than a blank one. No canvas/GL.
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, consistent. Doc comment explains the why ("cheaper than it looks," decorative contract). `wavegrid.css` uses `rgba(255, 255, 255, 0.06)` (lines 16-17) and `rgba(147, 146, 144, 0.45)` (line 31) instead of hex — these resolve to the same values as the allowed tokens `#ffffff` and `#939290`, but because `scripts/check-tokens.js` only scans for 6-digit hex literals (`/#[0-9a-fA-F]{6}\b/g`), these `rgba()` colors are invisible to the token gate entirely. They happen to match allowed tokens by value, so this isn't a real color violation, but it is an undetected blind spot in the gate — worth flagging to whoever owns `check-tokens.js`, not a defect in wavegrid itself.
- **Improvements:**
  1. See Consistency note — consider writing the grid-line and wave colors as `var(--tl-paper)`/`var(--tl-muted)`-style tokens with an alpha wrapper (e.g. `color-mix()` or a dedicated `--tl-paper-rgb` triplet token) so a future palette change propagates automatically instead of relying on a hand-matched rgba triplet.
  2. No `pause`/`resume`, same gap as other CSS scenes.
  3. `lines: false` (hide the grid, keep only the wave) is supported (line 37) but not exercised by the demo config — minor demo-coverage gap.
- **Gaps:** Same pause/resume gap. No GL, context-lost N/A.

### gridplane (`src/styles/gridplane-loader.js`)
- **Start/End:** First frame is correct and static-safe: the plane element and its tilt/fade are set synchronously (lines 39-41), and the grid pattern itself is a `background-image`, not JS-driven, so even before the `tgp-travel` animation's first tick the floor is fully visible and tilted correctly. Reduced motion collapses via `is-still` class and CSS `@media` fallback (gridplane.css lines 36-39). No canvas/GL.
- **Grouping:** Correct — "the ground," paired conceptually with the other recession/perspective scenes (wavegrid, rays) already in this group.
- **Consistency:** ES5 IIFE, consistent. Doc comment explains why ("makes a hero feel like it has a ground"). CSS color is `rgba(147, 146, 144, 0.28)` (gridplane.css lines 20-21) — same undetected-by-gate-but-matches-token situation as wavegrid (`#939290`).
- **Improvements:**
  1. Same rgba-vs-token gate blind spot as wavegrid — same fix recommendation (a shared `--tl-grid-line` token used by both wavegrid.css and gridplane.css would also deduplicate the literal `rgba(147, 146, 144, ...)` that currently appears independently in two files).
  2. No `pause`/`resume`.
  3. `fade` option (0-100 "%" string via `--tgp-fade`) isn't range-clamped the way `tilt`/`size`/`durationMs` are (line 27, `options.fade != null ? Number(options.fade) : 55` with no `Math.max`/`Math.min`) — a caller passing a negative or >100 value gets an invalid CSS percent silently; every sibling clamps its numeric options, this one option on this one style doesn't.
- **Gaps:** Same pause/resume gap group-wide (aurora, rays, lightlines, wavegrid, gridplane all lack `pause`/`resume`/`step`, unlike every canvas/GL scene style in this same group, which all expose them). Worth deciding deliberately whether CSS-only scenes should get a `pause()` that toggles `animation-play-state: paused` — right now the only lever is `destroy()`. No GL, context-lost N/A.

### dither (`src/styles/dither-loader.js`)
- **Start/End:** `size()` + `draw()` run synchronously before any rAF starts (lines 203-204), so the first frame is a fully-rendered dithered field, not blank. Canvas 2D (not WebGL) — DPR is capped at 2 (line 104, `Math.min(2, ...)`), no per-frame allocation (the draw loop only calls `fillRect`/`clearRect`, no array/object construction per frame). `destroy()` (lines 233-241) stops the loop, disconnects `IntersectionObserver`/`ResizeObserver`, removes the `visibilitychange` listener and removes the canvas — full disposal. Tab-switch/blur: handled via `document.hidden` in `onVisibility` (line 217-219) and via `IntersectionObserver` for scroll-offscreen (lines 206-215) — both stop the rAF loop cleanly, no stuck mid-effect state since `draw()` always paints a complete frame. Reduced motion read once at creation (lines 87-91) and short-circuits to a single `draw()` call instead of starting the loop (line 175, `if (reduced || ...) { draw(); return; }`).
- **Grouping:** Correct — decorative textured background.
- **Consistency:** ES5 IIFE, consistent with canvas siblings. Strong doc comment at top crediting the Magic UI technique inspiration while stating the reimplementation is original (canvas 2D vs. their GLSL) — good provenance practice per the project's scraping rules. No ad-hoc hex: ink/ground colors come from `TraceLoopPalette` or caller options, never literals.
- **Improvements:**
  1. The shared-ticker fallback path (lines 180-193) duplicates the same solo-rAF-loop pattern seen verbatim in particlefield (lines 222-231) — worth factoring into a small shared helper in `src/internals/ticker.js` (e.g. `tickerAddOrSolo(fn)`) so a bugfix to one doesn't need repeating in the other.
  2. `surfaceIsLight()` (lines 66-81) walking up `parentNode` on every `create()` call is a one-time cost, fine, but it's duplicated nearly verbatim in particlefield (lines 69-84) — same factoring opportunity as #1.
  3. `step(ms)` is exposed for deterministic testing/capture (line 253) — good; no further action needed here.
- **Gaps:** Correctly does **not** implement `webglcontextlost`/`webglcontextrestored` handling because it has no WebGL context at all (canvas 2D) — not applicable, and not the documented gap.

### particlefield (`src/styles/particlefield-loader.js`)
- **Start/End:** `size()` + `draw()` run synchronously before any loop starts (lines 251-252) — correct static-safe first frame. Canvas 2D, DPR capped at 2 (line 142). Point array (`pts`) is built once in a loop at creation (lines 110-137) via a seeded PRNG, not reallocated per frame — the draw loop (lines 161-197) only mutates/reads existing locals, no new objects per frame. `destroy()` (lines 280-289) stops the loop, disconnects `IntersectionObserver`/`ResizeObserver`, removes `visibilitychange` and `resize` listeners, removes `pointermove` — but see Improvements #1 below, the `pointerleave` listener is never removed. Tab-switch/blur handled identically to dither via `IntersectionObserver` + `document.hidden`. Reduced motion read once at creation (lines 87-91) and short-circuits `start()` to a single `draw()` (line 215).
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, consistent. Doc comment credits Magic UI's `floating-3d-particles` as the technique inspiration while stating the projection/shading math is original — correct provenance per project rules. Colors are drawn as a computed neutral grey ramp (`NEUTRAL_RAMP`, lines 183-187) specifically to avoid the palette's warm tokens picking up a hue at low alpha — a deliberate, well-commented design decision, not a token violation.
- **Improvements:**
  1. **Real leak:** `el.addEventListener("pointerleave", function () { targetX = 0; targetY = 0; })` (line 276) is registered with an anonymous function and never captured into a variable, so `destroy()` cannot remove it (only `pointermove`'s named `onPointer` is removed, line 286). Since `el` itself (the host) is never removed from the DOM — only the canvas inside it is — this listener persists on `el` after `destroy()`, a genuine memory/listener leak if a consumer destroys and recreates on the same element repeatedly. Fix: name the handler (e.g. `function onPointerLeave() {...}`) and remove it in `destroy()` alongside `onPointer`.
  2. Shares the `surfaceIsLight()` and solo-rAF-fallback duplication with dither (same recommendation as dither's Improvement #1/#2).
  3. `shape: "shell"` vs. the default solid-ball sphere is explained in a good why-comment (lines 122-127) but the demo config only exercises the default — minor demo-coverage gap, not a defect.
- **Gaps:** No WebGL context, so `webglcontextlost`/`webglcontextrestored` is correctly not applicable.

### solid3d (`src/styles/solid3d-loader.js`)
- **Start/End:** Uses the shared `Core.shell()` lifecycle (`src/webgl/gl-shell.js`), which draws one frame synchronously at construction (`shell.step(0)` line 293, and `gl-shell.js` line 126 `if (opts.draw) opts.draw(0, 0)`) before `start()` — correct static-safe first frame; a `ready` flag (line 151, checked at line 213) additionally guards against the shell's own pre-construction draw call touching buffers that don't exist yet. DPR capped at `opts.maxDpr || 2` inside `gl-shell.js` (line 58). No per-frame allocation in `drawFrame()` — only existing `Float32Array`s and matrices are reused (lines 212-283), though note some arrays (e.g. `base`, `rim` at lines 242-247) are freshly constructed with `new Float32Array(...)` **every frame** — this is a per-frame allocation the doc comment's "no per-frame allocation" standard (set by dither/particlefield) does not actually hold for this style. `destroy()` (lines 296-303) disposes the shell (which disposes the GL context via `WEBGL_lose_context`, per `gl-shell.js` line 135-136), the dragger, and both geometries (`mesh`/`wire`) — full disposal. Tab-switch/blur/offscreen handled centrally by `gl-shell.js`'s `IntersectionObserver` + `visibilitychange`. Reduced motion is read once in `gl-shell.js` (line 36-40) and the object is shown at rest, never spinning, while pointer-drag still works (consistent with the doc comment's accessibility claim).
- **Grouping:** Correct — a decorative/interactive object, not a loader or transition.
- **Consistency:** ES5 IIFE, consistent. Strong doc comment explaining *why* GL is justified here specifically ("a wireframe in 2D is a picture of an object; this is an object"), matching the project's binding "no ornamental shader" rule — this is the right kind of justification to have on record. No hardcoded hex; colors come from `MATERIALS` tone values and `P.paper` (palette). GL canvas has one job (render the object) and is `aria-hidden`.
- **Improvements:**
  1. Per-frame `new Float32Array([tone, ...])` / `new Float32Array([...rim...])` allocations in `drawFrame()` (lines 242-247) should be hoisted to reusable buffers created once outside the draw loop and mutated in place (`base[0] = tone; ...`) — small GC-pressure fix, consistent with the "no per-frame allocation" standard the sibling canvas styles hold themselves to.
  2. `keyDir` option (line 140, `options.key || [0.55, 0.7, 0.45]`) is converted to `new Float32Array(keyDir)` every frame inside `drawFrame` (line 238) rather than once at creation — same category of fix as #1.
  3. The quiet WebGL-unsupported fallback (lines 159-170, a text note "3D needs WebGL") is a good pattern worth confirming is shared verbatim/consistently across cubefield and wireglobe (it is — see those sections) — no action needed, just confirming consistency.
- **Gaps:** Does **not** handle `webglcontextlost`/`webglcontextrestored` — matches the project's already-known, documented gap (ROADMAP), not a new finding.

### cubefield (`src/styles/cubefield-loader.js`)
- **Start/End:** Uses `Core.shell()` the same way as solid3d — synchronous first frame, `ready` guard (line 135, checked line 306). DPR is explicitly tuned per fill mode: `maxDpr: fill === "background" ? 1 : 2` (line 144), a deliberate and well-commented performance choice for the full-page-background use case (lines 140-143 comment explains why: a dim backdrop at DPR 2 + MSAA "quadruples a surface nobody inspects up close"). The merged vertex buffer (`buildField()`, lines 175-271) is built once, not per frame — no per-frame allocation in `drawFrame()` beyond two small `Float32Array` uniform values (`uPan`, `uBase`, `uTintCol`, lines 346-359) — same category of minor per-frame-allocation issue as solid3d, smaller in degree (3 tiny arrays vs. solid3d's more). `destroy()` (lines 383-391) disposes the shell, removes the scroll listener conditionally, removes pointer listeners conditionally, and removes classes — correctly scoped since `fill: "background"` listens on `global` rather than `el` and `destroy()` correctly targets `listenEl` either way (line 386-388). Tab/blur/offscreen handled centrally by `gl-shell.js`. Reduced motion read once (line 136-137) but note: `drawFrame` still computes animated pan/scroll easing every frame even when `reduced` is true — it only zeroes `uTime` (line 344, `reduced ? 0 : t * 0.001 * speed`) so the wave itself freezes, but the camera's idle drift (`idleX`/`idleY`, lines 314-315) is gated on `speed > 0` not on `reduced`, meaning a reduced-motion user with default `speed: 1` still gets a subtly drifting camera — a small but real deviation from "reduced motion ⇒ a static frame."
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, consistent. Doc comment explains the why (one draw call for the whole field, GPU-side wave) and documents the `fill: "background"` mode's consumer contract clearly (lines 15-18). No ad-hoc hex — tones come from options/computed values.
- **Improvements:**
  1. Gate the idle camera drift (`idleX`/`idleY`, lines 314-315) on `!reduced` as well as `speed > 0`, so a reduced-motion user genuinely gets a motionless frame rather than a slow camera sway.
  2. Hoist the three small per-frame `Float32Array` uniform constructions (lines 346, 355-359) to reusable buffers, same as solid3d's Improvement #1.
  3. The `accent`/`mix` corner-tint logic (lines 182-225) is clever but entirely undemoed beyond the one combination in the demo config (`accent: {corner: "se", ...}, mix: 0.07`) — the `nw`/`ne`/`sw` corners and `mix` without `accent` are unexercised; low-severity demo-coverage gap, not a defect.
- **Gaps:** Does not handle `webglcontextlost`/`webglcontextrestored` — matches the known, already-documented gap, not new. `fill: "background"` mode is a genuinely distinctive capability among this group's styles (none of the others offer a full-viewport-fixed mode) — worth confirming in STYLES-UI.md that this option is documented for consumers, since it changes the element's `position` to `fixed` (cubefield.css lines 14-20), which a consumer needs to know before reaching for it.

### wireglobe (`src/styles/wireglobe-loader.js`)
- **Start/End:** Same `Core.shell()` pattern — synchronous first frame via `ready` guard (line 86, checked line 182), DPR capped at the shell's default of 2 (no `maxDpr` override here). Geometry (`lines`/`points` buffers) built once in `buildGlobe()` (lines 118-176), not per frame. `drawFrame()` (lines 181-224) has effectively zero per-frame allocation — uniforms are set from existing locals (`tone`, `zoom`) and a tiny `Float32Array([tone,tone,tone])` (line 211), the smallest allocation footprint of the three GL styles. `destroy()` (lines 239-242) disposes the shell and removes the class — correctly minimal since this style adds no listeners of its own beyond what `Core.orbit()` attaches (and `orbit()` isn't explicitly disposed here — see Improvements). Tab/blur/offscreen handled centrally by `gl-shell.js`. Reduced motion read once (line 87-88); idle spin correctly gated off when reduced (the doc comment states dragging still works, and the code computes `yaw = dragger ? dragger.state.yaw : t * speed`, so without a dragger and with `reduced` true the object would still get `t * speed`-driven spin since `t` keeps advancing in `step()`/`frame()`... but `shell.start()`/`frame()` never runs when `reduced` is true per `gl-shell.js`'s `start()` (`if (reduced || running) { ...; return; }`), so `t` never advances and this is actually correct — confirmed non-issue).
- **Grouping:** Correct.
- **Consistency:** ES5 IIFE, consistent. Doc comment explains why GL lines over a 2D drawing (the far-side depth fade "is the whole point"). No ad-hoc hex.
- **Improvements:**
  1. **Real bug:** when `pointerOn` is true, `dragger = Core.orbit(el, {...})` (line 179) is created but `destroy()` (lines 239-242) never calls `dragger.dispose()` — unlike solid3d, which correctly calls `if (dragger) dragger.dispose();` in its own `destroy()` (solid3d-loader.js line 299). This leaves `pointerdown`/`pointermove`/`pointerup`/`pointercancel`/`pointerleave` listeners attached to `el` forever after `wireglobe.destroy()` is called — the same class of leak as particlefield's pointerleave issue, but for all five pointer events, since `Core.orbit()`'s own `dispose()` method is never invoked. This should be a one-line fix (`if (dragger) dragger.dispose();` inside `destroy()`).
  2. `setSpeed()` has an honest code comment (lines 232-233) noting it doesn't actually affect the already-constructed dragger's idle rate until the next `create()` — good documentation of a real limitation, no action needed beyond confirming STYLES-UI.md states the same caveat.
  3. `nodesOn` (points at ring/meridian crossings) is demoed (`nodes: true` in the demo config) — good coverage; `rings`/`meridians` range (3–18, 3–24) is only exercised at one point (9, 12) in the demo, a minor demo-coverage gap, not a defect.
- **Gaps:** Does not handle `webglcontextlost`/`webglcontextrestored` — matches the known, documented gap, not new.

### depthstack (`src/styles/depthstack-loader.js`)
- **Start/End:** `layout()` runs synchronously at creation (line 123) before `start()`, so the first frame shows correctly spread, rotated panels — not blank. No canvas/WebGL — pure CSS 3D transforms, so DPR/per-frame-allocation/GL-disposal criteria don't apply the same way, though the rAF loop itself does avoid allocation (lines 91-98 only mutate existing locals and call `layout()`, which also only reassigns `style.transform` strings). Reduced motion is read once at creation (line 50-51) and `start()` short-circuits to a single `layout()` call instead of starting the rAF (line 100, `if (running || reduced) { layout(); return; }`) — correct static collapse. **Gap versus every other animated scene style in this group:** depthstack has no `IntersectionObserver` and no `visibilitychange` listener at all — its rAF loop (`frame()`, lines 91-98) runs continuously regardless of whether the element is scrolled offscreen or the tab is backgrounded (a backgrounded tab's rAF is throttled/paused by the browser itself, so it isn't a battery-drain risk in practice, but a scrolled-offscreen-while-tab-visible depthstack keeps animating every frame, unlike dither/particlefield/solid3d/cubefield/wireglobe, which all explicitly stop when offscreen via `IntersectionObserver`). This is a real behavioral inconsistency within the same taxonomy group, not a hypothetical.
- **Grouping:** Correct — decorative background/depth layer.
- **Consistency:** ES5 IIFE, consistent. Doc comment explains why CSS over GL here specifically ("the effect IS the transform... a GL framebuffer would spend a context to draw rectangles") — a good, specific justification matching the project's "no ornamental shader" rule. CSS uses `rgba(250,249,245,...)` (line 67) for panel fill — `250,249,245` is exactly `#faf9f5` (the palette's "paper" token) written as rgba to vary alpha; same undetected-by-gate-but-matches-token situation as wavegrid/gridplane, not a real violation. `depthstack.css` otherwise uses `var(--tl-border)` correctly (line 21).
- **Improvements:**
  1. Add an `IntersectionObserver` (matching the pattern already used by dither/particlefield/gl-shell) so the stack stops animating when scrolled offscreen — closes the inconsistency noted under Start/End, and would make depthstack's lifecycle match every one of its GL/canvas siblings in this same group.
  2. **Real bug, not just style:** the returned object from `create()` defines `isRunning: function () { return running; }` **twice** (lines 129 and 137) — the second definition silently overwrites the first (they're functionally identical here, so it's harmless today, but it's dead, duplicated code that should be deleted; if the two ever diverge during a future edit, the first one's intent would be silently lost).
  3. `el.dataset.tlds3Built` (lines 47-49) is a sensible idempotent-create guard, but it's the only scene style in this group using a dataset-flag pattern for that — worth checking whether the other CSS-only scenes (aurora, rays, lightlines, wavegrid, gridplane) need the same guard against double-`create()` calls on the same element, since none of them currently have one (they all just append children without checking for a prior build, line 41/`el.innerHTML = ""` in aurora is the closest equivalent, done unconditionally rather than idempotently).
- **Gaps:** No WebGL, so `webglcontextlost`/`webglcontextrestored` is correctly not applicable. Missing offscreen/visibility handling (see Start/End and Improvement #1) relative to its siblings is the most concrete gap in this file.

---

## Blocks batch A (scenes.js – scenes-6.js)

### Note on non-block entries in scenes.js
`Dither Field` and `Particle Field` (end of `animations/scenes.js`) have no `category` field — they carry `group: "scenes"` instead, which is the convention for looping-style demos, not blocks. Per `docs/ARCHITECTURE.md`/CLAUDE.md, "a block carries its own `category`"; these two entries sit in the blocks file (scenes.js) without one, so they are not audited as blocks below. Flag: either give them a real `category` (if they are meant to read as a block, e.g. a decorative hero/background block) or move them out of scenes.js into a looping-style animation config file where they belong.

---

### Navbar Active — category: "Navbar" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Honest — the underline crawl is a real navigation state change.
- **Grouping (category):** "Navbar" is sensible and title-cased; no sibling to compare against but the name is unambiguous.
- **Consistency:** Copy ("Acme", "Product", "Docs", "Pricing", "Blog") is plausible placeholder-brand text, no hype words, no stray punctuation. Uses the shared `CARD` token (border, radius 8, `SHADOW` token), consistent with other cards.
- **Improvements:** 1) The logo is a plain colored square — a simple monogram or two-letter wordmark glyph would read more like a real brand than an abstract swatch. 2) No active/hover state shown for other nav items (e.g. a subtle color for non-active items already exists, good) — consider adding a secondary action (e.g. "Sign in" button) at the far right so the bar reads as a full navbar, not just a tab strip.
- **Gaps:** The bar has no CTA/account area on the right, which most real navbars have; currently it is just logo + tabs.

### Hero Flourish — category: "Hero" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "showcase"`. Honestly labeled (it is a decorative, infinitely-looping flourish), but the classification itself is a problem: the binding rule says motion is not a default and "never reach for pulse/orbit/glow as the answer" — an orbit trace animating forever under a headline, with no state or feedback purpose, is exactly the ambient decoration the rule warns against. The note literally says "tracing itself beneath it, forever."
- **Grouping (category):** "Hero" is correct and consistent with the other Hero block ("Hero CTA" in scenes-2.js).
- **Consistency:** Copy ("Ship interfaces that move", "Nineteen path-driven styles. Zero dependencies.") is clean, no hype words, no gradient text. "New · v2.0" badge is a reasonable real-world pattern.
- **Improvements:** 1) Replace the infinite ambient flourish with a one-shot entrance (trace in once, then rest) so the hero reads as a finished composition rather than a looping animation showcase — this is the single biggest offender for "block that reads as an animation showcase" in this batch. 2) If motion must stay, tie it to something real (e.g. only animate once on page load, or when the badge/CTA is hovered).
- **Gaps:** No CTA button in a hero block is a real gap — every other hero-type composition in this project (Hero CTA) has one; this one only has a headline and subcopy.

### Login Field — category: "Authentication" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Honest for a field-focus/type-in micro-interaction.
- **Grouping (category):** "Authentication" matches the sibling "Signup Steps" block (scenes-4.js) — consistent category naming.
- **Consistency:** Copy is fine ("Welcome back", "Sign in"); email value `hi@studio.co` is a plausible stylized dev-tool email, not junk.
- **Improvements:** 1) Add a "Forgot password?" link and/or a secondary "Create account" link — a real login card is rarely just two fields and a button. 2) The password field shows static bullets with no label visible at rest — add a small "Password" label area matching the email field's labeled-field pattern for consistency.
- **Gaps:** No error state, no "remember me", no social-login row — acceptable for a minimal card, but the card currently reads thin for a "real, shippable" login block.

### Stat Ring — category: "Stats" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the ring literally plots a real metric value.
- **Grouping (category):** "Stats" is sensible and plain.
- **Consistency:** Data is plausible ("Weekly active", "12,480", "8.2% vs last week"). No issues.
- **Improvements:** 1) A single stat tile in isolation reads thin — pairing it with one more related stat (e.g. a smaller secondary number) would read more like a real dashboard panel. 2) Consider a comparison baseline label ("vs last week") is already present — good, keep as reference pattern for other stat blocks.
- **Gaps:** No issues found beyond general thinness of a single-stat card.

### FAQ Reveal — category: "FAQ" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Honest for an accordion expand.
- **Grouping (category):** "FAQ" is correct and plain.
- **Consistency:** Copy is fine, no hype words ("Does it work without a bundler?", "Yes — every style is a plain script tag."). No trailing-period issue since these are full sentences, not short labels.
- **Improvements:** 1) Bug: `parts` includes a second entry targeting `.tl-acc2`, but the markup only has one element with class `tl-acc` — the second question block in the HTML has no `tl-acc2` class at all, so that part targets nothing and will silently no-op. Either add the class to the second row's container or remove the dead part. 2) Add a third question so "Support" reads like a real FAQ section rather than two rows.
- **Gaps:** The orphaned `.tl-acc2` part is a real defect — the second FAQ row currently cannot expand/collapse even though the config implies it should.

### Feedback Typing — category: "Feedback" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "showcase"`. Debatable — a "someone is typing" indicator is a real state signal (agent is composing a reply), which argues for `"state"` rather than `"showcase"`; showcase is meant for animation-style demos, not a legitimate chat affordance.
- **Grouping (category):** "Feedback" is a little vague for what is really a support-chat/chat-widget composition; consider "Chat" or "Support Chat" as a more precise category, since "Feedback" elsewhere in UI taxonomies usually means ratings/surveys, not live chat.
- **Consistency:** Copy is natural ("Hey — does the trail option work on letters too?", "Write a message…"). Avatar uses a gradient background swatch (`linear-gradient(135deg,#939290,#989795)`) — this is a muted-tone avatar placeholder, not a "gradient text/glow" violation, so it's fine under the unslop rule (which targets gradient text and colored glows specifically).
- **Improvements:** 1) Reclassify motion to `"state"` to be honest about what's being communicated. 2) The header shows "now" as a timestamp but the message bubble has no timestamp — add one for consistency with other chat-style patterns (Inbox Unread uses "9:41", "8:02" etc.).
- **Gaps:** No issues beyond the motion label.

### Cookie Consent — category: "Banners & Toasts" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct for a drop-in/auto-dismiss banner.
- **Grouping (category):** "Banners & Toasts" is consistent with "Release Banner", "Notification Stack", "Undo Toast" elsewhere — good, consistent taxonomy.
- **Consistency:** Copy is plain and real ("We value your privacy", "Cookies help us serve the demo. No tracking, no ads — just preferences."), no hype words, correct punctuation.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### CTA Fill — category: "CTA" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable for a button-press preview.
- **Grouping (category):** "CTA" as a standalone category is a bit generic next to "Hero CTA" (categorized under "Hero" instead of "CTA") — two different CTA-button compositions land in two different categories. Consider whether this one should also be "Hero" or "Pricing" (it's a pricing-card action) rather than a bare "CTA" bucket, since "Pricing Popular" and "Plan Compare" already exist as the Pricing category and this card is visually a pricing card.
- **Consistency:** Copy fine ("Pro", "$12/mo", "Unlimited paths · React adapter", "Start free trial"). No issues.
- **Improvements:** 1) Move this into "Pricing" category to sit beside "Pricing Popular"/"Plan Compare" rather than a one-off "CTA" bucket. 2) "Popular" label floats top-right with no visual badge styling (just text) — inconsistent with "Pricing Popular," which gives it a pill badge; align the two pricing-card treatments.
- **Gaps:** No issues found beyond the category placement.

### Pricing Popular — category: "Pricing" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Honest for a breathing shimmer accent.
- **Grouping (category):** "Pricing" correct, consistent with "Plan Compare" (scenes-2.js).
- **Consistency:** Copy fine, no hype words. Shimmer badge is a sheen sweep, not a colored glow — acceptable per the unslop rule.
- **Improvements:** 1) As noted above, align treatment of the "Popular" badge with "CTA Fill"'s pricing card so the two don't look like different products. 2) "Choose Pro" button has no visual weight difference from a plain secondary button despite being the card's primary action — consider a filled/accent treatment to match "CTA Fill"'s primary button style.
- **Gaps:** No issues found.

### Newsletter Field — category: "Newsletter" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Fine.
- **Grouping (category):** "Newsletter" is clear and standalone; fine as its own category.
- **Consistency:** Copy good ("Ship better interfaces", "One email a month on motion, paths and perf. No noise."), email value `dev@studio.co` plausible, not junk.
- **Improvements:** No issues found.
- **Gaps:** No privacy/consent microcopy (e.g. "No spam, unsubscribe anytime") — a minor realism gap for a newsletter capture block, but not required.

### Testimonial Quote — category: "Testimonial" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. This is the valid "static is a complete design" case the rules call out explicitly — good example.
- **Grouping (category):** "Testimonial" — see cross-file note under "Review Highlight" (scenes-2.js) and "Video Testimonial" (scenes-2.js): three blocks now split across "Testimonial" and "Reviews" categories for near-identical content (quote + avatar + attribution). Consider consolidating "Reviews" into "Testimonial" or clearly differentiating by use case (aggregate rating vs. single quote).
- **Consistency:** Copy good, attribution "Mara Lindqvist · Design lead, Fjord" reads like a real person/company, no hype words.
- **Improvements:** No issues found for this block in isolation.
- **Gaps:** No issues found.

### App Shell Drawer — category: "Application Shell" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct for a sidebar-drawer open transition.
- **Grouping (category):** "Application Shell" is reasonable, if a little formal; consistent enough as a standalone category for a full-shell composition.
- **Consistency:** Copy and mock data plausible ("Overview · 4 projects synced", "18 passing", "api-gateway · healthy", "queue-worker · draining") — good realistic ops copy, no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Leaderboard Top — category: "Leaderboard" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — static standing bars, not a demo loop, per its own note.
- **Grouping (category):** "Leaderboard" is clear and standalone.
- **Consistency:** Usernames ("mara.l", "t.omkar", "j.wu") and scores ("9,420", "7,880", "6,130") are plausible, not placeholder junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

### Deal Countdown — category: "Countdown" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "state"`. Honest for a draining ring.
- **Grouping (category):** "Countdown" is a one-off category for what is structurally a sale banner — nearly identical in shape/purpose to the "Banners & Toasts" group ("Release Banner", "Cookie Consent", "Notification Stack", "Undo Toast"). This looks like it should be merged into "Banners & Toasts" rather than creating a singleton "Countdown" category.
- **Consistency:** Copy fine ("Black Friday · 40% off everything", "View deals"), no hype words, no trailing-period issues.
- **Improvements:** 1) Merge into "Banners & Toasts" category for consistency with the taxonomy used elsewhere. 2) "Black Friday" ties the demo to a specific real-world date; a generic "Flash sale" or similar would age better as a perpetual playground demo.
- **Gaps:** No issues found beyond the category.

### Feature List — category: "Feature Grid" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []` — correctly reasoned in the note ("a feature list is read, not watched").
- **Grouping (category):** "Feature Grid" is clear and standalone.
- **Consistency:** Copy good ("Path-native — Motion follows your shape", "Nineteen styles — Looping, transitions and scenes", "MIT licensed — Free for commercial work"), no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Release Banner — category: "Banners & Toasts" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct.
- **Grouping (category):** Consistent with the rest of the Banners & Toasts group.
- **Consistency:** Copy good ("v2.0 — drawers & dropdowns", "Drawer — slide and draw entrance", "Dropdown — placement: top option", "Typing dots — bubble anchoring fix") — realistic changelog language, no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Footer Rule — category: "Footer" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct — explicitly reasoned as "a border, not an animation."
- **Grouping (category):** "Footer" consistent with "Footer Language" (same file).
- **Consistency:** Copy fine ("Path-native loading and transition motion.", "© 2026 TraceLoop · MIT"). Link columns ("Styles/Docs/GitHub", "License/Changelog/Releases") are plausible, not lorem.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Usage Table — category: "Data Table" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct for progress bars plotting real values.
- **Grouping (category):** "Data Table" is clear and standalone.
- **Consistency:** Project names ("Atlas", "Beacon", "Cinder", "Delta") and statuses ("Building", "Review", "Queued") read like plausible internal project codenames, not junk data. The "Overall" row (56%) is roughly the mean of 42/68/91/24 (56.25) — consistent math, good attention to detail.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Plan Compare — category: "Pricing" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("no orbiting dots").
- **Grouping (category):** "Pricing" consistent with "Pricing Popular" and (see above) arguably "CTA Fill".
- **Consistency:** Copy fine, no hype words. Price figures ($0/$12) match the other Pricing blocks — good cross-block consistency.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Team Presence — category: "Team" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Team" standalone, clear.
- **Consistency:** Names "Mara Lindqvist" / "Tom Okafor" with roles "Design lead" / "Engineering" are plausible, not junk.
- **Improvements:** Only two team members in a roster reads thin — adding a third member would make the "roster" framing feel more real, though not required.
- **Gaps:** No status/last-seen info despite the note promising "status dot and last-seen" framing — the block only shows a colored dot with no last-seen label, so the note slightly overpromises what's rendered.

### Video Testimonial — category: "Testimonial" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct, consistent with "Testimonial Quote."
- **Grouping (category):** See cross-file note under "Testimonial Quote" — three near-identical testimonial-shaped blocks ("Testimonial Quote," "Video Testimonial," "Review Highlight") span two category names ("Testimonial" and "Reviews"). Recommend consolidating.
- **Consistency:** Copy good ("We shipped our rebrand with TraceLoop underlines everywhere."), attribution "Ana Duarte · 2:14" plausible.
- **Improvements:** No issues found beyond the category overlap.
- **Gaps:** No issues found.

### Hero CTA — category: "Hero" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Correct — button fill previews a press, a real feedback use case.
- **Grouping (category):** "Hero" consistent with "Hero Flourish."
- **Consistency:** Copy good ("Now in beta", "Motion that follows your product's lines", "Drop a path, get an animation. No keyframes, no library lock-in.", "Start tracing", "Docs") — no hype words, no gradient text.
- **Improvements:** No issues found — this is one of the stronger hero compositions in the batch (clear hierarchy: eyebrow, headline, subcopy, two actions).
- **Gaps:** No issues found.

### Footer Language — category: "Footer" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct for a dropdown opening.
- **Grouping (category):** Consistent with "Footer Rule."
- **Consistency:** Copy good, link columns plausible ("PRODUCT/Styles/Playground", "COMPANY/About/License", "CONNECT/GitHub/X"), language options realistic ("English", "Deutsch", "Français", "日本語").
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Review Highlight — category: "Reviews" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("the stars carry the emphasis").
- **Grouping (category):** "Reviews" overlaps heavily with "Testimonial" — both are a star/quote/avatar-attribution card. The quote text here ("The only loader library where the animation follows our logo instead of sitting next to it.") and attribution ("Mara Lindqvist") are even reused verbatim from "Testimonial Quote," reinforcing that these are the same content type under two category names. Recommend merging "Reviews" into "Testimonial" (or renaming one to clearly mean "aggregate rating summary" vs. "single quote").
- **Consistency:** Copy good, "2,314 reviews" and "4.9" rating plausible, no hype words.
- **Improvements:** Differentiate from "Testimonial Quote" with distinct copy (currently identical pull-quote text reused across two blocks reads as duplicated content rather than two deliberate compositions).
- **Gaps:** No issues found beyond the category/content duplication.

---

### Sidebar Active — category: "Sidebar" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Sidebar" standalone, clear.
- **Consistency:** Copy plausible ("Overview", "Deployments", "Members", "Settings", "api-gateway — deployed 2m ago", "4 synced", "2 building"), username "mara.l" consistent with "Leaderboard Top."
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Dashboard Mini — category: "Dashboard" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Reasonable for a data line plotting real numbers.
- **Grouping (category):** "Dashboard" standalone, clear.
- **Consistency:** Data plausible ("MRR $12.4k +8%", "Users 1,284 +3%"). No hype words.
- **Improvements:** 1) The block declares top-level `style: "progress"` but its only `parts` entry actually uses `style: "orbit"` for `.tl-chart` — the declared style and the real animation style disagree, which will mislead anything reading the top-level `style` field (search/filter/playground grouping) about what this block actually animates. Align the top-level `style` to `"orbit"` or document why it differs. 2) Same defect appears in "Revenue Chart" below — fix both together.
- **Gaps:** No issues found beyond the style-field mismatch.

### Revenue Chart — category: "Chart Card" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Reasonable.
- **Grouping (category):** "Chart Card" is a reasonable, distinct category from "Dashboard."
- **Consistency:** The `note` field contains a mojibake character: `"A chart card whose data line plots itself � the guide is the rest of the series"` — the em dash was corrupted into a replacement character (`�`) during a prior edit/encoding pass. This is a visible defect if the note is ever surfaced in the UI. Data otherwise plausible ("$48,240", "12.4%", "Mon/Wed/Fri/Sun").
- **Improvements:** 1) Fix the corrupted character in the note (should be an em dash `—`, matching the style used throughout the rest of the file). 2) Same top-level `style: "progress"` vs. actual `parts[0].style: "orbit"` mismatch as "Dashboard Mini" — fix both together.
- **Gaps:** The mojibake note and the style-field mismatch are the two defects here.

### Kanban Board — category: "Kanban" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("density and alignment carry it").
- **Grouping (category):** "Kanban" standalone, clear.
- **Consistency:** Ticket titles ("Bulk import CSV", "Drawer focus trap", "Empty-state copy", "Design tokens", "Checkout step", "Auth panel swap", "Command palette", "Release notes") are all plausible, specific-sounding engineering tickets — good realism, no placeholder junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Month Calendar — category: "Calendar" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("static, like every real calendar").
- **Grouping (category):** "Calendar" standalone, clear.
- **Consistency:** No hype words, no junk data. "October 2026" is a specific month/year — minor realism nit: relative to the current date context this project is operating in (December 2026), October 2026 is already in the past, which is a slightly odd default for a demo meant to look "current."
- **Improvements:** Consider a relative/evergreen month label, or at least keep it updated to a current or future month so the demo doesn't read as stale.
- **Gaps:** No issues found beyond the dated month label.

---

### Gallery Focus — category: "Gallery" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Gallery" standalone, clear.
- **Consistency:** "Studio shots", "24 items" plausible. Gradient tiles are explicitly documented file-header policy ("photo-shaped content uses gradient placeholders") standing in for photography, not a gradient-text/glow violation.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Bento Live — category: "Bento" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("emphasised by size and a live label, not by a pulsing ring").
- **Grouping (category):** "Bento" standalone, clear.
- **Consistency:** Copy good ("Everything ships as one file", "Flat, script-tag friendly, no import graph to learn.", "19 styles", "0 dependencies"), no hype words.
- **Improvements:** The markup includes a `class='tl-live'` hook with `position:relative` on the "Live" indicator dot, implying it was wired for an animated part at some point, but `parts` is empty and no part references it. This is a harmless but dead selector — either remove the unused class/positioning or confirm it's intentionally static and drop the leftover hook attributes.
- **Gaps:** No issues found beyond the unused class.

### Cart Summary — category: "Shopping Cart" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the shipping meter holds a real value.
- **Grouping (category):** "Shopping Cart" standalone, clear, and correctly distinct from "Checkout" (the next block).
- **Consistency:** Data plausible and internally consistent: "Trace Tee 1 × $32" + "Path Mug 2 × $18" = $32 + $36 = $68.00, matching the displayed subtotal — good arithmetic care, no junk data.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Checkout Pay — category: "Checkout" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Checkout" is correctly distinct from "Shopping Cart" and matches the amount ($68.00) carried over from "Cart Summary" — good cross-block continuity.
- **Consistency:** The card number used is `"4242 4242 4242 4242"` — this is the universally recognized Stripe test-mode card number, not a plausible-looking real card number (real-looking fake numbers vary their digits; this one is instantly recognizable as a dev placeholder to anyone who has touched payments code). It's a borderline case of "mock data that doesn't look real" even though it's a well-known convention rather than "asdf"/lorem-style junk.
- **Improvements:** Swap in a varied-looking fake card number (still obviously fictional, e.g. a non-Luhn-valid sequence with mixed digits) so the card reads as a real card on a real checkout screen rather than "visibly a Stripe test fixture."
- **Gaps:** No issues found beyond the card number choice.

### Product Sale — category: "Product Card" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Product Card" standalone, clear.
- **Consistency:** "Trace Tee", "$32" vs. struck-through "$40", "In stock", "Add to cart" — all plausible, consistent with "Trace Tee" pricing used in "Cart Summary" ($32 there too) — good cross-block consistency.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Signup Steps — category: "Authentication" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Authentication" consistent with "Login Field."
- **Consistency:** Copy fine, email `dev@studio.co` reused from "Newsletter Field" — consistent dev-persona email across blocks, not junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### About Story — category: "About" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "About" standalone, clear.
- **Consistency:** Copy is strong and specific, no hype words: "We kept rebuilding the same loading spinners per project. So we built the thing that builds them — once, around real paths.", "One person, one MIT file, no roadmap committee." Stats ("19 styles", "0 deps", "MIT forever") match figures used elsewhere (Bento Live: "19 styles"/"0 dependencies").
- **Improvements:** No issues found — this is one of the best-written copy blocks in the batch.
- **Gaps:** No issues found.

### Vertical Stepper — category: "Stepper" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Stepper" consistent with "Dots Stepper" and "Setup Progress."
- **Consistency:** "Ship release", "Step 2 of 4", steps "Build/Test/Deploy/Announce" — plausible, concrete.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Dots Stepper — category: "Stepper" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** Consistent with sibling Stepper blocks.
- **Consistency:** "Profile setup", "2 of 5", steps "Account/Profile/Photo/Prefs/Done" — plausible onboarding flow.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Setup Progress — category: "Stepper" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — bar holds a real completion value.
- **Grouping (category):** Consistent with sibling Stepper blocks.
- **Consistency:** "Complete your workspace", "3 of 4 done", steps "Invite/Import/Connect/Launch" — plausible onboarding checklist copy.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

### Inbox Unread — category: "Inbox" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Inbox" standalone, clear.
- **Consistency:** Copy excellent, realistic dev-tool inbox content: "Deploy finished — trace-loop ran 42 checks — all green", "Weekly digest — Your repo activity at a glance", "Invoice paid — Stripe — $29.00 settled". No hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Issue Tracker — category: "Issue List" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the bar holds a fixed real completion percentage.
- **Grouping (category):** "Issue List" is a reasonable, distinct category name (not duplicating "Kanban Board," which is a different structural pattern).
- **Consistency:** Issue titles ("Path clipping rounds wrong on curves", "Add reduced-motion collapse to drawer", "Docs: document the to option", "Ship the playground filter") are specific and plausible, with sensible tags (bug/feat/docs). "62% done" matches the bar's `to: 0.62` value.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Profile Settings — category: "Settings" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Settings" consistent with "Notification Toggles."
- **Consistency:** "D. Van Schull" and "traceloop.dev" are plausible-looking values, no junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Notification Toggles — category: "Settings" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** Consistent with "Profile Settings."
- **Consistency:** Labels ("Deployment events", "Weekly digest", "Mentions only", "Product updates") are plausible and specific.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Order Tracking — category: "Order History" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the route bar holds a fixed real progress value.
- **Grouping (category):** "Order History" standalone, clear.
- **Consistency:** "Order #1042", "In transit", "Arriving Thursday — 2 items, signature not required.", "Picked up Mon 9:14", "Out for delivery Thu 8:02" — all plausible, concrete shipment copy.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Integrations Grid — category: "Integrations" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("not a spinning ring").
- **Grouping (category):** "Integrations" standalone, clear.
- **Consistency:** Real, recognizable tool names used appropriately as generic UI mockup content (Stripe, GitHub, Slack, Figma, Vercel, Notion) with plain "Connected"/"Connect" status labels — no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Activity Timeline — category: "Activity" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Activity" standalone, clear.
- **Consistency:** "v2.3.0 tagged", "PR #88 merged — grain-spanner · 8:44", "Issue #91 opened — reduced-motion · 8:01", "Release published — npm · 7:38" — specific, plausible dev-activity copy.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### File Uploads — category: "File Manager" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the bar holds a real aggregate progress value.
- **Grouping (category):** "File Manager" standalone, clear.
- **Consistency:** File names and sizes plausible ("traceloop.zip", "4.2 MB"; "assets/", "128 items"; "demo-cut.mp4", "18.7 MB"; "brand-kit.pdf", "1.1 MB"), summary "3 of 4 complete · 24 MB total" reads as a reasonable approximate total given the folder entry has no fixed size.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Empty State — category: "Empty State" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Empty State" standalone, clear.
- **Consistency:** "No projects yet", "Create your first project to start tracing paths.", "New project" — plain, no hype words, no exclamation marks.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Search Results — category: "Search" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable for a search-field-widen interaction.
- **Grouping (category):** "Search" standalone, clear.
- **Consistency:** Result rows ("wrap(container, options)", "create(pathEl, options)", "DotLoader") are realistic API-doc-search content, no junk. However, the header label says "6 results" while only 3 result rows are rendered — the count and the visible content disagree.
- **Improvements:** Fix the mismatch: either change the label to "3 results" or add three more result rows so the count is truthful.
- **Gaps:** The "6 results" vs. 3-rows discrepancy is the defect — a shippable UI block shouldn't contradict its own count.

---

### Now Playing — category: "Audio Player" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correctly reasoned ("determinate, like real playback").
- **Grouping (category):** "Audio Player" standalone, clear.
- **Consistency:** "Pathwork", "TraceLoop FM · Ambient loops", "1:24"/"3:40" — plausible track/station naming, no junk, matches the `to: 0.38` value roughly (1:24 of 3:40 ≈ 38%) — good numeric consistency.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Contact Form — category: "Contact" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Contact" standalone, clear.
- **Consistency:** "Ada Lovelace" / "ada@analytical.dev" is a nice plausible-but-themed placeholder identity, not junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Notification Stack — category: "Banners & Toasts" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct.
- **Grouping (category):** Consistent with the rest of the Banners & Toasts group.
- **Consistency:** "Deploy complete", "Mara commented" — plausible, consistent with "Mara Lindqvist"/"mara.l" persona used across other blocks.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Undo Toast — category: "Banners & Toasts" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct.
- **Grouping (category):** Consistent with the rest of the Banners & Toasts group.
- **Consistency:** "File moved to Archive", "Undo" — plain, correct, no issues.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

## Blocks batch B (scenes-7.js – scenes-11.js)

Note on scope: every object in these five files carries a `category` field,
so all 39 are audited below as "blocks" per the brief, even though most are
single-component demos (navbar, button, field) rather than fully composed
page sections (dashboard, pricing page). All 39 declare a `motion:` field —
no missing classifications found in this batch. All five files share one
systemic issue repeated on every block: `styleCss: CARD` resolves to
`box-shadow: 0 2px 8px rgba(0,0,0,0.22)` via a literal `SHADOW` constant, not
one of the three binding elevation tokens (`--tl-shadow-soft/pop/modal`). That
is noted once here rather than repeated 39 times, but it is a real violation
on every card in this batch.

### animations/scenes-7.js

### Navbar Search — category: "Navbar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "micro"` present and honest — the search field widening is a small affordance, not a loop.
- **Grouping:** "Navbar" is sensible and matches the category used by "Navbar Account" (scenes-7) and "Navbar Tabs" (scenes-8).
- **Consistency:** Copy ("TraceLoop", "Styles", "Docs", placeholder "Search docs") is clean — no hype, no placeholder junk. Uses the ad-hoc `SHADOW` constant rather than a `--tl-shadow-*` token (file-wide issue, see above).
- **Improvements:** 1) Only two nav links ("Styles", "Docs") makes the bar read thin — add a third (e.g. "Playground") for a more realistic nav. 2) No right-aligned account/avatar element alongside search, so the bar feels like a toolbar strip, not a full navbar. 3) Add an active-link state so one of the two links reads as "current page".
- **Gaps:** No current-page indicator on the nav links.

### Navbar Account — category: "Navbar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "state"` present and honest — opening a dropdown is a state change.
- **Grouping:** "Navbar" consistent with siblings.
- **Consistency:** Items `["Profile", "Settings", "API keys", "Sign out"]` and trigger label `"mara.l"` are plausible, no junk data.
- **Improvements:** 1) The trigger is a bare username string with no avatar glyph/initials — add a small avatar circle for realism. 2) Add a divider before "Sign out", the standard pattern for destructive/exit items in account menus. 3) Box height (196) for a 4-item menu plus navbar feels arbitrary; tighten to match actual rendered menu height.
- **Gaps:** No email/plan line under the username at the top of the menu (common in real account dropdowns).

### Sidebar Icons — category: "Sidebar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correctly and honestly declared; this is the valid "static is a complete design" case.
- **Grouping:** "Sidebar" consistent with "Settings Sidebar" (scenes-7) and "Sidebar Badges" (scenes-8).
- **Consistency:** Project list "traceloop<br>playground<br>docs<br>examples" is plausible, no junk.
- **Improvements:** 1) The "Projects" list is plain text with no per-item icon — add a small file/folder glyph per row for density and hierarchy. 2) No user avatar anchoring the bottom of the rail (only a gear icon) — common real sidebar pattern. 3) Note claims "tooltips on hover" but nothing in the static markup demonstrates a tooltip; fine given `motion: static`, but the note oversells the interactivity.
- **Gaps:** No collapse/expand affordance and no active-page indication beyond the rail icon's background tint.

### Settings Sidebar — category: "Sidebar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "state"` present and honest — accordion expand is a state change.
- **Grouping:** "Sidebar" consistent.
- **Consistency:** "Members · 8", "Domains · 3", "Usage limits" are plausible, real-sounding mock data.
- **Improvements:** 1) "Profile" sits as a flat row with no chevron while "Workspace" is collapsible — the two items look visually similar but behave differently with no visual cue distinguishing a leaf link from a group header. 2) No current-page highlight anywhere in the panel. 3) Add a second group (e.g. "Billing") so the accordion pattern reads as a real multi-section settings nav rather than one lone expandable item.
- **Gaps:** No issues beyond the above; otherwise a reasonably complete composition.

### Button Loading — category: "Button" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Button" consistent with "Destructive Button", "Icon Buttons", "Save Spinner".
- **Consistency:** The caption `"fills, then confirms"` is a demo/teaching label describing the animation to the viewer, not real interface copy — this is exactly what reads as an animation showcase rather than a composed UI block.
- **Improvements:** 1) Remove the meta caption and replace with real content (e.g. a "Last saved" timestamp) or drop it entirely. 2) The button floats alone in the card with no surrounding form — pair it with one or two mock fields above so "Save changes" has something to save. 3) Add a secondary "Cancel" button beside it for a realistic form action row.
- **Gaps:** No form around the button — currently reads as a component showcase, which the project's own binding rule calls broken.

### Icon Buttons — category: "Button" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "micro"` present; reasonably honest for an attention/shine affordance.
- **Grouping:** "Button" consistent.
- **Consistency:** No copy issues (icon-only toolbar); no labels to evaluate for hype/junk.
- **Improvements:** 1) Four icon buttons with no labels or context — add a header (e.g. "Document actions") so the toolbar reads as part of a real surface. 2) The shimmering "live" button is the gear/settings icon with no stated reason it's drawing attention — pick an icon whose attention state makes semantic sense (e.g. a bell with an unread badge). 3) Group related actions with a divider rather than one undifferentiated row.
- **Gaps:** Icon-only buttons have no visible labels or tooltips, a real accessibility/clarity gap for a shippable toolbar.

### Breadcrumb Trail — category: "Breadcrumbs" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct and honest.
- **Grouping:** "Breadcrumbs" (plural) is the only plural-form category in this batch, inconsistent with sibling singular categories like "Pagination" and "Pricing" — minor naming-style drift worth normalizing.
- **Consistency:** The trail is `Home > Library > "Orbit loader"` — "Orbit loader" is the library's own former/internal component name bleeding into the mock data, rather than a generic realistic page title (e.g. "Documentation › Components › Button"). This undercuts the "real UI" illusion the audit is checking for.
- **Improvements:** 1) Replace "Orbit loader" with a generic, unrelated page name. 2) Rename the category to "Breadcrumb" (singular) to match sibling naming. 3) Consider a 4th level for a more realistic deep path.
- **Gaps:** None beyond the above.

### Pagination — category: "Pagination" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct and honest.
- **Grouping:** "Pagination" sensible, singular, consistent.
- **Consistency:** Page numbers 1, 2, 3, …, 8 — plausible, no junk values.
- **Improvements:** 1) No "Page 2 of 8" or result-count text accompanying the pager — add one for completeness. 2) The pager floats alone with no table/list above it; it would read better as the footer of the "Sortable Table" block's composition. 3) Verify the active circle's white-on-dark-grey contrast against the polish-audit contrast gate.
- **Gaps:** No surrounding list/table context — reads as an isolated component rather than part of a page.

### animations/scenes-8.js

### Navbar Tabs — category: "Navbar" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "state"` present and honest — underline crawling to the clicked tab is a state change.
- **Grouping:** "Navbar" consistent with the two scenes-7 navbar blocks.
- **Consistency:** Labels "Styles", "Docs", "Blog" are clean, no issues.
- **Improvements:** 1) Tabs-only navbar with no search or account area is thinner than the other two navbar demos; consider a variant combining tabs with an account avatar. 2) The 170px width for 3 tabs including "Blog" is tight — verify no wrapping/overflow. 3) None else major.
- **Gaps:** None beyond the above.

### Sidebar Badges — category: "Sidebar" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct.
- **Grouping:** "Sidebar" consistent.
- **Consistency:** "Overview", "Deployments" (3), "Members", "Usage" (12), "Settings" — plausible real-sounding nav items and counts.
- **Improvements:** 1) Rows have no icons, unlike "Sidebar Icons" (scenes-7) — add a leading icon per row for visual hierarchy and consistency with sibling sidebar blocks. 2) No workspace header above the list, unlike "Settings Sidebar"'s "Settings" title — add one for composition consistency across the Sidebar category. 3) "Settings" sits in the flow with no divider separating it from the primary nav items, though it's conventionally demoted to the bottom.
- **Gaps:** Text-only rows read thin for a nav rail; missing icons is the main gap.

### Destructive Button — category: "Button" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "micro"` present and reasonably honest.
- **Grouping:** "Button" consistent.
- **Consistency:** Caption `"border traces, then holds"` is, again, a meta/demo-explaining label rather than real interface copy (same pattern flagged in "Button Loading").
- **Improvements:** 1) Remove the meta caption; a real destructive-action card needs a warning line like "This can't be undone", which is entirely absent here — the single biggest realism gap on this card. 2) Pair "Delete workspace" with a "Cancel" button, the standard pairing for destructive confirmations. 3) Consider framing this inside a modal/dialog context rather than a bare floating button.
- **Gaps:** Missing the standard warning copy for a destructive action — a "Delete workspace" button with zero warning text undersells the stakes of the action.

### Sortable Table — category: "Data Table" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct.
- **Grouping:** "Data Table" is sensible and Title Case consistent with other multi-word categories ("Chart Card", "Empty State", "Audio Player").
- **Consistency:** File rows ("intro.pdf" 2.4 MB, "demo-loop.mp4" 18.1 MB, "shapes.svg" 41 KB, "README.md" 9 KB) are plausible and real-looking; "demo-loop.mp4" at 18.1 MB reappears identically in "File Upload" (scenes-11), a nice bit of continuity rather than an inconsistency.
- **Improvements:** 1) Only two columns (File, Size) — add a third (e.g. "Modified") for a more realistic data table. 2) No row-count footer ("4 of 128 files") to suggest the table is paginated, despite a separate "Pagination" block existing in the catalog. 3) No hover/selection state implied anywhere.
- **Gaps:** Thin two-column, four-row schema for a "Data Table" category entry.

### Donut Chart — category: "Chart Card" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "functional"` present and honest — the ring fills to communicate real data.
- **Grouping:** "Chart Card" consistent with "Bar Chart", "Sparkline Stat", "Live Counter", "Milestone Counter", "Rough Chart".
- **Consistency:** Legend values "Video 52%", "Docs 31%", "Other 17%" sum to 100%, but the center label reads `"68%"` — a number that matches neither any single legend item nor an obvious total. This is a genuine data inconsistency, not a style nit.
- **Improvements:** 1) Fix the center label so it's either consistent with the legend (e.g. remove it, since the legend already sums to 100%) or clearly labeled as a separate metric (e.g. "68% of quota used"). 2) Add a chart title (e.g. "Storage by type") — nothing currently identifies what the donut measures. 3) Add absolute units (GB) to the legend, not just percentages.
- **Gaps:** The unexplained, inconsistent "68%" center figure is a real defect worth fixing before this reads as a finished chart card.

### Bar Chart — category: "Chart Card" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Chart Card" consistent.
- **Consistency:** "Deploys per day" / "This week" with Mon–Fri values up to 0.95 — plausible, no junk numbers.
- **Improvements:** 1) Two bars are both labeled "T" (Tue and Thu) with nothing distinguishing them beyond position — minor ambiguity. 2) No value labels on the bars themselves (viewers only see relative height, not actual deploy counts) — add a small number atop each bar. 3) No baseline/gridline value shown.
- **Gaps:** Missing numeric labels on bars is the main content gap for a card meant to communicate real counts.

### Empty Search — category: "Empty State" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` declared, but the note claims "the query echoed back and a clear action" — neither is present in the markup (no echoed search term, no action button), so the note overstates what the config actually delivers.
- **Grouping:** "Empty State" sensible, unique.
- **Consistency:** Copy "No matches" / "Nothing in the library matches that query. Try a style name or a category." is clean, realistic, no hype or exclamation marks.
- **Improvements:** 1) The `.tl-mag` span (56×56, meant to hold a magnifier icon) is empty — no inline SVG and no loader part targets it, so nothing renders there; insert a real inline SVG icon. 2) Add a "Clear search" or "Browse all" button, since the note promises "a clear action" that doesn't exist in the HTML. 3) Echo the actual searched term (e.g. "No matches for \"orbit\"") to match the note's claim.
- **Gaps:** Two real gaps: the icon placeholder renders empty, and the note's claims (echoed query, clear action) aren't backed by the markup.

### animations/scenes-9.js

### Login Form — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent with the rest of the auth family in this file.
- **Consistency:** Copy is clean; "Sign in" / "Sign up" labels, no hype, no exclamation marks.
- **Improvements:** 1) No "Forgot password?" link near the password field — a standard login element, notably missing given the catalog has a dedicated "Forgot Password" block elsewhere. 2) No "remember me" checkbox. 3) Consider echoing the social-login pattern used in "Social Login" (scenes-10) for a more complete picture, or leave minimal if intentionally a focused demo.
- **Gaps:** Missing "Forgot password?" link is the clearest gap for a form that otherwise looks finished.

### Signup Fields — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "Mara Lindqvist" / "mara@acme.co" — plausible, and the same persona recurs consistently across "Auth Card Flip", "Settings Flip", and "Wizard Steps" (good continuity). Copy "Free while you build — no card required." is clean, no hype, no exclamation.
- **Improvements:** 1) No password field on a signup form is a significant realism gap — users expect to set a password at signup. 2) No terms/privacy checkbox. 3) No visible submit button — the box ends on a caption line with no CTA.
- **Gaps:** Missing password field and missing submit button; this reads as a two-field teaser rather than a complete signup form.

### Card Field — category: "Checkout" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Checkout" sensible and distinct from "Authentication"/"Form".
- **Consistency:** Card number "4242 4242 4242 4242" is the well-known Stripe test-card pattern — a recognizable placeholder rather than genuinely novel-looking mock data, worth swapping for a generic-looking fake number so it doesn't read as literally copied test fixture data.
- **Improvements:** 1) Add a cardholder-name field, standard on real checkout card forms. 2) "MM / YY" and "CVC" never show filled sample values while the card-number field animates in a full value — an inconsistent mix of filled vs. permanently-empty field states in the same card. 3) No "Pay" CTA button — the field floats with no final action.
- **Gaps:** Expiry/CVC permanently showing placeholder labels while the card number types out a real value is the clearest internal inconsistency.

### OTP Code — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "Sent to hi@traceloop.dev" reuses the same mock domain as "Forgot Password" and "Social Login" — good continuity, no junk data.
- **Improvements:** 1) No "Didn't get a code? Resend" link, a standard OTP element. 2) No countdown/expiry timer for the code. 3) None else major.
- **Gaps:** Missing resend-code affordance.

### Comment Field — category: "Contact" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Contact" is a poor fit — this is a comment/chat composer, not a contact-the-company form. It overlaps conceptually with the "Chat" category used by "Chat Conversation" (scenes-11); these should likely share a category or this one should be renamed (e.g. "Comments").
- **Consistency:** The typed value is `"Beautiful trace!"` — this has an exclamation mark in interface text, a direct violation of the binding "No exclamation marks in interface text" rule.
- **Improvements:** 1) Rename/regroup the category away from "Contact" toward something like "Comments" or merge with "Chat". 2) Remove the exclamation mark: "Beautiful trace." 3) Add context above the field (whose post/thread this is) — currently an isolated input + send button with no surrounding thread.
- **Gaps:** No thread/post context; isolated composer reads as a component, not a composed block.

### Auth Card Flip — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "state"` present and honest — a real state swap between two complete panels.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "Trusted by 40,000 builders" is a plausible, realistic social-proof stat (not "123,456"-style junk). "mara@acme.co" / "Acme Inc" persona reused consistently.
- **Improvements:** 1) Could add a password-strength hint on the signup side. 2) None else major.
- **Gaps:** No issues found — this is one of the more complete, well-composed blocks in the batch (header, fields, CTA, caption on both faces).

### App Download — category: "Download" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` is declared, but the note itself says "the primary store button fills while it 'downloads'" — that's a determinate progress/state communication, which fits the project's own "functional" bucket (as used by "File Upload", "Donut Chart", "Bar Chart") better than "micro". Likely misclassified.
- **Grouping:** "Download" is a reasonable standalone category.
- **Consistency:** "TraceLoop", "4.9 · 2.1k ratings · 18 MB" are plausible app-store-style stats, no hype, no junk.
- **Improvements:** 1) Reclassify `motion` to `"functional"` to match how similar progress-communicating blocks are tagged elsewhere. 2) Generic gradient square stands in for an app icon — a distinguishing icon would help. 3) None else major.
- **Gaps:** Motion-classification mismatch is the main issue; content is otherwise solid.

### Wizard Steps — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "state"` present and honest.
- **Grouping:** "Authentication" is a reasonable home for an onboarding wizard alongside Signup.
- **Consistency:** "hi@traceloop.dev", "Acme Studio" — plausible and consistent with the file's established brand/persona continuity.
- **Improvements:** 1) No back button across the three steps — only forward "Continue", which limits realism for a multi-step flow. 2) Only two real input steps before "done" is a fairly thin wizard. 3) Step dots carry no per-step label beyond the single live caption text.
- **Gaps:** Missing back-navigation is the clearest gap.

### Settings Flip — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "state"` present and honest.
- **Grouping:** Mis-grouped — this block swaps between a settings-toggle panel and a profile panel; it has nothing to do with authentication (no login/signup/credential flow). It should be its own "Settings" or "Account" category rather than filed under "Authentication", which otherwise consistently means login/signup/OTP/password-reset elsewhere in this same file.
- **Consistency:** "Mara Lindqvist" / "mara@acme.co" persona reused consistently; "12 projects / 4.9 rating / 2024 joined" stats are plausible.
- **Improvements:** 1) Recategorize to "Settings" rather than "Authentication". 2) The Profile face has an "Edit profile" CTA but the Settings face has no equivalent save/confirm action — asymmetric CTA parity between the two swapped states. 3) None else major.
- **Gaps:** Missing a save/confirm action on the Settings face to match the Profile face's "Edit profile" button.

### animations/scenes-10.js

### Social Login — category: "Authentication" (animations/scenes-10.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** Copy is clean — no hype, no exclamation; "hi@traceloop.dev" continuity with the rest of the auth family.
- **Improvements:** 1) Pairing "GitHub" with "Email link" as the two top OAuth-style buttons is an odd mismatch — real social-login rows usually pair two genuine OAuth providers (e.g. GitHub + Google) and keep magic-link/email as the separate section below, which this card already has. 2) The top "Email link" button and the bottom email field + "Log in" button both represent email-based auth paths in the same card, which is a confusing duplication. 3) Swap "Email link" for a second real provider like Google.
- **Gaps:** Overlapping/duplicate email-based CTAs is the clearest structural issue.

### Forgot Password — category: "Authentication" (animations/scenes-10.js)
- **Start/End (motion field):** `motion: "micro"` present and reasonably honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "hi@traceloop.dev", "Send reset link", "Link expires in 30 minutes" — all clean, plausible, no issues.
- **Improvements:** 1) No "Back to log in" link, the standard companion element on a password-reset screen. 2) Could show a sent-confirmation state as a secondary demo, though a single-state card is acceptable scope. 3) None else major.
- **Gaps:** Missing "Back to log in" link.

### animations/scenes-11.js

### File Upload — category: "Upload" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Upload" sensible, singular, consistent with "Checkout"/"Download".
- **Consistency:** "demo-loop.mp4", "18.1 MB · uploading", "70%" — plausible and consistent with the identical filename/size used in "Sortable Table" (scenes-8), a nice continuity touch.
- **Improvements:** 1) No cancel/pause control on the in-progress upload row — a standard dropzone affordance that's missing. 2) Only one file is shown mid-upload with no completed-file history above it, which would read more like a real file manager. 3) None else major.
- **Gaps:** Missing cancel affordance on the active upload.

### Chat Conversation — category: "Chat" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` is declared, but a live typing indicator communicates real conversational state (someone is typing right now) — that fits the project's own "functional" or "state" bucket better than "showcase", which is reserved for when the animation itself is the point. Likely misclassified.
- **Grouping:** "Chat" sensible, standalone.
- **Consistency:** "Hey — did the new trace land?" / "Just pushed it. The drawer edge draws now." / "Pulling it — one sec" are realistic, in-voice, no hype, no exclamation marks.
- **Improvements:** 1) Reconsider the motion classification to "functional" or "state". 2) Add sender avatars/initials to the bubbles — currently relies solely on alignment/color to distinguish speakers. 3) None else major; the copy itself is a highlight of this batch.
- **Gaps:** No avatars/sender identification beyond bubble side and color.

### Onboarding Checklist — category: "Checklist" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — technically valid (no loader is attached), but the third row's element carries class `tl-check-live`, a name that implies it should animate, which it never will under this config — a naming leftover that signals unfinished intent even though the classification itself is honest.
- **Grouping:** "Checklist" sensible, unique.
- **Consistency:** "Create your account" (done), "Install the CLI" (done), "Invite your team" (todo) are plausible; "2 of 4" progress count is consistent with four rows.
- **Improvements:** 1) The third ("live") row renders icon-only with **no text label at all** — fix by giving it a real label like "Connect your first project"; right now it looks broken rather than intentional. 2) Rename or repurpose the `tl-check-live` class since nothing ever animates it under `motion: static`. 3) Add a primary CTA ("Continue setup") under the list to make it actionable.
- **Gaps:** The third row's missing text label is a genuine content bug, not a style choice.

### Sparkline Stat — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Chart Card" consistent.
- **Consistency:** "Traces drawn" / "12,480" / "+18%" — plausible, no junk numbers, no hype.
- **Improvements:** 1) No comparison-period label (e.g. "vs last week") for the "+18%" figure. 2) No axis/date labels on the sparkline (acceptable at this compact size). 3) None else major.
- **Gaps:** Missing comparison-period context for the percentage change.

### Rec Indicator — category: "Audio Player" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and reasonably honest (the pulsing dot communicates live recording state).
- **Grouping:** Mis-grouped — this is a passive "REC + timer" status badge with no playback controls (no play/pause, scrubber, waveform), so filing it under "Audio Player" is misleading; it should be something like "Recording Indicator" or a general status/badge category.
- **Consistency:** "REC" / "00:34" — clean, plausible, no issues.
- **Improvements:** 1) Recategorize away from "Audio Player". 2) Add a stop/pause control if it's meant to represent part of a recorder UI, or make clear it's purely a status badge. 3) Add a mic icon or waveform for visual context beyond the bare dot + text.
- **Gaps:** The category/content mismatch (no player controls under "Audio Player") is the main issue.

### Handwritten Annotation — category: "Annotation" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and honest — the drawing effect is explicitly the feature here.
- **Grouping:** "Annotation" unique and reasonable.
- **Consistency:** "Ship the trace loop before Friday — the launch demo needs it." / "reviewed · 2 comments" — realistic, in-voice sprint-note copy, no hype, no exclamation marks.
- **Improvements:** 1) No author/avatar attached despite "2 comments" implying a collaborative context — add a small attribution. 2) Consider a separate due-date chip for scannability. 3) None else major.
- **Gaps:** Missing author attribution; otherwise a well-composed, creative block.

### Burst Confirm — category: "Confirmation" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and honest — a one-shot celebratory moment, which the note itself frames as "done, loudly".
- **Grouping:** "Confirmation" is a new single-use category for what is really a payment-success moment; it overlaps with "Checkout" (used by "Card Field") and could reasonably merge into it rather than spawning a one-block category.
- **Consistency:** "Payment confirmed" / "$49.00 · just now" / "receipt sent" — concrete, plausible, no hype, no exclamation.
- **Improvements:** 1) Consider merging the category into "Checkout". 2) Add a "View receipt" action — currently just a passive caption with no affordance. 3) Note that this is the third block in this file using a pulse-ring motif (alongside "Rec Indicator" and "Milestone Counter"'s dot) — each use is arguably justified by context, but worth a second look against the binding "never reach for pulse/orbit/glow as the answer" guidance.
- **Gaps:** No "view receipt" action.

### Price Strike — category: "Pricing" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correctly and honestly declared; a clean example of the "static is a valid, complete design" rule, with the note explicitly stating "no motion; the typography does the selling."
- **Grouping:** "Pricing" reasonable, though note it sits alongside "Checkout" (Card Field) and "Confirmation" (Burst Confirm) as three separate single-block commerce categories that could arguably consolidate.
- **Consistency:** "$99" struck / "$49" / "launch week" badge — concrete numbers, no hype, no junk.
- **Improvements:** 1) Add a product/plan name above the prices (e.g. "Pro plan") — right now it's just numbers floating with no context. 2) Add a CTA button ("Upgrade now" / "Buy") — a pricing moment with no action is incomplete. 3) Consider a time-bound reason for the badge (e.g. "ends in 3 days") rather than the static "launch week" label alone.
- **Gaps:** Missing product name and CTA button — this is a price snippet, not a complete pricing block.

### Live Counter — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and reasonably honest for a count-up effect.
- **Grouping:** "Chart Card" consistent, though this is a near-duplicate composition of "Sparkline Stat" (label + big number + trend line) — worth differentiating the two or merging.
- **Consistency:** "Requests today" with a starting "0" — the countup `parts` entry has no `value` target field (unlike "Milestone Counter", which declares `value: 10000`), so the number this counts up to is undeclared in config, a likely omission rather than a deliberate default.
- **Improvements:** 1) Add an explicit `value` option to the countup part, matching "Milestone Counter"'s pattern. 2) Add a trend caption like "Sparkline Stat"'s "+18%" for consistency within the Chart Card family. 3) Differentiate the composition from "Sparkline Stat" so the two don't read as the same block twice.
- **Gaps:** Missing `value` target on the countup part is a likely config bug, and the near-duplicate layout versus "Sparkline Stat" raises a consolidation question.

### Invalid Field — category: "Form" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "micro"` present and honest — shake plus underline is a feedback micro-interaction.
- **Grouping:** "Form" is a reasonable generic bucket, distinct from the domain-specific "Authentication"/"Checkout" categories.
- **Consistency:** Value "hi@traceloop" (missing ".com") paired with caption "Missing a domain — add .com" is a deliberate, realistic, well-constructed error state — no issues found.
- **Improvements:** 1) Consider showing the field within a bit more form context (other fields above/below) since it's currently isolated. 2) None else major.
- **Gaps:** No issues found.

### Milestone Counter — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and honest.
- **Grouping:** "Chart Card" consistent, but this is the third near-identical "label + big number + small accent" composition in the category alongside "Live Counter" and "Sparkline Stat" — worth differentiating.
- **Consistency:** "Stars on GitHub" / `value: 10000` / "crossed 10k this morning" — concrete, plausible, no hype, no exclamation.
- **Improvements:** 1) Differentiate from "Live Counter"/"Sparkline Stat" (e.g. add a comparison bar or sparkline specific to stars) to avoid three near-duplicate Chart Card entries. 2) The pulsing "mile-dot" next to the counter has no caption explaining what it signifies (a live update ping?) — clarify or remove. 3) None else major.
- **Gaps:** Unclear semantic purpose of the pulsing dot.

### Rough Chart — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Chart Card" consistent.
- **Consistency:** Header reads "Weekly traces" but only four days (Mon–Thu) are shown — a "weekly" chart covering just over half the week is a real content/accuracy inconsistency (compare "Bar Chart" in scenes-8, correctly scoped Mon–Fri under the header "This week").
- **Improvements:** 1) Either extend to all 7 days or relabel the header to match the shown range (e.g. "Early-week traces"). 2) Add value labels on the hand-drawn bars. 3) None else major.
- **Gaps:** The "Weekly" header not matching the 4-day data is a factual inconsistency worth fixing.

### Save Spinner — category: "Form" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "micro"` present and reasonably honest.
- **Grouping:** "Form" consistent with "Invalid Field".
- **Consistency:** Label "Saving…" is clean, no hype, no exclamation.
- **Improvements:** 1) The button floats alone with no form fields around it — the same isolation issue flagged on "Button Loading"; pair it with at least one or two fields so "Saving…" has visible content behind it. 2) Add a secondary "Cancel" action. 3) None else major.
- **Gaps:** No surrounding form context — reads as a component showcase rather than a composed block.

---

## Blocks batch C (scenes-12.js – scenes-16.js)

### Task Queue — category: "List" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`showcase`). Questionable honesty: the note frames this as a real feature ("a priority queue that reshuffles when you click it"), but the config drives it with `intervalMs: 2800` — an auto-cycling interval, not a click handler. Either the note is wrong about the trigger, or the classification should be `functional` (it demonstrates real re-prioritization, not decoration).
- **Grouping (category):** "List" is sensible and shared correctly with Race Standings.
- **Consistency:** Mock copy ("Fix drawer edge flash", "Docs pass on STYLES-UI", "Ship the counter style", "Playground filter fade") is TraceLoop's own internal backlog, not a generic product's task queue. It reads as the library demoing itself rather than a believable third-party UI. `CARD` uses an ad-hoc `box-shadow:0 2px 8px rgba(0,0,0,0.22)` instead of one of the three `--tl-shadow-*` tokens — violates the binding elevation rule.
- **Improvements:** 1) Swap the backlog items for a generic build-queue product (e.g. "Rebuild search index", "Rotate signing keys") so the block doesn't double as internal dogfooding. 2) Replace the ad-hoc shadow with `--tl-shadow-soft`. 3) Reconcile the note's "click it" claim with the actual trigger mechanism.
- **Gaps:** No empty/complete state shown (what the queue looks like with 0 items or after all P0s clear).

### Race Standings — category: "List" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`showcase`), same auto-interval-vs-"click" mismatch as Task Queue.
- **Grouping (category):** Consistent with Task Queue under "List".
- **Consistency:** Names ("K. Virtanen", "M. Okafor", "J. Alvarez", "T. Lindqvist") and gaps ("+0.412", "+0.877") read as plausible racing data — no issues. Same ad-hoc `CARD` box-shadow issue as every scenes-12 block.
- **Improvements:** Use the shared `--tl-shadow-*` token instead of the local `SHADOW` constant (applies to the whole file, not just this card).
- **Gaps:** None significant; this one is close to finished.

### Search Suggestions — category: "Search" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`micro`), but the field auto-loops a simulated typing animation (`durationMs:300, restMs:1800`) with no real trigger — that's closer to `showcase` (demoing the style) than `micro` (a small reaction to a real user action).
- **Grouping (category):** "Search" is sensible, no sibling to compare against.
- **Consistency:** File names ("drawer-loader.js", "dot-loader.js", "docs/drawer.md") are again TraceLoop's own source tree, not a generic file-search result set — same dogfooding tell as Task Queue. No hype words, no stray box-shadow in this card (uses the shared `CARD`, same elevation-token issue as the whole file).
- **Improvements:** 1) Replace the search results with generic filenames unrelated to this repo. 2) Reclassify motion as `showcase` if the loop has no real trigger, or make the field respond to an actual click/focus if `micro` is intended.
- **Gaps:** No "no results" or loading state shown for a search UI, which is a common state worth demonstrating.

### Rating Stars — category: "Rating" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`static`), honest — `parts: []`, nothing animates. A good example of the "static is a valid, complete design" rule.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Rate this trace" / "4.8 · 2,314 ratings" — plausible, no placeholder junk. Card uses the ad-hoc `CARD` shadow (file-wide issue).
- **Improvements:** Minor only — the card is thin content (one label, stars, one stat line); could add a short "what you rated" or a submit affordance to read as a finished rating widget rather than a static display.
- **Gaps:** No indication of whether 4.8 is the user's own rating or an aggregate; no call to action.

### Download Manager — category: "Download" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`functional`), honest — three real states (done/filling/queued) driven by `progress`.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "traceloop-2.0.zip", "playground-assets.zip", "examples-bundle.zip" are the project's own release artifacts, not generic downloads — same dogfooding pattern as other scenes-12 blocks. Ad-hoc `CARD` shadow issue again.
- **Improvements:** 1) Use generic filenames (e.g. "quarterly-report.pdf", "team-photos.zip") so the block reads as a real product feature rather than a TraceLoop self-demo. 2) Token-ize the shadow.
- **Gaps:** No file size or transfer speed shown, which real download managers almost always surface.

### Notification Bell — category: "Banners & Toasts" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`micro`), reasonably honest for a one-shot bell-judder-on-arrival pattern, even though the demo loop repeats every 2.4s for preview purposes.
- **Grouping (category):** "Banners & Toasts" is a stretch for a bell/badge icon with no banner or toast present — this reads more like a "Notification" affordance than a banner/toast. Worth checking against other banner/toast blocks for a closer fit, or splitting a narrower category.
- **Consistency:** "New activity" / "3 mentions since yesterday" — generic and plausible, no issues. Ad-hoc `CARD` shadow again.
- **Improvements:** 1) Reconsider the category — this is a bell/badge notification affordance, not a banner or toast. 2) Token-ize the shadow.
- **Gaps:** None major; this is a tight, finished-looking component.

### Checkout Stepper — category: "Checkout" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`state`), honest — three real states (cart/payment/confirmation) via `swap`.
- **Grouping (category):** "Checkout" is correct and consistent with Add to Cart in scenes-13.js.
- **Consistency:** "TraceLoop license $49" is self-referential (dogfooding), but less egregious than other examples since it's a plausible line item. "Team seats × 3" priced at "$0" is a real data inconsistency — either this should show an actual seat price or say "included", not a bare $0, which reads like an unfinished placeholder. Card total "$49.00" is internally consistent only because the $0 line contributes nothing. Ad-hoc shadow issue again.
- **Improvements:** 1) Fix "$0" — give the Team seats line a real price or relabel it "included". 2) Swap "TraceLoop license" for a generic product name to avoid the dogfooding pattern.
- **Gaps:** No order-number or email confirmation detail on the "Order confirmed" panel beyond "receipt sent to your inbox" — fine for this scale, but a real checkout usually also shows an order ID.

### Follow Button — category: "Social" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`micro`), honest — one-shot fill + check-draw.
- **Grouping (category):** "Social" is sensible and standalone.
- **Consistency:** Avatar "TV" and handle "traceloop" / "animation library" is self-referential (the library following itself), continuing the dogfooding pattern seen across scenes-12.js. Ad-hoc shadow issue again.
- **Improvements:** Use a generic account name/avatar instead of "traceloop" so the block reads as a real social UI rather than the library's own account card.
- **Gaps:** None significant — tight and otherwise complete.

### Stats Row — category: "Chart Card" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`showcase`), reasonable for a count-up-on-load dashboard row.
- **Grouping (category):** Mislabeled — this card contains zero charts, only three plain numbers. "Chart Card" should be reserved for cards that actually chart something (compare Report Page's line chart or Environment Monitor's sparklines). This is closer to "Stats", the category already used by Environment Monitor in scenes-16.js — a clear near-duplicate/merge candidate.
- **Consistency:** "Traces" 12,840 / "Styles" 23 / "Stars" 3,141 are TraceLoop's own GitHub-style metrics (stars, styles) — dogfooding again, and oddly specific to this library rather than a generic product dashboard. Ad-hoc `CARD` shadow (this file also defines its own un-tokenized `SHADOW`).
- **Improvements:** 1) Recategorize to "Stats" and consolidate with Environment Monitor's category. 2) Replace "Styles"/"Stars" with generic KPI labels (e.g. "Users", "Revenue", "Uptime"). 3) Token-ize the shadow.
- **Gaps:** None structural; the three-stat layout itself is clean.

### Storage Gauge — category: "Chart Card" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`functional`), honest — gauge fill + count-up together represent one real value.
- **Grouping (category):** A semicircle gauge is a reasonable fit for "Chart Card" (unlike Stats Row above).
- **Consistency:** "72% of 50 GB used" is plausible and generic. Ad-hoc shadow issue (file-wide).
- **Improvements:** Token-ize the shadow; otherwise fine.
- **Gaps:** No label for what is using the storage (files vs. backups vs. media) — a real storage gauge usually breaks this down, even briefly.

### Poll Results — category: "Poll" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`functional`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Which style next?" with options "Page morph" and "Scroll reveals" are TraceLoop's own roadmap/animation-style names, not a generic poll topic — dogfooding again. "1,204 votes · closes Friday" is plausible phrasing. Ad-hoc shadow issue.
- **Improvements:** Replace the poll topic with a generic product decision (e.g. "Which feature next?" with generic option names) so the block isn't legible as TraceLoop's own internal roadmap vote.
- **Gaps:** None structural.

### Add to Cart — category: "Checkout" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`micro`), honest — one fill + one count-up tied to a single purchase action.
- **Grouping (category):** Correct, consistent with Checkout Stepper in scenes-12.js.
- **Consistency:** "TraceLoop Pro $49.00 · one-time" — again self-referential, but at least consistent with the $49 figure used in Checkout Stepper (a small positive for cross-block consistency). Ad-hoc shadow issue.
- **Improvements:** Generic product name would remove the last dogfooding instance in this pair; otherwise solid.
- **Gaps:** None significant.

### Theme Switch — category: "Settings" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`state`), honest — two real states (dark/light) via `swap`.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Dark mode / on since 8:04 pm", "Light mode / easier on daylight" — plausible, no issues. Ad-hoc shadow issue.
- **Improvements:** Token-ize the shadow; otherwise a clean, finished-reading component.
- **Gaps:** None significant.

### Video Scrubber — category: "Audio Player" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`functional`), honest for the playhead-crawl behavior.
- **Grouping (category):** Mislabeled. The content is explicitly a video ("traceloop-in-90s.mp4", a play triangle, named video chapters) but filed under "Audio Player". This should be its own "Video Player" category or merged into whatever video category exists elsewhere in the catalog — filing a video scrubber under Audio is the kind of category drift the project's taxonomy rules exist to prevent.
- **Consistency:** "traceloop-in-90s.mp4" with chapters "intro", "the FLIP trick", "outro" is self-referential marketing copy for the library itself — dogfooding again, and also oddly promotional ("the FLIP trick") for what's meant to read as a generic UI block. Ad-hoc shadow issue.
- **Improvements:** 1) Recategorize to a video-specific category, not "Audio Player". 2) Replace the filename/chapters with a generic video (e.g. a product demo or tutorial unrelated to TraceLoop).
- **Gaps:** No volume/playback-rate controls, but that's a reasonable omission for this scale of demo.

### Gallery Zoom — category: "Gallery" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`showcase`), reasonable for a self-looping lightbox demo.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Trip photos" / "Click the photo to zoom it" — generic and fine, no hype words, no exclamation marks. However the thumbnail itself carries an explicit ad-hoc `box-shadow:0 2px 8px rgba(0,0,0,0.3)` — a second, file-local violation of the three-token elevation rule distinct from the shared `CARD` shadow.
- **Improvements:** 1) Replace the thumbnail's inline shadow with `--tl-shadow-soft` (or `-pop`, since it floats above the layout). 2) The caption/body text column is thin (three skeleton bars + one line) — add a real caption sentence so it reads as a populated gallery rather than a loading skeleton.
- **Gaps:** The right column looks like a loading skeleton (plain gray bars) rather than finished content — unclear if that's intentional placeholder or an actual gap.

### Compose Dial — category: "Application Shell" (animations/scenes-13.js)
- **Start/End (motion field):** Present but dishonest: `motion: "static"` directly contradicts the block's own note — "The trigger fans its actions out upward with staggered scale-in; closing reverses the stagger." A fanning, staggered scale-in/out is real motion, not a static design. This should be `state` (menu open/closed) or `micro`, not `static`. This is exactly the kind of missing-or-wrong classification the binding rule is meant to catch.
- **Grouping (category):** "Application Shell" is a reasonable catch-all for a dial docked in a host shell, standalone.
- **Consistency:** "Draft tools live behind the dial" is vague placeholder-style copy rather than real UI text — it describes the demo to the viewer instead of being in-product copy. Ad-hoc shadow issue (file-wide `CARD`).
- **Improvements:** 1) Fix the motion classification to `state`. 2) Replace "Draft tools live behind the dial" with real host content (e.g. an actual draft list or empty-state message) instead of meta-commentary. 3) Token-ize the shadow.
- **Gaps:** The host "page" behind the dial is just one line of gray text — too thin to read as a real application shell; needs some actual shell content (nav, list, or content area) around the dial.

### Not Found Page — category: "Error Pages" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest — `parts: []`, nothing animates, matches the file's stated intent.
- **Grouping (category):** Sensible, shared correctly with Maintenance Page.
- **Consistency:** "That route is not in this library." reads naturally; "Browse the catalogue" / "Go back" are concrete, non-generic CTAs. No hype words, no exclamation marks, no gradient text. No box-shadow at all in this file — correctly avoids the elevation-token issue seen in scenes-12/13.
- **Improvements:** No issues found.
- **Gaps:** None — this is a complete, finished error page.

### Maintenance Page — category: "Error Pages" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Consistent with Not Found Page.
- **Consistency:** "We are moving the database to a new host. Nothing is lost — the queue is paused, not dropped." reads like real, confident status copy. Timestamps (14:02/14:25 UTC) and "Affects: Dashboard, API" are concrete, not placeholder.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Invoice Document — category: "Billing" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Northwind Studio, 18 Kiln Lane, Leeds LS1 4AB" is a plausible UK address. However, the numbers do not reconcile: line items are £480.00 + £120.00 + £90.00 = **£690.00**, but the Subtotal shown is **£780.00** (a £90 discrepancy), and the 20% VAT of £156.00 is calculated against £780, not against the actual £690 line-item sum. This is a real math bug in the mock data, not just a style nit — anyone scrutinizing the invoice would notice it doesn't add up.
- **Improvements:** 1) Fix the subtotal to £690.00 (and VAT to £138.00, total £828.00), or add a fourth line item worth £90 so the displayed £780 subtotal is earned. 2) Otherwise this is a strong, print-appropriate layout.
- **Gaps:** The math inconsistency above is the only real gap; structurally the invoice is complete (billed-to block, line items, subtotal/tax/total, paid stamp).

### Changelog Entry — category: "Changelog" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Entries ("Order history groups by month and keeps its scroll position.", "The command palette ranks recently used commands first.", "Table headers no longer drift by a pixel on resize.", "Toasts stop animating while the tab is hidden.") are specific and plausible, not generic lorem. No hype words.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### API Keys Panel — category: "Developer" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Masked keys (`tl_live_••••4f2a`, `tl_test_••••91c7`), realistic last-used timestamps ("2h ago", "6d ago") and scope labels ("read-only", "read-write") read like a real developer settings page.
- **Improvements:** No issues found.
- **Gaps:** None significant — reveal/copy affordances are both present and labeled for accessibility (`aria-label`).

### Pricing Calculator — category: "Pricing" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest — this is a usage-driven recompute shown as a finished static snapshot, not an animation.
- **Grouping (category):** Sensible, consistent with Pricing Matrix (same file) under one "Pricing" category rather than splitting into "Pricing" and "Checkout".
- **Consistency:** Plan names (Starter/Team/Business) and prices (£29/£79/£219) are consistent with Pricing Matrix's table, a nice cross-block continuity. Copy is plain and factual, no hype words.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Pricing Matrix — category: "Pricing" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Consistent with Pricing Calculator.
- **Consistency:** Feature rows (Seats, Guest seats, Release notes, Audit log, SSO/SAML) are concrete and plausible SaaS features; the highlighted middle "Team" column is consistent with the recommended plan in Pricing Calculator.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Onboarding Stages — category: "Onboarding" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest — no parts, no motion.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** The heading ("Set up your workspace") promises a software-setup checklist, but the actual rows ("Offer signed", "Laptop ordered", "First day", "First week") are HR/employee-onboarding items, not workspace-configuration steps. The title and content describe two different onboarding flows — a real content mismatch, not just a style nit.
- **Improvements:** 1) Either retitle to something like "New hire onboarding" to match the HR-flavored checklist, or replace the checklist items with actual workspace-setup steps (connect data source, invite team, configure billing) to match the "Set up your workspace" title.
- **Gaps:** None beyond the title/content mismatch above.

### Service Status — category: "Status" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "90-day uptime 99.98%" header is consistent with the per-service figures (100.00%, 99.95%, 99.90%) once averaged loosely; legend (ok/degraded/outage) is clear and uses tokenized grays, not ad-hoc colors.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Booking Slots — category: "Booking" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Verified the calendar math — "November 2026" with "Wed 18" selected is in fact a Wednesday, and "Mon 16" is in fact a Monday, so the date strip is calendar-accurate, not just plausible-looking. Struck-through unavailable slots ("10:30", "13:00") read as a real, finished state.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Article with Contents — category: "Article" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`functional`), honest — the single reading-progress bar is the one motion on the page, exactly matching the file's stated intent ("the one thing worth knowing").
- **Grouping (category):** Sensible, standalone.
- **Consistency:** The prose ("The Nationwide went first, in the February...") reads like real, specific journalism, not generic filler. No hype words, no exclamation marks.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Author Profile — category: "Profile" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Mara Kell", bio, and byline numbers (148 pieces, 12 awards, since 2014) are plausible. The listed article "The town that bought its own high street · 12 Nov" correctly cross-references the Article with Contents block in the same file — good, deliberate continuity rather than an accident.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Data Grid Controls — category: "Data Table" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Row "0142 · Northwind Studio · £936.00 · paid" correctly cross-references the Invoice Document block's own invoice number and total in the same file — another deliberate, good continuity touch. Other rows (Kite Labs £480.00, Sable & Co £1,240.00, Vertice £310.00, Acme £76.00) are plausible and varied.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Help Center — category: "Help" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** FAQ content ("How do I invite my team?", "Can I export my data?", "How do I switch to dark mode?") is generic SaaS copy, which is fine on its own, but it sits in the same file as Notification Center, Location Finder, Environment Monitor and Report Page, which are all explicitly farm/agriculture-domain content (per the file's own header comment, harvested from an "acreage" template). Mixing a generic SaaS help page with four farm-domain blocks in one file reads as an inconsistent fictional product across sibling blocks.
- **Improvements:** Either give this block (and Team Directory) a farm-domain flavor to match its siblings, or note in the file header that the batch intentionally mixes domains per-block — right now it reads as an oversight rather than a choice.
- **Gaps:** None beyond the domain mismatch above.

### Notification Center — category: "Inbox" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Names (Isaac Hughes, Zoe Ito, Noah Sato, Gabriel Walsh, Wen Kowalski) and content ("Top field drilled with winter wheat", "Vet visit for the dairy herd", "Tractor 2 back from service", "Grain sold: 120 tonnes of barley", "Soil samples sent to the lab") are specific and plausible for a farm-management product — good realism within its own domain.
- **Improvements:** No issues found within this block; see Help Center's note on cross-block domain consistency.
- **Gaps:** None significant.

### Team Directory — category: "Team" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Names and roles (Maya Chen/Admin/invited, Zoe Larsen/Manager/active, Omar Jensen/Analyst/active, Sofia Morris/Support/active) are plausible generic-SaaS content — but, like Help Center, this breaks domain with the farm-themed siblings in the same file (Notification Center, Location Finder, Environment Monitor, Report Page).
- **Improvements:** Same as Help Center — align the domain with the rest of the file, or treat domain-mixing as an explicit, stated choice.
- **Gaps:** None beyond the domain mismatch.

### Location Finder — category: "Maps" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** "Maps" is a reasonable, distinct function (geo visualization) even as a single-use category — no merge needed.
- **Consistency:** Field names ("Top field", "Long meadow", "River field", "Hill paddock") and figures (295/1,471/1,354/409) are internally consistent between the schematic map labels and the "By area" bar list, and match the farm domain of Environment Monitor and Report Page in the same file.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Environment Monitor — category: "Stats" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest — sparklines and readings are shown as fixed, not animated.
- **Grouping (category):** "Stats" is the better home for simple metric tiles; see Stats Row (scenes-13.js, filed under "Chart Card") for a near-duplicate that should probably move here instead.
- **Consistency:** Readings ("88.6" soil, "52.0" soil, "18 mm" rain, "14.2°" air temp) with matched status dots (Healthy/Watch) and sparklines read as real telemetry, consistent with the farm domain of Location Finder and Report Page in the same file.
- **Improvements:** No issues found in this block.
- **Gaps:** None significant.

### Report Page — category: "Reports" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible as a distinct, full-page "Reports" category separate from the smaller "Chart Card"/"Stats" component categories — a report page bundling KPIs, a trend chart and a breakdown is a different scope than a single stat tile, so this is not a duplicate despite surface overlap.
- **Consistency:** "Harvest report" with crop breakdown ("Winter wheat · 62 ha · £38,200", "Spring barley · 41 ha · £19,400", "Oilseed rape · 18 ha · £4,100") is consistent with the farm domain established by Location Finder, Environment Monitor and Notification Center. KPI deltas (+8.9%, +8.8%, +4.7%, +1.9%) are plausible and varied rather than repeated placeholder numbers.
- **Improvements:** No issues found.
- **Gaps:** None significant — this is one of the most complete blocks in the batch.

---

## Blocks batch D (scenes-17.js – scenes-21.js)

### Top Content — category: "Media" (animations/scenes-17.js)
- **Start/End (motion field):** Present. `motion: "static"`, `parts: []`. Honest — nothing in the config animates.
- **Grouping (category):** "Media" is sensible for a ranked episode/download table; title-cased consistently with siblings.
- **Consistency:** Episode titles ("Why we eat together", "The last bakery in town", "Cooking with grandma") and download counts (77,262 / 65,625 / 62,812 / 61,662 / 60,900) read as real data, descending and plausible. No hype words, no exclamation marks, no gradient/glow, no ad-hoc box-shadow (uses the shared `CARD` border token).
- **Improvements:** 1) The right-hand "Top 5 this week" list only shows 3 rows despite the label — either rename to "Top 3" or add the missing two rows so the heading matches the content. 2) The all-time table and the weekly list have no visual separation of rank beyond numerals; a thin left accent on #1 would reinforce "ranked by the only number that matters" from the note.
- **Gaps:** No empty/loading state implied (acceptable for a static showcase), but there's no indication of a time range for "all-time" (e.g., "since launch 2019") which would make the all-time claim concrete.

### Cohort Retention — category: "Data Table" (animations/scenes-17.js)
- **Start/End (motion field):** Present and honest (`static`, `parts: []`).
- **Grouping (category):** "Data Table" is generic but accurate for a retention heatmap; distinct enough from "Customers" (scenes-20, a status/health table) and "Contacts" (scenes-18, a people directory) to not be a true duplicate.
- **Consistency:** Cohort sizes (412, 448, 391, 502, 467) and retention percentages decay plausibly month over month per cohort. The ragged "—" cells for cohorts too young to have a data point is a nice realistic touch. No hype words, no gradients, borders only.
- **Improvements:** 1) The "7d / 30d / 90d" toggle only has "30d" styled as selected — fine for a static shot, but the note/tags don't mention this control at all, worth a line in `note` since it's a real interactive affordance being depicted. 2) Add a one-line legend for what the greyscale intensity means (e.g., "darker = higher retention") since the heat scale is the whole point of the block and isn't labeled anywhere in the UI itself.
- **Gaps:** No row for the current/incomplete cohort that would still be accruing M0 only — the table stops at "Jun" with 3 data points; a partial just-started cohort row would make the "triangle" shape read clearly.

### Product Detail — category: "Product" (animations/scenes-17.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Product" is correct and standard for a PDP.
- **Consistency:** "Ridge copper kettle" at $148, cross-sells (Bowls $38, Carafe $54, Board $132) are plausible and distinct prices. "In stock — ships tomorrow" is concrete, not vague. No hype words, no trailing period issues (the status line correctly has none).
- **Improvements:** 1) The three thumbnail swatches say "Front / Handle / In use" as plain text, same as the main image placeholder box which also just shows the product name as text — consider differentiating the primary image treatment (e.g., a subtle inset) so the gallery doesn't read as three identical grey boxes. 2) The disclosure rows ("What's in the box", "Care and cleaning", "Returns") all show a bare "+" with no indication which, if any, is open — fine as static, but one could be shown expanded with a line of real content to prove the pattern works, rather than three identical closed rows.
- **Gaps:** No review count/rating signal anywhere on a PDP, which is a fairly standard trust element; also no quantity selector next to "Add to cart".

### Programme Overview — category: "Programme" (animations/scenes-17.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Programme" is reasonable for a course/school offering page; no obvious sibling overlap in this batch.
- **Consistency:** "Sixth Form", ages 16–18, class size 12, 90 per year, 24 subjects, subject list (Mathematics, Physics, Chemistry, History, Art & Design, Spanish) — all plausible and specific. No hype words, no stray punctuation issues.
- **Improvements:** 1) The three stat columns (Class size / Per year / Subjects) don't visually hint at how they relate — "class size 12" and "per year 90" imply ~7.5 classes, which isn't quite self-evident; a caption under the stat row clarifying the relationship would help the block read as considered rather than three disconnected numbers. 2) Subject offer grid has 6 chips in a 3-column layout leaving an even grid, but with 24 subjects claimed, showing only 6 undercuts the "24 subjects" stat — add a "+18 more" chip or similar to reconcile the two numbers.
- **Gaps:** No call to action (apply/enquire) anywhere on the page, unusual for a programme marketing page whose whole job is conversion.

### Case Study — category: "Case Study" (animations/scenes-17.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Case Study" is correct, standard naming for agency/portfolio work.
- **Consistency:** Copy is specific and non-hype ("Two thirds of revenue now came from a subscription platform their surveyors had built for themselves"); results (2.4×, −38%, 61%) and the closing line naming the real baseline (44%) are a strong, concrete, non-generic design. No issues found.
- **Improvements:** 1) The client/project name "Fieldstone brand system" never appears again after the hero label — the problem/results text never names the client, which is good for genericness but means the block doesn't actually demonstrate it's about "Fieldstone" specifically; consider threading the name once into body copy. 2) No visible client logo/wordmark anywhere, unusual for a case study hero even as a placeholder block.
- **Gaps:** No date or project duration ("over 6 months in 2026") beyond "first six months" implied inside a results stat — a dateline would anchor it as a real case rather than evergreen marketing copy.

### Record Detail — category: "Detail Page" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Detail Page" is sensible and generically named to match other admin-style categories like "Form" in the same file.
- **Consistency:** "Winter wheat", "harvested" status chip, key facts (136 hectares, 801 tonnes, $401/tonne, drilled 23 Sep) are concrete and consistent with each other (136 ha at typical wheat yield roughly supports ~800 t). Related fields ("top field", "long meadow", "river field") read as real farm field names. No issues found.
- **Improvements:** 1) The tab strip shows "Trend / History / Notes" but only "Trend" has content below it; since this is meant to show a tabbed panel pattern, it's a bit thin to only ever show one tab's content — acceptable for a static shot but the "History" and "Notes" labels do no work. 2) "harvested" chip uses the generic `CHIP` styling identical to tag chips used elsewhere (e.g., menu dietary tags) — a status chip arguably deserves a distinct visual treatment (e.g., a colored dot) to read as state rather than as a label/tag.
- **Gaps:** None significant — the block is a complete, shippable detail-page composition.

### Record Form — category: "Form" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Form" is fine and generic, consistent with sibling "Detail Page" naming style.
- **Consistency:** Field values are a mix of real-looking copy and a design smell: the "Crop" field for a page titled "New crop" is pre-filled with "Winter wheat ▾" (the exact same crop as the "Record Detail" block elsewhere in this same file), and "Field" is pre-filled with "Top field ▾". A brand-new, empty record form defaulting to fully-chosen values undercuts the "New crop" framing — it reads like an edit form mislabeled as new. "Hectares" and "Expected tonnes" show a greyed "0" which could be misread as an actually-entered zero rather than an empty/placeholder state.
- **Improvements:** 1) Either relabel the page "Edit crop" (since it already has selections) or make the two dropdowns show an unselected placeholder like "Select crop ▾" to match "New". 2) Replace the grey "0" in numeric fields with lighter placeholder text such as "e.g. 40" so it can't be mistaken for an entered value. 3) Add inline validation affordance (e.g., a required-field marker) since this is meant to represent a real admin form, not just a static layout.
- **Gaps:** No error or helper-text state shown anywhere in the form, and no visible required/optional distinction between the three fields.

### Contract Document — category: "Legal" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Legal" is clear and appropriately narrow.
- **Consistency:** Terms are specific and plausible (120 tonnes milling barley, £182/tonne, 14-day payment, November delivery, 16% moisture cap), party names ("Ivory Logistics", "Hillside Farm") and a contract ID ("S-1047") all read as real. No hype words, no stray punctuation. No issues found.
- **Improvements:** 1) Only two of presumably more numbered clauses are legible before the box's fixed height would cut off further content — worth confirming the box height (400px) comfortably fits all 4 clauses plus the signature block without implied clipping, since the clauses have no visible scroll affordance. 2) "Print" and "Download" are both at the very top with no visual hierarchy between them, yet realistically "Download" (PDF) would be the primary action and "Print" secondary — the current styling already does this (solid vs outline) so this is a minor note of praise rather than a problem.
- **Gaps:** No signature date fields next to the signature lines, and no contract status (e.g., "awaiting signature" / "signed") shown, which a real contract page would typically surface.

### Event Calendar — category: "Calendar" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Calendar" is correct for a month grid. Worth noting for taxonomy hygiene: this batch also has "Schedule" (Week Schedule, scenes-21) and "Events" (Event Page, scenes-21) — three different categories all in the general "things that happen on dates" space. Each is a genuinely different composition (month grid vs. day-by-day agenda vs. a conference landing page), so this is not a true duplicate, but it's worth confirming the taxonomy doc explains the distinction so future contributors don't add a fourth near-synonym category.
- **Consistency:** "September 2026" with specific, varied events ("15:00 Market", "Soil lab", "Vet 09:30", "Drill top", "Rain read") and a closing summary line ("3 events this week · next: Vet 09:30, Mon 7") that actually agrees with the grid content above it. No hype words, no stray punctuation, dashed/solid border variation for past vs. weekend days is a nice realistic touch.
- **Improvements:** 1) The calendar only renders 20 of ~30 days (the grid stops at day 20) — for a "month" view this reads as truncated/cut off rather than intentional; either show a full month or make clear via the box height that this is a partial/scrollable view. 2) No day-of-week highlight for "today" distinct from the event-bearing days — day 7 is bolded as "today" but also happens to have an event, so the two states (today vs. has-event) are visually conflated.
- **Gaps:** No way to tell which year's September this is relative to "today" (is Sept 2026 upcoming or past relative to the viewer), and no indication of multi-event days (every day shown has at most one event chip).

### Contact Directory — category: "Contacts" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Contacts" is fine and reads distinctly from "Customers" (scenes-20) — contacts are individual people across companies with sales-pipeline status (customer/lead/churned), while Customers Table is account-level SaaS health. Justified as separate categories.
- **Consistency:** Names (Priya Raman, Tomas Okafor, Mira Voss, Jonas Weber), titles (Head of Ops, Procurement, Studio Manager, Founder) and companies (Northwind Logistics, Kite Labs, Sable & Co, Vertice) are plausible and, notably, these same company names reappear in the Customers Table block (scenes-20) — a good cross-block consistency touch showing a shared mock universe. No placeholder/lorem data, no hype words.
- **Improvements:** 1) "4 of 12 people shown" combined with an empty "Filter contacts…" input is a slightly confusing pairing — if no filter is active, the count should read "4 of 12" only if there's a default filter (e.g., "favorites"); otherwise it should say "4 of 4" or show all 12. Worth clarifying which is intended. 2) Status chips (customer / lead / churned) share the exact same neutral chip styling as the dietary tags and badges used in unrelated blocks — a status-specific color/tone (even within the muted palette, e.g., a subtly different border weight) would help "churned" read as a warning rather than equal-weight metadata.
- **Gaps:** No sort/pagination control despite "4 of 12" implying more rows exist off-screen.

### Property Listing — category: "Listings" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Listings" is reasonable and generic enough to cover real estate without overlapping other categories in this audit batch.
- **Consistency:** "Mill House", Mill Lane, Hebden Bridge; 4 bed / 2 bath / 1,840 sq ft; £625,000 guide price; agent "Pennine & Co" — all specific, plausible UK property copy. No hype words, no issues.
- **Improvements:** 1) "6 slots" for viewings with no indication of which dates/times those are is a slightly thin stat — even one example slot would make "Book a viewing" feel actionable rather than abstract. 2) Tenure/EPC/council-tax chips are lowercase ("freehold", "epc c", "council tax e") while every other chip elsewhere in the catalog (dietary tags, status chips) is also lowercase via the shared uppercase-via-CSS `CHIP` token — consistent, no actual issue, noted only because at a glance "epc c" reads oddly without the lowercase-to-uppercase transform context; verify the chip's `text-transform:uppercase` is actually applied at render (the token includes it, so this should be fine).
- **Gaps:** No photo count / gallery affordance beyond a single static image box, unusual for a listing where multiple photos are typically the primary content.

### Job Posting — category: "Jobs" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Jobs" is clear and standard.
- **Consistency:** Role ("Senior Frontend Engineer"), team size ("fourth engineer... team of 4"), salary band (£78–96k), applicant count (9) are specific and consistent with each other (team=4 engineers matches the "fourth engineer" framing). No hype words — note praises itself on this ("respects the reader"). **Found a real bug**: in the stats list, the label is `<span style='...'> Applicants</span>` — a leading space before "Applicants" (line 105 of scenes-19.js) that will render as a stray leading gap, inconsistent with "Team" and "Posted" which have no such space.
- **Improvements:** 1) Fix the leading-space typo on the "Applicants" label. 2) The bulleted "What you would actually do" list and the "Process" section are both plain paragraphs/lists with identical weight — the salary card on the right already does the hierarchy work, but within the left column there's no visual distinction between the role pitch and the responsibilities list (same font size throughout), worth a touch more differentiation (e.g., slightly smaller body text for the process paragraph since it's secondary to the responsibilities).
- **Gaps:** No location detail beyond "London / remote" shorthand, and no close/application-deadline date despite "Posted 3 days ago" being tracked.

### Tracklist Release — category: "Music" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Music" is clear and appropriately scoped.
- **Consistency:** Album "Low Pressure System", label "Chapel Recordings", 2026, track titles ("Sluice", "Ferry, Last Light", "Standing Water", "The Long Field", "Chapel Breathing") and real-looking durations (4:12–6:04) are evocative and specific, not generic. Pricing (LP £24, CD £11, digital £8) is realistic and correctly ordered by format cost. No issues found.
- **Improvements:** 1) The sleeve art placeholder just repeats the album title as text, identical pattern to Product Detail's main image box — fine individually, but worth varying the placeholder treatment catalog-wide so blocks don't all look like the same grey box with text. 2) No play/preview affordance on the tracklist (no play icon per row) despite this being a strong, expected convention for a release page with full track data already present.
- **Gaps:** No format availability/stock state (e.g., "LP — only 40 left" or "sold out") which real pre-order pages commonly show to create urgency without resorting to hype language.

### Menu Page — category: "Menu" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Menu" is correct and clear.
- **Consistency:** Dish names and prices (Focaccia £5, Castelvetrano olives £4, Anchovies on brown bread £6, Braised lamb shoulder £19, Field mushrooms on toast £14) are plausible, varied, and the italic notes under dishes ("Baked at eleven and again at six", "From Cornwall, buttered...") are genuinely specific, not filler. Dietary tags (vg, gf) are appropriately applied only where relevant. No issues found.
- **Improvements:** 1) Only the starters section has per-dish italic notes on 2 of 3 items; the mains section has a note on only 1 of 2 — inconsistent coverage could read as unfinished rather than intentional variation; either give every dish a note or make the absence clearly intentional (e.g., only "chef's choice" dishes get notes). 2) "Menu & wine list" is the heading, but no wine content appears anywhere in the block — the heading overpromises relative to the content shown.
- **Gaps:** No section for wine despite the heading naming it, and no indication of courses beyond "Snacks & starters" / "Mains" (no desserts, which most restaurant menus include).

### Donation Appeal — category: "Fundraising" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Fundraising" is clear, though "Donation Appeal" as a block name inside a "Fundraising" category reads slightly redundant with potential future donation-related blocks; acceptable as-is with only one block in the category today.
- **Consistency:** Shelter history (opened 2019, 12 camp beds → 18 proper beds, caseworker attached), gift pricing framed in beds/nights (£40/night, £280/week) rather than vague amounts, and progress (£13,600 of £20,000, 214 gifts) are all specific and mutually consistent (£13,600 / £40 ≈ 340 bed-nights, which is plausible against 214 gifts if some gifts are recurring/larger). No hype words, no issues found.
- **Improvements:** 1) The progress bar shows 68% width but the numbers (£13,600 / £20,000) are actually 68% exactly — good, this checks out; no fix needed, flagged only to confirm the math was done correctly (it was). 2) "Other amount" as a selectable pill has no visible input affordance (no "£" prefix or text field), reading as a dead button rather than a functional custom-amount option.
- **Gaps:** No deadline for "this winter's target" (e.g., "by 1 December"), which is normally the single most persuasive fact on a time-bound appeal.

### Forum Thread — category: "Forum" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Forum" is correct and clear.
- **Consistency:** Technical question ("why does text-wrap: balance do nothing here?") and the two replies are genuinely technically correct and specific (line-count ceiling, computed max-width in ch units overriding it) — a real, well-informed exchange rather than generic placeholder dialogue. Names reused consistently from other blocks (Priya Raman, Tomas Okafor, Mira Voss also appear in Contact Directory/Customers). No hype words, no issues found.
- **Improvements:** 1) The vote count (148) sits alone with no up/down affordance or indication of the asker's own vote state — as a static shot this is fine, but the note claims "votes attached to the post" which is true structurally but the control itself (arrows) isn't shown, only the number. 2) "6 replies" is stated in the metadata line but only 2 replies are rendered — for a static composition this is reasonable (a preview), but consider a "View 4 more replies" affordance so the discrepancy reads as intentional truncation rather than a miscount.
- **Gaps:** No reply composer text input shown, just a "Reply" button with a rules line — acceptable but there's no character count/code-fence hint beyond the one line of prose despite code being central to the topic.

### Lesson Plan — category: "Education" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Education" is clear and appropriately broad for a single lesson page (vs. the narrower "Programme" category in scenes-17 for a whole school offering — the two are correctly differentiated by scope).
- **Consistency:** Course breadcrumb ("Typography for Interfaces · Module 01 · Lesson 3"), duration (17 minutes), timestamped sections (00:00 Rhythm, 05:40 Colour, 11:15 Texture) and the "Try this now" exercise are all specific and mutually consistent (durations between sections are plausible for a 17-minute lesson). No hype words; note explicitly calls out the player as "an admitted placeholder," which is an honest, deliberate design choice rather than an oversight. No issues found.
- **Improvements:** 1) Only "Rhythm" is styled as the active/current section (bold, ink color) while "Colour" and "Texture" are muted — this is good, but there's no completed/checked state for sections already watched, which a real lesson page usually tracks. 2) The "Free sample" tag sits inline with duration/date text with no visual distinction (e.g., a chip), making it easy to miss as a meaningful access-level signal.
- **Gaps:** No progress indicator (e.g., "2 of 9 lessons in this module") despite the breadcrumb establishing a module/lesson structure that implies more lessons exist.

### Order Complete — category: "Confirmation" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Confirmation" is clear and standard.
- **Consistency:** Waitlist position (1,401), weekly intake rate (~80/week → "roughly a fortnight"), and referral mechanics (5 places per referral, 10 referrals to jump this week) are internally consistent arithmetic, which the note explicitly praises as "stated as arithmetic, not a nag" — good. However, the heading **"You are on the list."** carries a trailing period on a short, headline-style UI string, which runs against the project's binding rule "no trailing periods on short strings." Everything else (button labels, chip text) correctly avoids this.
- **Improvements:** 1) Remove the trailing period from "You are on the list" to comply with the house copy rule. 2) The referral link "traceloop.dev/r/PRIYA-401" hardcodes a specific person's name into a generic confirmation page — fine as a mock example, but worth confirming elsewhere in the catalog that "PRIYA" isn't meant to represent *the current viewer* (which would be a privacy-flavored inconsistency); if it's just flavor text, consider a less name-specific code to avoid implying personalization that isn't real.
- **Gaps:** No visible "what happens next" timeline beyond the single paragraph (e.g., no explicit date), and no social-share affordance for the referral link beyond "Copy" (no direct share-to-X/email icons), which most referral-driven confirmation pages include.

### Customers Table — category: "Customers" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Customers" is clear; correctly distinguished from "Contacts" (scenes-18) — see note under Contact Directory above.
- **Consistency:** Account names reused consistently from Contact Directory (Northwind Logistics, Kite Labs, Sable & Co, Vertice), plans (Business/Team/Starter) correlate sensibly with MRR (£249/£79/£219/£29 — note Sable & Co on "Business" at £219 is slightly below Northwind's £249 on the same plan, which is realistic seat-based variance rather than an error), and health scores (92/74/58/31) descend with the stated "sorted by health" order. No hype words, no issues found.
- **Improvements:** 1) The footnote "Health blends logins, invoice age and support tone — the formula is documented" is a nice touch of realism, but there's no visible status column (e.g., "healthy / at risk / churn risk") to match the health bar — the note for this block promises "a status that agrees with the bar" but no actual status text/badge is rendered per row, only the numeric bar. This is the one place the config doesn't deliver what its own note claims. 2) Add a status chip per row (e.g., "at risk" for Vertice at 31) to fulfill the note's stated intent.
- **Gaps:** Per the note's own promise, the "status that agrees with the bar" is missing — this is the most concrete gap in this batch: the feature described in the note isn't actually in the HTML.

### Event Page — category: "Events" (animations/scenes-21.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Events" is clear; see the Calendar/Schedule/Events note above for the three-way split across this batch — justified as distinct compositions.
- **Consistency:** "Summit Twenty-Seven", 14–16 May 2027, Piece Hall Halifax, stats (3 days / 42 speakers / 1,200 capped / 11 years) and speaker cards (Ama Kwesi — "Design systems at scale"; Rosa Lindt — "The maintenance year") are specific and plausible. Pricing (£340 Standard, £580 Workshop) is realistic and tiered sensibly. No hype words despite being a conference ("summit") — note explicitly calls out avoiding "tiers of nonsense." No issues found.
- **Improvements:** 1) Only 2 of 42 claimed speakers are shown with no "+40 more" affordance, which is fine for a preview but could use a one-line indicator (e.g., "+ 40 more speakers") so the 42 stat isn't contradicted by a 2-person list the way the Programme Overview's subject count was. 2) Both ticket tiers say "Buy" with no distinction in button copy — "Buy Standard" / "Buy Workshop" or similar would be marginally clearer when tiers are side by side.
- **Gaps:** No venue capacity sell-through indicator (e.g., "620 of 1,200 sold") despite "1,200 capped" being presented as a selling point — pairing it with actual sales progress (similar to the Donation Appeal's progress bar) would make the scarcity real rather than asserted.

### Week Schedule — category: "Schedule" (animations/scenes-21.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Schedule" is clear; see the Calendar/Schedule/Events note above.
- **Consistency:** Day sections (Sunday, Tuesday) with named events ("Sunday Morning", "Sunday Evening", "Community Pantry", "Bereavement Café"), specific times (10.30am, 6.00pm, 9.00am, 2.00pm) and honest, understated descriptions ("Ends on time because the buses do", "Tea, no agenda") read as genuinely written copy for a real community organization, not template filler. No hype words, no issues found.
- **Improvements:** 1) Only Sunday and Tuesday are shown out of a "whole week" heading claim — reasonable as a preview, but a faint row for the skipped days (Mon/Wed–Sat) even as "—" or collapsed headers would better support the "whole week" framing the heading makes. 2) Duration chips (75 min, 45 min, 2 hrs, 90 min) use two different units/formats inconsistently (minutes vs. "hrs") — standardizing to one unit style (e.g., always "h min" or always minutes) would tighten the polish.
- **Gaps:** No day-of-week indicator for "today" (unlike Event Calendar which does highlight today), so there's no way to tell where "now" sits in this week view.

### Styleguide Page — category: "Styleguide" (animations/scenes-21.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Styleguide" is clear and correctly scoped as its own category rather than folded into "Components" generically.
- **Consistency:** Button variants (Primary/Secondary/Ghost), badges (new/beta/deprecated), a realistic alert ("Deploy queued. The next window is Sunday 02:00 UTC.") and chips (filter ×, status: live ×) are all plausible, real-sounding reference content rather than "Lorem" placeholders. No hype words, no issues found.
- **Improvements:** 1) The left-rail "On this page" nav lists "Buttons / Badges / Alerts / Chips" matching the four sections shown — good — but "Buttons" is marked active/current while the viewport shows all four sections simultaneously (not just Buttons), which is a slight logical inconsistency for a page meant to represent scroll-spy navigation; either show just the Buttons section with the nav active state matching, or remove the active-state styling if this is meant to represent the full page at rest. 2) Add one more variant per row (e.g., a disabled button state) to make each "row of its own variants" claim in the note feel more complete — currently each section shows only the default/success-path variants with no edge-case states (disabled, error, loading).
- **Gaps:** No code-snippet affordance (e.g., a small "view code" link per component), which is a near-universal convention on styleguide/documentation pages and would reinforce this as a docs tool rather than a visual sample sheet.

---

## Blocks batch E (scenes-22.js – scenes-26.js)

### Logo Strip — category: "Social Proof" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"` with `parts: []`. Honest — nothing animates.
- **Grouping (category):** "Social Proof" is a sensible, non-duplicate category. It is distinct from the existing "Social" category (scenes-12.js "Follow Button", which is a social-action micro-interaction, not trust logos) and from "Testimonial"/"Reviews" (scenes.js/scenes-2.js). No merge needed.
- **Consistency:** Company names ("Northwind", "Kestrel", "Meridian", "Ledgerline", "Ironworks", "Haven", "Cartway") are plausible invented brands, not placeholder junk. "Trusted by teams at" / "+ 40 more" — no hype words, no exclamation marks, no trailing periods on short strings.
- **Improvements:** 1) The marks are generic icon+wordmark chips rather than distinct logo silhouettes — leaning harder into varied letterforms/shapes per brand would sell "real companies" more than uniform icon treatment. 2) The "+ 40 more" tile has the same visual weight as the real entries; de-emphasizing it (smaller text, dashed border already helps, could also drop the icon slot) would read more like a tally than a ninth logo.
- **Gaps:** No issues found.

### Process Stepper — category: "Landing" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"`, matches the frozen step-progress illustration. Honest.
- **Grouping (category):** Flag — the catalog already has a dedicated "Stepper" category (scenes-4.js: "Vertical Stepper" and two others, same `style: "static"` pattern of filled vs. unfilled steps). This block is the same concept with marketing copy attached; filing it under the catch-all "Landing" instead of "Stepper" is an inconsistency worth reconciling — either recategorize to "Stepper" or document why a landing-page process stepper is deliberately kept separate from the generic Stepper category.
- **Consistency:** Copy ("Enquiry & visit", "Buildability review", "Tender submitted", "Mobilisation", "Handover") and the three supporting paragraphs read like real construction-tendering language. No hype words, no exclamation marks.
- **Improvements:** 1) Recategorize per Grouping above. 2) The three supporting paragraphs sit in a flat 3-column row below the 5-step bar with no visual tie to which step(s) they explain — align each paragraph under its corresponding step(s) so the relationship reads at a glance instead of requiring the reader to infer it.
- **Gaps:** Steps 4 and 5 ("Mobilisation", "Handover") get no supporting copy at all, while steps 1–3 each get a paragraph — the block stops explaining itself halfway through its own stepper.

### Company Stats — category: "Landing" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest — four static figures, nothing animates.
- **Grouping (category):** Flag — duplicate of the existing "Stats" category (scenes.js, scenes-16.js). Recommend "Stats" instead of "Landing" so this block is discoverable alongside its siblings.
- **Consistency:** "38 Years trading", "£42m Turnover 2026", "210 People", "92% Repeat clients" — specific, plausible figures, no placeholder junk ("123,456" etc.), no hype words.
- **Improvements:** 1) Recategorize per Grouping above. 2) Four bare numbers with no trend/comparison (e.g. a small delta vs. last year) read thinner than a finished credibility band — even one qualifier ("up from 180 last year") would add realism. 3) Vertical dividers only run between the middle three cells (first and last cells have no outer rule), making the band read slightly asymmetric — worth evening out.
- **Gaps:** No issues found beyond the above.

### Split Hero — category: "Landing" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** Flag — duplicate of the existing "Hero" category (scenes.js, scenes-2.js). Recommend "Hero" instead of "Landing".
- **Consistency:** "The odd jobs you've been putting off", trust pills ("Fully insured", "Fixed-price quotes", "5-year guarantee"), CTA "Get a quote" — plausible trade-business voice, no hype words, no exclamation marks.
- **Improvements:** 1) Recategorize per Grouping above. 2) The postcode field shows only placeholder text with a trailing ellipsis ("Your postcode…"), which reads like a loading indicator rather than an empty input — style it as a clearly labeled field instead. 3) The block is named "Split Hero" but the markup is a single stacked column with no second half (image/illustration panel) — either add the split layout the name promises or rename the block.
- **Gaps:** The "split" the name promises is not present in the composition — a mismatch between name and what is actually shown.

### FAQ Section — category: "Landing" (animations/scenes-23.js)
- **Start/End (motion field):** Declares `motion: "static"`. The two collapsed rows showing bare "+" with no visible answer is a valid frozen resting state for a static accordion illustration, not a broken animation.
- **Grouping (category):** Flag — the catalog already has an "FAQ" category (scenes.js: "FAQ Reveal"). This block should be "FAQ", not "Landing" — as filed it is effectively an undiscoverable duplicate of an existing category.
- **Consistency:** "Five or ten minutes early is plenty…", "you will see suits, walking gear and pyjama bottoms on the same row, and nobody is counting" — specific, warm, plausible voice; no hype words, no exclamation marks, no placeholder junk.
- **Improvements:** 1) Recategorize per Grouping above. 2) The open/closed rows use bare "−"/"+" glyphs with no chevron or other affordance cue — fine as static art, but a chevron would read more immediately as "expandable" to a reader scanning the catalog.
- **Gaps:** No issues found beyond the above.

### Split Breakdown — category: "Landing" (animations/scenes-23.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest — bars are drawn at fixed widths, nothing animates.
- **Grouping (category):** No existing sibling category fits well ("Landing" is a broad catch-all here). This is a financial-transparency/annual-report component; a more specific category ("Finance" or reuse of "Stats", since the content is literally percentage figures) would serve it better than lumping it in with hero/stepper content under "Landing".
- **Consistency:** Copy and line items ("Staff & ministry" 41%, "Pantry & Wednesday Table" 24%, "Building & heating" 18%, "Given away" 12%") read as a specific, plausible charity/church annual report — no hype, no placeholder junk. However, the four percentages sum to 95%, not 100%, while the headline reads "Where every pound went last year" — the arithmetic doesn't actually account for every pound.
- **Improvements:** 1) Fix the percentages to sum to 100%, or add a fifth "Other"/"Reserves" line for the missing 5% so the headline's claim is literally true. 2) Recategorize per Grouping above.
- **Gaps:** The stated headline promise ("every pound") is undercut by the missing 5%.

### Services Band — category: "Services" (animations/scenes-23.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Services" is a new, sensible category with no existing overlap (distinct from "Feature Grid" and "Product"). No action needed; noting it is currently a singleton category.
- **Consistency:** "Strategy & transformation", "Service design", "Delivery leadership", "Research" with duration ranges ("6–12 weeks" through "3–9 months") and specific copy ("We start by testing whether the thing you have decided to do is the right thing") — plausible consulting content, no hype, no exclamation marks.
- **Improvements:** No issues found; the self-deprecating intro line ("Nobody has ever needed all four at once, whatever the proposal said") is a good realism touch.
- **Gaps:** No issues found.

### Delivery Choice — category: "Checkout" (animations/scenes-24.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Checkout" matches extensive existing usage (scenes-4.js, scenes-9.js, scenes-12.js, scenes-13.js) — consistent.
- **Consistency:** "Priya Raman", "14 Mill Lane, Hebden Bridge, HX7 6EZ", "07700 900118" (the Ofcom-reserved fictional UK mobile prefix — the correct choice for mock phone numbers), prices "£3.90"/"£8.50"/"£46.00" — all specific and plausible. No hype, no exclamation.
- **Improvements:** No issues found — the disabled "Collection" row gives an honest, specific reason ("Not available for this postcode") rather than just greying out.
- **Gaps:** No issues found.

### Data Export Request — category: "Privacy" (animations/scenes-24.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Privacy" is a new singleton category, sensible and distinct from "Legal" (scenes-18.js) and "Security"/"Authentication" — no merge needed.
- **Consistency:** "We will send everything we hold about your account to your verified email. Requests are processed within 30 days, usually much sooner." — specific, no hype, no exclamation. However the captcha challenge code is rendered as `<span style='...text-decoration:line-through'>7H4K9</span>` — the code itself is struck through, which visually reads as cancelled/invalid rather than an active challenge to retype.
- **Improvements:** 1) Remove the `text-decoration:line-through` on the "7H4K9" code span — a captcha code should never look crossed out. 2) The dev-facing `note` field has a typo ("...and thecaptcha where the law requires it" — missing space) — minor, but worth a cleanup pass.
- **Gaps:** The line-through styling bug above is the main gap; otherwise the format states (JSON available, PDF/Excel "coming soon") are handled honestly.

### Digital Wallet — category: "Wallet" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Wallet" is a new singleton category, sensible and distinct from "Billing" (scenes-14.js).
- **Consistency:** "Balance £42.50", add-money default "£25.00", quick amounts "+£10"/"+£25"/"+£100", "Between £5 and £500 per deposit." — specific and plausible, no hype, no placeholder junk.
- **Improvements:** 1) The "+£100" quick-amount chip is rendered muted/disabled-looking (`color:#45423a`) with no visible reason given, unlike the Delivery Choice block's labeled disabled row — either give it a reason or remove the disabled treatment, since an unexplained disabled control reads as a bug. 2) "Try the crypto wallet →" sits top-right, disconnected from the balance/deposit flow it's switching away from — a segmented control or tab next to "Digital wallet" would read as an intentional mode switch rather than an afterthought link.
- **Gaps:** Only the "has balance" state is shown — no zero-balance or pending-deposit state is considered.

### Passkeys Manager — category: "Security" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Security" is distinct from "Authentication" (used elsewhere for login/lock screens) and has no existing duplicate — sensible split between "signing in" and "managing credentials."
- **Consistency:** "Google Password Manager" (Added 12 Aug 2026), "1Password" (Added 3 Mar 2026), "Unknown provider" with a truncated hex id ("d345…53aa", Added 27 Jan 2026) — specific, realistic, and the "unresolvable provider" edge case is a nice, honest touch rather than guessing. No hype, no exclamation.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Lock Screen — category: "Authentication" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Authentication" matches extensive existing usage (scenes-4.js, scenes-9.js, scenes-10.js, scenes.js) — consistent.
- **Consistency:** "Ada Okafor", "ada@studio.co · locked 14 min ago", "Three attempts before the session ends." — specific, plausible, no hype, no exclamation, no trailing period on the short "Unlock" button label.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Chain of Thought — category: "AI Assistant" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. One step is shown with a frozen "running" spinner glyph and the label "running" — since `parts: []` and nothing actually animates, this is a static illustration of an in-progress state, which is a valid static design per the binding rule, not a mislabeled animation.
- **Grouping (category):** "AI Assistant" is a new singleton category, sensible and distinct from "Chat" (scenes-11.js).
- **Consistency:** "Read the build log for dpl_8Kx2", "Searched the web for next.js image cache key", "Searched the code for cacheKey", and the final answer ("The cache key was missing the locale segment, so every locale wrote over the same entry...") — realistic, specific engineering content, no hype words, no exclamation marks.
- **Improvements:** 1) The frozen "running" row relies entirely on the "running" mono label for its meaning since the spinner icon itself doesn't move in a static mock — fine as-is, but if this block is ever wired up for real, the running-step treatment (icon + label) should be revisited so it doesn't look identical to a finished step at a glance.
- **Gaps:** No issues found.

### Questionnaire — category: "Form" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Form" matches existing usage (scenes-11.js, scenes-18.js) — consistent.
- **Consistency:** "What should the weekly digest lead with?" with options "Progress against last week", "Decisions made", "Risks and blockers" — specific, plausible workplace-survey content, no hype, no exclamation.
- **Improvements:** 1) The progress bar shows 40% fill at "Question 2 of 5" — ambiguous whether progress tracks completed questions (would be 20% before starting Q2) or current position (40% if Q2 counts as in-progress). Pick one convention explicitly so the bar reads correctly either way.
- **Gaps:** No issues found beyond the above.

### Password Strength — category: "Form" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Form" matches existing usage — consistent.
- **Consistency:** Password "harbour-light_9" is a believable, non-cliché example (avoids "password123"); the "3 of 4 rules met" / "Strong" verdict, 3-of-4-filled meter, and the specific unmet rule ("Not used on another site") are all internally consistent.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

**animations/scenes-26.js:** This file's three entries ("Cube Field", "Wire Globe", "Depth Stack") have no `category` field — they declare `group: "scenes"` and `motion: "showcase"` instead, marking them as pure animation/scene showcases (page-background WebGL and CSS-3D effects), not composed UI blocks. Per the audit's own scope ("block configs — objects with a `category` field"), none of the three qualify as blocks, so no block-level audit entries apply to this file.

---

