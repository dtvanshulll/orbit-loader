import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

ROWS = u"""| `src/styles/chip-loader.js` | `ChipLoader` | a pill for a tag or filter, with a keyboard-reachable dismiss button |
| `src/styles/toggletip-loader.js` | `ToggletipLoader` | a content bubble opened by a button — the accessible counterpart to a hover tooltip |
| `src/styles/themeswitch-loader.js` | `ThemeSwitchLoader` | light / dark / system with a measured travelling indicator |
| `src/styles/copybutton-loader.js` | `CopyButtonLoader` | copy a value and say so: glyph and label fold to a tick |
| `src/styles/bookmark-loader.js` | `BookmarkLoader` | a save toggle that fills, pops once and states itself in `aria-pressed` |
| `src/styles/iconbutton-loader.js` | `IconButtonLoader` | a square icon button whose press sends a ring out from the glyph |
| `src/styles/stepperinput-loader.js` | `StepperInputLoader` | a quantity field with − / + that clamps and announces |
| `src/styles/taginput-loader.js` | `TagInputLoader` | a token field: Enter adds, Backspace removes, each tag dismisses |
| `src/styles/voting-loader.js` | `VotingLoader` | an up/down pair with a score that bumps in the direction you moved |
| `src/styles/subscribe-loader.js` | `SubscribeLoader` | an inline subscribe field that becomes a drawn tick and a line of confirmation |
| `src/styles/fab-loader.js` | `FabLoader` | a floating action button that fans its actions out and keeps them out of the tab order while closed |
| `src/styles/charcounter-loader.js` | `CharCounterLoader` | a live character count that turns warm, then red |
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/quotefade-loader.js` | `QuoteFadeLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

TYPES = u"""
export const ChipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    label(): string; setLabel(next: string): void; setTone(tone: string): void; remove(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    label(): string; setLabel(next: string): void; setTone(tone: string): void; remove(): void;
  };
};
export const ToggletipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bubble: HTMLElement; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bubble: HTMLElement; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
};
export const ThemeSwitchLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; value(): string; set(mode: "light" | "dark" | "system"): void; refresh(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; value(): string; set(mode: "light" | "dark" | "system"): void; refresh(): void;
  };
};
export const CopyButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    copy(): void; text(): string; setText(next: string): void; copied(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    copy(): void; text(): string; setText(next: string): void; copied(): boolean;
  };
};
export const BookmarkLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; toggle(): void; set(saved: boolean): void; value(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; toggle(): void; set(saved: boolean): void; value(): boolean;
  };
};
export const IconButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { press(): void };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { press(): void };
};
export const StepperInputLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; value(): number; set(next: number): void;
  };
};
export const TagInputLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; add(tag: string): boolean; remove(index: number): void;
    tags(): string[]; set(tags: string[]): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; add(tag: string): boolean; remove(index: number): void;
    tags(): string[]; set(tags: string[]): void;
  };
};
export const VotingLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    vote(dir: 1 | -1): void; value(): number; state(): number; set(score: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    vote(dir: 1 | -1): void; value(): number; state(): number; set(score: number): void;
  };
};
export const SubscribeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; submit(address?: string): void; isDone(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; submit(address?: string): void; isDone(): boolean;
  };
};
export const FabLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; items: HTMLElement[]; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; items: HTMLElement[]; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
};
export const CharCounterLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    count(): number; update(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    count(): number; update(): void;
  };
};
"""
p = 'src/index.d.ts'
s = read(p)
write(p, s.rstrip("\n") + "\n" + TYPES.lstrip("\n"))

SEC = u"""## ChipLoader — `src/styles/chip-loader.js`

A pill for a tag, a filter or an entity. The difference from a badge is the
dismiss: `removable: true` adds a button that is a real keyboard target with
its own accessible name.

| Option | Default | Meaning |
|---|---|---|
| `label` | `''` | the chip's text |
| `tone` | `'neutral'` | `'neutral'` \\| `'accent'` \\| `'ok'` \\| `'warn'` |
| `removable` | `false` | show the dismiss button |
| `avatar` | `null` | initials shown first |
| `onRemove` | `null` | called after the chip leaves the DOM |

Controller: `label()`, `setLabel(t)`, `setTone(tone)`, `remove()`, `isRunning()`
(false), `destroy()`.

## ToggletipLoader — `src/styles/toggletip-loader.js`

A disclosure bubble opened by a button, not by hover. `TooltipLoader` is the
hover affordance; this is the one you can reach by touch and by keyboard, and
the only one that should ever hold content a reader has to act on.

| Option | Default | Meaning |
|---|---|---|
| `content` | `''` | text or HTML in the bubble |
| `label` | `null` | the trigger's accessible name |
| `placement` | `'top'` | `'top'` \\| `'bottom'` |
| `icon` | `true` | draw the small glyph when the trigger is empty |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `isRunning()`,
`destroy()`. The trigger is a `role="button"` with `aria-expanded`; Escape
closes and returns focus; a pointer-down outside closes.

## ThemeSwitchLoader — `src/styles/theme-switch-loader.js`

Light, dark or system in one control with a single measured indicator. It
reports the mode and calls `onChange`; applying the theme is the app's job,
which keeps the component honest about what it knows.

| Option | Default | Meaning |
|---|---|---|
| `value` | `'system'` | `'light'` \\| `'dark'` \\| `'system'` |
| `modes` | all three | which modes to offer |
| `labels` | `{}` | override a mode's spoken name |
| `onChange` | `null` | called with the new mode |
| `durationMs` | `260` | the indicator's travel |

