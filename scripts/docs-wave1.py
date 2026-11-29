import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

ROWS = """| `src/styles/statusdot-loader.js` | `StatusDotLoader` | a presence dot with four states and no pulsing |
| `src/styles/alert-loader.js` | `AlertLoader` | an inline alert whose accent edge draws once |
| `src/styles/lift-loader.js` | `LiftLoader` | a card that rises into a deeper shadow on hover or focus |
| `src/styles/linkunderline-loader.js` | `LinkUnderlineLoader` | an underline that draws in from one edge, hover and focus alike |
| `src/styles/ticker-loader.js` | `TickerLoader` | equalizer bars out of step — "a stream is playing" |
| `src/styles/sparkline-loader.js` | `SparklineLoader` | a twelve-point trend line that draws once |
| `src/styles/meter-loader.js` | `MeterLoader` | a level bar for a quantity, with tone thresholds |
| `src/styles/progressring-loader.js` | `ProgressRingLoader` | a determinate ring with the number inside |
| `src/styles/notificationbadge-loader.js` | `NotificationBadgeLoader` | a count that bumps once when it changes |
| `src/styles/countdown-loader.js` | `CountdownLoader` | a countdown that reads the clock, warm in its last seconds |
| `src/styles/quotefade-loader.js` | `QuoteFadeLoader` | a testimonial slot that rotates without moving the page |
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/thread-loader.js` | `ThreadLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

SEC = u"""
## StatusDotLoader — `src/styles/statusdot-loader.js`

A presence dot: online, busy, away or offline. Deliberately **not animated** — a
dot that breathes on a roster of twenty people is noise, so the state lives in
the colour and in the accessible name, and the halo is static.

| Option | Default | Meaning |
|---|---|---|
| `state` | `'online'` | `'online'` \\| `'busy'` \\| `'away'` \\| `'offline'` |
| `label` | the state name | spoken name for the dot |
| `size` | `8` | px |
| `ring` | `true` | a quiet static halo in the same colour |

Controller: `set(state)`, `state()`, `isRunning()` (always false), `destroy()`.

## AlertLoader — `src/styles/alert-loader.js`

An inline message — the one that lives inside a form, unlike `BannerLoader`'s
one-shot announcement. Its accent edge draws top to bottom once when it
appears and then holds. Tone decides the role: warning and error are announced
assertively (`role="alert"`), info and success politely (`role="status"`).

| Option | Default | Meaning |
|---|---|---|
| `tone` | `'info'` | `'info'` \\| `'success'` \\| `'warning'` \\| `'error'` |
| `title` | `''` | bold first line |
| `text` | `''` | the message |
| `durationMs` | `420` | the edge draw |
| `autoStart` | `true` | draw on creation |

Controller: `play()`, `setText(t)`, `isRunning()`, `destroy()`.

## LiftLoader — `src/styles/lift-loader.js`

Hover or focus and the element rises a few pixels into a deeper shadow. This is
the whole hover vocabulary of a card grid, and it uses only transform and
shadow, so it never nudges the layout around it.

| Option | Default | Meaning |
|---|---|---|
| `rise` | `4` | px to rise |
| `scale` | `1` | optional growth (`1.012` is plenty) |
| `spring` | `220` | ms to settle back |

Controller: `lift()`, `settle()`, `isLifted()`, `isRunning()` (false), `destroy()`.
Reduced motion keeps the shadow and drops the travel.

## LinkUnderlineLoader — `src/styles/linkunderline-loader.js`

A link whose underline draws in from one edge. Focus is treated exactly like
hover — one pseudo-element, one rule — because a hover-only affordance
disappears for keyboard users.

| Option | Default | Meaning |
|---|---|---|
| `durationMs` | `240` | the draw |
| `thickness` | `1.5` | px |
| `from` | `'left'` | `'left'` \\| `'right'` \\| `'center'` |

Controller: `isActive()`, `isRunning()` (false), `destroy()`.

## TickerLoader — `src/styles/ticker-loader.js`

Equalizer bars, out of step: the "a stream is playing" gesture. Distinct from
`TypingLoader` (three dots in a wave) and `MarqueeLoader` (content travelling).

