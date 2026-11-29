"""Record the polish batches and the two new gates."""
import io

PROGRESS = """
## Polishing pass — batches of five

Two new instruments made polish measurable instead of impressionistic:

- **`tests/polish-audit-test.html`** renders every card on purpose (the
  playground renders lazily, so auditing only what is scrolled into view audits a
  handful) and measures five craft rules across the catalogue: note contrast
  against the card (WCAG 4.4:1), interactive targets in the demo (≥20px), content
  silently clipped by the stage, icons that are filled blobs rather than stroke
  geometry, and card padding off the 4px grid. It excuses two overflows that are
  by design — a panel parked out of frame by a transform, and a decorative
  overlay that the stage clips on purpose.
- **`scripts/check-tokens.js`** joined `npm test`: any hex outside the design
  palette fails, unless it is listed as scene artwork. The catalogue had drifted
  to 37 values of its own (245 uses).

| Batch | Items | Result |
|---|---|---|
| 1 | chip remove, tag-input remove, attachment remove, carousel dots, toggletip trigger | 14/12/16/6/16px targets → 24px, layout unchanged (negative margins take the extra box back) |
| 2 | modal close, timeline rows, link underline, stepper buttons, breadcrumb links | 16/19/20/12/16px → 24px; the modal's close became a real `<button>` instead of an SVG wearing `role="button"` |
| 3 | `#141413`, `#3f3d34`, `#4a483f`, `#6a655c`, `#e8e6dc` | → stage, border-hi ×2, muted, text (203 uses) |
| 4 | `#2c2a25`, `#d9a757`, `#6f6d65`, `#d6d4cb`, `#3a3833` | → raised, warn, muted, secondary, border (56 uses) |
| 5 | `#201f1c`, `#2a2824`, `#ffffff`, `#4a3f35`, `#2c3a4d` | → card-hi, raised, text, border-hi, card (17 uses) |
| 6 | `#4a473f`, `#d64545`, `#c9a227`, `#dcd9d0`, `#3a5a7a` | → border-hi, error, warn, secondary, blue (9 uses) |
| 7–8 | credit-card tin/gold/stripe, dropzone hover, elastic-stack, three OTP tints, swipe delete tint | → tokens (9 uses) |

After eight batches the catalogue ships one palette: 31 illustration tints remain
and every one is inside a `scenes-*.js` picture, which the gate allows. The
polish audit reports **0 findings across 119 rendered demos**.
"""

RULES = """
## Polish gates (binding)

Two checks keep craft from drifting back:

- `tests/polish-audit-test.html` — renders every card and measures contrast,
  target sizes, clipped content, icon geometry and the 4px grid. Run it after
  touching any demo markup or CSS; a finding is a defect, not a style opinion.
- `node scripts/check-tokens.js` (in `npm test`) — surfaces use the palette in
  `playground/css/base.css`, never an ad-hoc hex. Scene artwork is listed in the
  script's `ART` set; adding a colour to that list means "this is a picture",
  and adding it anywhere else means "this is a surface" and needs a token.

Polish proceeds in batches of five: measure, fix five, re-measure. Never claim a
visual pass on a measurement you did not take.
"""

p = "docs/DEVELOPMENT_PROGRESS.md"
s = io.open(p, encoding="utf-8").read().rstrip("\n")
io.open(p, "w", encoding="utf-8", newline="\n").write(s + "\n" + PROGRESS)

p = "AGENTS.md"
s = io.open(p, encoding="utf-8").read()
marker = "## Files"
i = s.index(marker)
io.open(p, "w", encoding="utf-8", newline="\n").write(s[:i] + RULES.strip("\n") + "\n\n" + s[i:])
io.open("CLAUDE.md", "w", encoding="utf-8", newline="\n").write(io.open(p, encoding="utf-8").read())
print("tracker + rules updated")