Controller: `value()`, `set(mode)`, `refresh()` (after a resize), `buttons`,
`isRunning()` (false), `destroy()`. `role="radiogroup"` with arrow, Home and
End keys.

## CopyButtonLoader — `src/styles/copy-button-loader.js`

Copy a value and say so. The label and glyph fold to a tick for `holdMs`, then
return — the confirmation is the feature.

| Option | Default | Meaning |
|---|---|---|
| `text` | the element's text | what to copy |
| `label` / `copiedLabel` | `'Copy'` / `'Copied'` | the two states |
| `holdMs` | `1400` | how long the confirmation stays |
| `onCopy` | `null` | called with the copied text |

Controller: `copy()`, `text()`, `setText(t)`, `copied()`, `isRunning()`
(true while the confirmation is up), `destroy()`. Falls back to a hidden
textarea when the clipboard API is unavailable; Enter and Space also copy.

## BookmarkLoader — `src/styles/bookmark-loader.js`

A save toggle. Pressing fills the outline and pops once; pressing again empties
it quietly. `aria-pressed` carries the state, so the fill is never the only
signal.

| Option | Default | Meaning |
|---|---|---|
| `saved` | `false` | starting state |
| `label` | `'Save'` | accessible name |
| `onChange` | `null` | called with the new boolean |

Controller: `toggle()`, `set(saved)`, `value()`, `svg`, `isRunning()`,
`destroy()`.

## IconButtonLoader — `src/styles/icon-button-loader.js`

A square icon button that answers a press with a ring expanding from the glyph.
The button itself never moves, which is what keeps a toolbar still.

| Option | Default | Meaning |
|---|---|---|
| `label` | `'Button'` | accessible name |
| `tone` | `'neutral'` | `'neutral'` \\| `'accent'` \\| `'danger'` |
| `size` | `30` | px |
| `onPress` | `null` | called on activate |

Controller: `press()`, `isRunning()`, `destroy()`.

## StepperInputLoader — `src/styles/stepper-input-loader.js`

A quantity field with − and +: the buttons clamp, the field takes typing, and
arrow keys nudge. A change you did not type is announced politely.

| Option | Default | Meaning |
|---|---|---|
| `value` | `1` | starting value |
| `min` / `max` | `0` / `99` | the clamp |
| `step` | `1` | how much one press moves |
| `label` | `'Quantity'` | accessible name |
| `onChange` | `null` | called with the clamped number |

Controller: `value()`, `set(n)`, `field`, `isRunning()` (false), `destroy()`.

## TagInputLoader — `src/styles/tag-input-loader.js`

A token field. Enter or comma adds a tag, Backspace on an empty field removes
the last one, and every tag has its own dismiss button.

| Option | Default | Meaning |
|---|---|---|
| `tags` | `[]` | starting tags |
| `placeholder` | `'Add a tag…'` | the empty field's hint |
| `label` | `'Tags'` | accessible name |
| `max` | `24` | how many fit |
| `onChange` | `null` | called with the array |

Controller: `add(tag)`, `remove(i)`, `tags()`, `set(tags)`, `field`,
`isRunning()` (false), `destroy()`. Duplicates are refused.

## VotingLoader — `src/styles/voting-loader.js`

Two arrows and a score. A vote bumps the number once in the direction moved;
pressing the same arrow again takes it back (Reddit-style).

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | current score |
| `label` | `'Score'` | accessible name |
| `onChange` | `null` | called with `(score, direction)` |

Controller: `vote(dir)`, `value()`, `state()` (−1, 0 or 1), `set(n)`,
`isRunning()` (false), `destroy()`. Direction is in `aria-pressed`.

## SubscribeLoader — `src/styles/subscribe-loader.js`

An inline subscribe field: on submit the field is replaced by a drawn tick and a
line of confirmation. A form that clears itself silently reads as a failure, so
the swap is the feedback.

| Option | Default | Meaning |
|---|---|---|
| `placeholder` | `'you@example.com'` | the field's hint |
| `buttonLabel` | `'Subscribe'` | the button |
| `successText` | `"You're on the list."` | the confirmation |
| `onSubscribe` | `null` | called with the address |

Controller: `submit(address)`, `isDone()`, `field`, `isRunning()`, `destroy()`.
The address is validated on the server's terms — format only — and a bad one is
announced through `role="alert"`.

## FabLoader — `src/styles/fab-loader.js`

A floating action button that opens into its actions. Closed actions are out of
the tab order and non-interactive; Escape closes and returns focus to the
trigger. That is what makes an expanding FAB usable on a keyboard.

| Option | Default | Meaning |
|---|---|---|
| `actions` | `[]` | `[{ label, icon, onClick }]` |
| `label` | `'Actions'` | the trigger's accessible name |
| `durationMs` | `260` | the fan-out |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `trigger`, `items`,
`isRunning()` (false), `destroy()`.

## CharCounterLoader — `src/styles/char-counter-loader.js`

A live count under a field: plain, then warm past `warnAt`, then red once the
limit is passed. It counts characters because that is what a limit is.

| Option | Default | Meaning |
|---|---|---|
| `target` | required | the field to watch |
| `max` | `280` | the limit |
| `warnAt` | `0.8` | fraction at which it turns warm |

Controller: `count()`, `update()`, `isRunning()` (false), `destroy()`. The
element is `aria-live="polite"`, so the number is spoken but not shouted.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("wave 2 docs + types done")