| Option | Default | Meaning |
|---|---|---|
| `bars` | `5` | 1–24 |
| `durationMs` | `900` | one bar's cycle |
| `staggerMs` | `90` | offset between bars |
| `color` | `null` | bar colour |
| `autoStart` | `true` | play on creation |

Controller: `start()`, `stop()`, `bars`, `isRunning()`, `destroy()`.

## SparklineLoader — `src/styles/sparkline-loader.js`

A tiny trend line that draws itself once, left to right. Charts are judged by
their shape; the draw exists only to say these readings are fresh.

| Option | Default | Meaning |
|---|---|---|
| `values` | seven sample points | any numeric range |
| `width` / `height` | `96` / `28` | px |
| `durationMs` | `700` | the draw |
| `color` | `null` | stroke and fill colour |
| `area` | `true` | a faint fill under the line |
| `autoStart` | `true` | draw on creation |

Controller: `play()`, `svg`, `isRunning()`, `destroy()`. Announced as an image,
never as a chart a screen reader should parse.

## MeterLoader — `src/styles/meter-loader.js`

A quantity, not a goal: disk used, stock level, signal strength. `tone: 'auto'`
turns it warm past 70 and red past 90.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | 0–100 |
| `tone` | `'auto'` | `'auto'` \\| `'ok'` \\| `'warn'` \\| `'bad'` |
| `thickness` | `6` | px |
| `durationMs` | `600` | the fill |
| `label` | `'Level'` | accessible name |
| `autoStart` | `true` | fill on creation |

Controller: `set(v)`, `value()`, `fill`, `isRunning()`, `destroy()`. Uses
`role="meter"` with `aria-valuenow`.

## ProgressRingLoader — `src/styles/progressring-loader.js`

A determinate ring whose arc closes as the value rises, with the number in the
middle — for tiles where a line would be too wide. `ProgressLoader` fills along
an arbitrary path; this is the small circular sibling.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | 0–100 |
| `size` / `thickness` | `44` / `4` | px |
| `color` | `null` | arc colour |
| `track` | `true` | draw the empty circle |
| `durationMs` | `700` | the sweep |
| `label` | `'Progress'` | accessible name |
| `showValue` | `true` | number in the middle |

Controller: `set(v)`, `value()`, `arc`, `isRunning()`, `destroy()`.

## NotificationBadgeLoader — `src/styles/notificationbadge-loader.js`

A count pinned to the corner of its host that **bumps once** when it changes.
A badge that animates forever is a demand for attention; one that bumps is news.

| Option | Default | Meaning |
|---|---|---|
| `count` | `0` | hidden at 0 |
| `max` | `99` | above this it reads `99+` |
| `dot` | `false` | no number, just a dot |
| `durationMs` | `260` | the bump |
| `label` | `null` | prefix for the accessible name |

Controller: `set(n)`, `value()`, `badge`, `isRunning()`, `destroy()`.

## CountdownLoader — `src/styles/countdown-loader.js`

A countdown that reads the clock instead of decrementing a variable, so a tab
throttled in the background still shows the right time on return. The last
`warnAt` seconds turn warm.

| Option | Default | Meaning |
|---|---|---|
| `seconds` | `30` | from here to zero |
| `format` | `'mm:ss'` | `'mm:ss'` \\| `'ss'` |
| `warnAt` | `10` | seconds at which it turns warm |
| `onDone` | `null` | called at zero |
| `autoStart` | `true` | start immediately |

Controller: `start()`, `stop()`, `set(secs)`, `remaining()`, `isRunning()`
(true only while the timer is live), `destroy()`. One timeout per second, no
rAF loop, and digits are tabular so the width never jitters.

## QuoteFadeLoader — `src/styles/quotefade-loader.js`

One testimonial leaves as the next arrives. The stage reserves the **tallest**
quote's height up front, so a longer quote never shoves the page below it.

| Option | Default | Meaning |
|---|---|---|
| `quotes` | `[]` | `[{ text, author }]` or strings |
| `intervalMs` | `4200` | rotation |
| `durationMs` | `520` | the exchange |
| `autoStart` | `true` | rotate on creation |

Controller: `next()`, `start()`, `stop()`, `index()`, `isRunning()` (true only
while a swap is in flight), `destroy()`.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("docs written")
