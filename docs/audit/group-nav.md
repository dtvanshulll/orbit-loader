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
