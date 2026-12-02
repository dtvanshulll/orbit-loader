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
