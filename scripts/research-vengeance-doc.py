import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

# 1. the pass-7 section, inserted above the batch-6 section
SECTION = u"""## Pass 7 \u2014 Vengeance UI, a marketing-page motion library (12 sources)

Scraped with Scrapling (`scrapling extract get --ai-targeted`) from
`vengenceui.com`: the landing page, the 80-component catalogue and ten component
pages. Records: `.audit/research/vengeance/` (`components.md`, plus one markdown
file per component). MIT licensed on
[GitHub](https://github.com/Ashutoshx7/VengeanceUI).

It is a **Framer Motion / GSAP / three.js** library for landing pages \u2014 80
components in 14 families \u2014 so most of what it does is either a shader or a
full block. What it contributes is a set of **pointer- and scroll-driven motion
patterns** we genuinely do not have.

### New motion patterns (worth building)

| Pattern | Their name | Why it is new for us | Verdict |
|---|---|---|---|
| Cursor-following ink blob on a button | Liquid Button | we have `ripplebutton` (a wave) and `magnetic` (a pull), not a body that tracks the pointer | **build** \u2014 `liquidhover` |
| Radial glow that follows the pointer | Radial Glow Button, Spotlight Navbar | no glow-follows-pointer style exists | **build** \u2014 `glowfollow` |
| Per-character 3D flip | Flip Text | `textrotate` slides a whole word; this flips letters | **build** \u2014 `charflip` |
| Blur-morph between words | Morph Text | our word swap is a vertical slide (`textrotate`) and a scramble (`shuffle`); a blur crossfade is a third, distinct one | **build** \u2014 `wordmorph` |
| Per-letter staggered reveal | Stagger Text | `reveal` staggers elements, not letters inside a line | **build** \u2014 `letterstagger` |
| Pixel field dissolving from the tap point | Tap Reveal | no grid-cell dissolve anywhere in the catalogue | **build** \u2014 `pixeldissolve` |
| Cursor trail of tiles | Image Trail, Pixelated Image Trail | nothing follows the pointer with a trail | **build** \u2014 `cursortrail` |
| Highlight gliding behind the hovered grid cell | Highlight Grid | `segment`/`tabbar` slide an indicator between siblings; a 2D grid glide is different | **build** \u2014 `cellglide` |
| Preview card that follows the cursor over a link | Cursor Card, Folder Preview | no cursor-anchored preview; toggletip/popover anchor to the box | **build** \u2014 `cursorcard` |
| Horizontal elastic stack | Elastic Stack | `dock` magnifies icons; this expands panels in a row | **build** \u2014 `elasticstack` |
| Cards fanning out of a nav trigger | Verse Cards | `speeddial`/`fab` fan buttons, not a deck of cards | **build** \u2014 `deckfan` |
| 3D perspective carousel | Perspective / Cylinder / Diagonal Carousel | `carousel` is a flat drag shelf; the 3D ring is a new geometry | **build** \u2014 `coverflow` (perspective) |
| Typography as the loader | Kinetic Text Loader | our loaders are geometric; a text-based one is a new family | **build** \u2014 `kinetictext` |
| Blob morphing search control | Gooey Search | `search` expands a field; this morphs a shape | **build** \u2014 `gooeymorph` |
| Animated backgrounds (aurora, rays, light lines) | Backgrounds family | we have no *background scene* styles at all | **build 3** \u2014 `aurora`, `rays`, `lightlines` |
| Hover-revealed preview rows | Image Reveal List, Cursor Card | list rows that reveal an image on hover | **build** \u2014 covered by `cursorcard` + `reveal` |

That is **17 buildable patterns**, most of them small.

### Skip, and why

| Their component | Why we skip it |
|---|---|
| Liquid Metal, Ripple Displacement Slider, Scroll Dissolve, Twisting Ribbon, Liquid Ocean, Fluid Morph Background | WebGL/three.js shaders \u2014 a zero-dependency WAAPI library cannot ship them, and faking them in CSS looks cheap |
| Model Viewer, Solar System, Interactive Particles, 3D Books, Typing Keyboard | canvas/three.js scenes, not UI motion |
| Creepy Button (tracking eyes) | needs character art, which is not a motion primitive |
| Bento grids, Staggered Grid, Pricing Section/Tiers, Testimonials, Animated Footer, Notch/Mega-Menu Navbars, Search Modal, Share Sheet | full blocks built from pieces we already own (`menubar`, `command`, `actionlist`, `tabbar`, `sharebar`, `stepperinput`, `segment`); a block is a composition, not a new style |
| Interactive Keyboard | `kbd` already mirrors a key press; theirs mirrors every key |
| Logo Slider, Stacked Logos, Masked Avatars, Animated Tooltip, FAQ Accordion, Line Hover Link, Stats Counter, Animated Number, ASCII Glitch Ripple, Flip Fade Text | covered by `marquee`, `avatar` groups, `tooltip`/`toggletip`, `accordion`, `linkunderline`, `countup`, `shuffle` |

### What the pass confirms

Vengeance UI and TraceLoop are solving different problems: theirs is a
**landing-page component shelf** (Framer Motion, Tailwind, copy-paste, shaders,
blocks) and ours is a **dependency-free motion layer** a product UI can import.
Where the two overlap, we already match them. Where they go beyond us, it is
almost always either a shader (which we correctly refuse) or a **pointer-driven
pattern** \u2014 and that is the honest remaining gap: our catalogue is strong on
*timeline* motion (entrances, loops, state changes) and thin on *pointer
physics* (follow, trail, magnetic, elastic, 3D chemistry).

**Monitoring note:** the *category* of pointer-driven motion is now the
clearest direction for the next phase \u2014 17 patterns, all CSS/WAAPI-feasible.

"""

p = 'docs/research/UI_INSPIRATION.md'
s = read(p)
anchor = "## Batch 6 \u2014 accessibility authorities, native systems, motion engines (13/15 ok)"
i = s.index(anchor)
write(p, s[:i] + SECTION + s[i:])

# 2. the index row
s = read(p)
s = s.replace("""| 6 | 15 a11y/native/motion | `batch-6.json` | accessibility discipline and native vocabulary |""",
"""| 6 | 15 a11y/native/motion | `batch-6.json` | accessibility discipline and native vocabulary |
| 7 | 12 pages | `vengeance/*.md` | a Framer-Motion landing-page library: pointer-driven motion |""")
s = s.replace("**Total: 179 sources read.**", "**Total: 191 sources read.**")
write(p, s)
print("pass 7 logged")
