# TraceLoop — motion and component quality rules

The source of truth for every component and block. If a change contradicts
this file, the file wins — and if the file is wrong, change it deliberately,
in a commit that says why.

This exists because the library drifted: too many items reached for an
orbiting dot, a pulsing ring or a glow to look "finished". That is not what
makes a UI library good. Restraint, variety and clarity do. See
`docs/audits/COMPONENT_BLOCK_QUALITY_AUDIT.md` for the audit that produced
these rules and the per-item decisions.

---

## 0. The three sections are not the same product

| Section | Purpose | Motion budget |
|---|---|---|
| **Animations** | Motion is the feature. Demos, loaders, transitions, effects. | Generous — this is where looping belongs. |
| **Components** | Reusable, functional UI elements. | Small: state change, feedback, one purposeful flourish. |
| **Blocks** | Complete, believable interface sections (SaaS, dashboards, commerce). | Almost none. A block is judged on layout, hierarchy, density and realism. |

A block that reads as an animation showcase is broken, no matter how good the
animation is. A component that cannot be dropped into a real product is broken,
no matter how clever its effect.

## 1. The core rule

> Use motion only when it **improves usability, communicates state, gives
> feedback, explains a process**, or when motion **is the feature**.
> Never add motion to make an interface look fancy.

If you cannot finish this sentence with a user benefit — "this animates because
the user needs to see _____" — do not add the animation.

## 2. Priority order (do not reverse it)

1. Functionality
2. Usability
3. Visual hierarchy
4. Accessibility
5. Responsiveness
6. Performance
7. Consistency
8. Motion — last, and only if justified

## 3. Motion classification (every item carries one)

Each animation config declares `motion:` in `animations/*.js`, and
`scripts/audit-catalog.js` enforces it.

| Class | Key | Meaning | Typical use |
|---|---|---|---|
| **Static** | `static` | No animation. The item is finished UI. | tables, content layouts, simple cards, forms |
| **Micro** | `micro` | Short feedback: hover, focus, press, selection, toggle | buttons, switches, inputs |
| **State** | `state` | Motion explains a state change | dialog, dropdown, tab switch, toast, accordion |
| **Functional** | `functional` | Motion reports real work or progress | loaders, progress, drag, step flow |
| **Showcase** | `showcase` | Motion is the product | text effects, animated illustrations, loops |

Defaults by section: Animations may be `showcase`/`functional`. Components
should be `micro`/`state`/`functional`. Blocks should be `static`
or `micro` — a block at `showcase` is a smell, and needs a written reason.

## 4. Banned as defaults

These are **not** forbidden — they are forbidden *as the default answer*:

- Pulses and rings around anything that is not a live indicator
- Orbiting dots and circles as decoration
- Animated borders, glowing borders, breathing shadows
- Continuous rotation, floating, or drifting elements
- Orbits/rings applied to cards, badges, avatars or buttons "for interest"
- Glow used to create hierarchy that layout should create
- The same circular motif repeated across unrelated items

**Budget:** across Components + Blocks, items whose primary style is a looping
circular effect (`pulse`, `orbit`, `chase`, `ripple`, `dot`) must stay under
**10%** of the catalog, and no two items in the same category may use the same
looping motif. The audit script fails the build above the budget.

## 5. What to use instead

When you feel the urge to add motion, try these first — in order:

1. **Spacing and alignment.** Most "boring" panels are badly spaced, not
   under-animated.
2. **Type hierarchy.** Size, weight, colour and case do the work a glow cannot.
3. **A real state.** Hover, focus, pressed, selected, disabled, loading,
   error — each is feedback the user actually needs.
4. **A restrained transition** (120–220 ms) on colour, border, opacity or a
   small transform.
5. **A static visual device** — a rule, an inset panel, a tinted band, an
   icon, a numbered step, a sparkline.
6. Only then: a purposeful animation, in the item's own motion class.

## 6. Performance rules

- One animation loop per element, never competing loops.
- Nothing animates while offscreen; the playground's lazy activation is the
  model, not an exception.
- Animate `transform` and `opacity`. Never animate layout properties, and
  avoid animating `filter`, `box-shadow` or `blur` on many nodes at once.
- rAF loops must be per-element and cancellable; no global loops.
- Timers and listeners are cleaned up in `destroy()` — every style, every time.
- Prefer a CSS transition over a WAAPI animation for a simple state change;
  prefer WAAPI over rAF when you need a controlled timeline.
- Static UI must not require animation infrastructure to be correct.

## 7. Accessibility (non-negotiable)

- `prefers-reduced-motion` is read once at creation; reduced motion removes or
  simplifies non-essential motion, and never leaves the item blank.
- Every interactive item is keyboard reachable, has a visible focus ring, and
  announces its state (`aria-pressed`, `aria-expanded`, `aria-current`,
  `aria-valuenow`, `aria-checked`, or a live region).
- Motion never carries meaning alone — a state change must also change
  something durable (colour, text, icon), for people who never see it move.
- Text keeps ≥4.5:1 contrast in every state, including error and disabled.

## 8. Blocks: the professionalism test

A block ships only if all of these are true:

- It looks like a screen from a real product (SaaS, dashboard, admin,
  commerce, dev tool) — not a poster.
- The layout has one clear reading order and one primary action.
- Spacing uses the 4px grid; type uses the scale; nothing is centre-floated
  for no reason.
- Content is realistic and specific (real-looking names, numbers, statuses),
  never lorem ipsum, never "Item 1".
- Every control in it would work if wired up; nothing is decorative fake UI
  pretending to be interactive.
- At most one element carries motion, and it communicates state.
- It survives 375px without horizontal scroll.

## 9. Checklist — before you build

- [ ] What is the item's actual purpose, in one sentence?
- [ ] Does motion help that purpose, or would static UI be better?
- [ ] If motion: which class is it (`static`/`micro`/`state`/`functional`/`showcase`)?
- [ ] Is this effect already overused in TraceLoop? (grep before you add)
- [ ] Is an existing style or block being re-created? Improve that one instead.
- [ ] Would this look at home in shadcn/ui, Mantine or a real SaaS product?
- [ ] What is the reduced-motion state, and is it complete?
- [ ] What is the performance cost on a page with 50 of these?

## 10. Checklist — before you ship

- [ ] Purpose clear; motion justified and classified.
- [ ] No perpetual motion unless the item is explicitly a live indicator or in
      the Animations section.
- [ ] No pulse/orbit/glow added by habit (the audit would flag it anyway).
- [ ] Static UI was considered and rejected for a stated reason.
- [ ] Interaction states: hover, focus, active, disabled, error, loading.
- [ ] Keyboard + ARIA state truthful; focus visible.
- [ ] Reduced motion verified in the browser, not just in code.
- [ ] Works at 375px; no horizontal scroll.
- [ ] Tested: harness (if a style), `npm test`, browser verified.
- [ ] Documentation (README / STYLES*.md / doc comment) matches behaviour.

## 11. How this is enforced

- `scripts/audit-catalog.js` (part of `npm test`) fails when:
  - an animation config has no valid `motion:` classification,
  - the looping-circular budget is exceeded,
  - two items in one category share the same looping motif,
  - a block's primary style is a looping circular effect without
    `motion: "functional"` or `"showcase"` and a stated reason.
- `docs/audits/COMPONENT_BLOCK_QUALITY_AUDIT.md` records the per-item decision
  (`keep`, `remove motion`, `reduce motion`, `redesign`, `performance fix`,
  `replace pattern`). An item without a decision is unaudited.
- AGENTS.md carries the short version of this checklist so an agent that never
  opens this file still hits the rule.
