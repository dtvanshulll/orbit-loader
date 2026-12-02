# Implementation prompt — playground micro-motion pass

Use this prompt (as a fresh agent task, or to work through yourself) to act
on `docs/audit/PLAYGROUND-MOTION-AUDIT.md`.

---

You're adding micro-interactions to the TraceLoop playground's own chrome at
`C:\Users\rocke\Desktop\orbit-loader\playground` — not the demo cards (those
already run real library code), the site's own UI: tabs, sidebar, copy
buttons, filter panel. Read `docs/audit/PLAYGROUND-MOTION-AUDIT.md` first —
it's a completed audit, don't re-survey the codebase from scratch.

Work the gaps in this order:

1. **Gap 2 (sidebar group collapse)** — lowest risk, clearest win. Wire a
   real expand/collapse transition onto `playground/js/pg-groups.js`'s
   `list.hidden = !open` toggle (lines ~116-121). Prefer dogfooding
   `AccordionLoader` (`src/styles/accordion-loader.js`) if its API fits a
   sidebar nav list without fighting `pg-groups.js`'s own ARIA/roving-focus
   logic; otherwise hand-roll a height+opacity WAAPI transition using the
   same duration/easing tokens the rest of the playground uses (check
   `src/css/base.css` and how other one-shot transitions in this repo pick
   `durationMs`). Must respect `prefers-reduced-motion` (collapse instantly).

2. **Gap 3 (copy-button icon swap)** — route `PG.copy()` in
   `playground/js/pg-snippet.js` (lines ~157-171) through `IconSwapLoader`
   instead of the raw `btn.innerHTML = PG.ICON_CHECK` cut. Every card's copy
   button and the hero install button (`playground/js/pg-hero-install.js`)
   share this helper, so fixing it here fixes all of them. Verify the
   "Copied" → back-to-copy revert timing (currently 1400ms) still reads
   correctly with the cross-fade in place.

3. **Gap 4 (filter show/hide states)** — add a short (120-180ms) opacity
   transition to the `hidden` toggles in `playground/js/pg-filter.js`
   (empty state, results, clear button — lines ~306, 321, 409, 496). This is
   a plain CSS-transition fix, not a dogfooding swap. Don't invent a loader
   style for this; a `transition: opacity` plus toggling a class (not raw
   `hidden`, which can't transition) is enough — you'll likely need to swap
   `hidden` for a `.is-hidden` class with `visibility`/`opacity` so the
   transition can run, then set `hidden` only after the transition ends (or
   use `display: none` via the transitionend handler) so hidden elements
   stay out of tab order.

4. **Gap 1 (tab strip reinvents TabLoader)** — investigate, don't blindly
   rewrite. Read both `playground/js/pg-tabs.js` and
   `src/styles/tab-loader.js` in full and determine whether `TabLoader`'s
   public API (check its doc comment and `docs/STYLES-UI.md`) actually
   covers what `pg-tabs.js` needs: per-card dynamic registration, roving
   tabindex, ResizeObserver-driven re-measurement, keyboard arrow nav. If it
   does, swap `pg-tabs.js` to call `TabLoader.wrap()` under the hood and
   delete the duplicated underline-measurement logic. If it genuinely can't
   (e.g. TabLoader assumes a fixed, non-reflowing tab set), do NOT force a
   bad fit — instead add one sentence to `pg-tabs.js`'s header doc comment
   explaining why it doesn't use the library's own `TabLoader`, so the next
   person reading it sees a decision, not an oversight. Report back which
   path you took and why.

Do **not** touch the mobile nav drawer (`pg-nav.js`) — the audit found that
its lack of a `DrawerLoader` entrance is a documented decision ("the nav is
chrome, not a demoable component"), not a gap. If you think it should
change anyway, say so in your final report as a question — don't act on it
unilaterally.

Do **not** add a toast/banner anywhere (Gap 5) — the audit marked this
optional/low-priority and recommends against manufacturing a need for one.

Constraints (binding project rules — verify before finishing):
- Vanilla ES5 IIFE/window-global style, matching every existing
  `playground/js/pg-*.js` file (no `const`/`let`/arrow functions/classes).
- CSS tokens only from `playground/css/base.css` / `src/css/base.css` —
  never ad-hoc hex.
- Every new transition must collapse correctly under
  `prefers-reduced-motion: reduce` (instant end state, no animation).
- One loop/transition per element; clean up any listener or WAAPI animation
  you add if the relevant module has a teardown path (most playground
  modules don't tear down — check before assuming one exists).
- 400-line file ceiling per file — check `wc -l` after editing.
- Keep `README.md`/`examples/index.html` untouched — this pass is playground
  chrome only, not a library API change.

After implementing, run `node scripts/check-tokens.js`,
`node scripts/check-groups.js`, `node scripts/check-radius.js`, and
`npm test` from the project root — all must pass. Then describe how you'd
manually verify this in a browser (you likely won't have one available),
listing the exact interactions a human should click through: expand/collapse
a sidebar group, copy a code snippet, type a filter query that returns zero
results, then clear it.

Report: what you changed per gap, what you investigated but left alone (and
why, especially for Gap 1), and confirmation the four check commands pass.

---
