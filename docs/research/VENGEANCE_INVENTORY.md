# Vengeance UI — coverage inventory

Generated from the Scrapling scrape of `vengenceui.com` (catalogue + all 80
component pages, `.audit/research/vengeance/`). **Inventory only** — names,
families and one-line descriptions; no source code was copied, and every
TraceLoop implementation stays original ES5 IIFE.

80 components in 9 catalogue families. Verdicts are reasoned by **motion
pattern**, not by name: a block that composes pieces we already own is not a new
style, and a shader is refused by identity.

| Verdict | Count | Meaning |
|---|---|---|
| BUILT | 7 | implemented in this pass |
| covered | 20 | an existing style already does it |
| partial | 5 | an existing style covers most of the behaviour |
| block | 12 | a composition of styles we own, not a new primitive |
| backlog | 21 | a genuine gap, feasible with CSS/WAAPI |
| skip | 15 | WebGL, 3D scenes or character art — out of scope |

## The backlog, in build order

1. `charflip`, `wordmorph`, `letterstagger` — three text patterns, all small.
2. `pixeldissolve`, `cursortrail` variants — grid and trail reveals.
3. `coverflow` (three carousel geometries behind one geometry) — the biggest win.
4. `cursorcard`, `hoverpreview`, `sharedtooltip` — pointer-anchored previews.
5. `deckfan`, `kinetictext`, `gooeymorph`, `cornerbrackets`, `scattersettle`.
6. Backgrounds: `aurora`, `rays`, `lightlines`, `wavegrid`, `gridplane` — a new
   category for us (scene styles), all CSS-only.

### Buttons (10)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Liquid Button | `liquid-button` | `liquidhover` — this pass | BUILT |
| Animated Button | `my-animated-button` | `shimmer` (a band of light crossing a surface) | covered |
| Candy Button | `candy-button` | `lift` + `glowfollow` | covered |
| Pop Button | `pop-button` | `lift` gives the travel; a 3D press spring would need `liquidhover`'s pointer maths | partial |
| Generate Button | `generate-button` | `button` + `progress` (pending, then done) | covered |
| Radial Glow Button | `radial-glow-button` | `glowfollow` — this pass | BUILT |
| Social Flip Button | `social-flip-button` | `flip` | covered |
| Liquid Metal | `liquid-metal` | shader (fragment ink) — we refuse WebGL | skip |
| Creepy Button | `creepy-button` | needs character art, not a motion primitive | skip |
| Corner Button | `corner-button` | `cornerbrackets` — dots and lines drawing at the four corners | backlog |

### Text & Motion (9)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Animated Number | `animated-number` | `countup` | covered |
| Stats Counter | `stats-counter` | `countup` (with `reveal` for the scroll trigger) | covered |
| Flip Text | `flip-text` | `charflip` — per-character 3D flip (ours slides whole words) | backlog |
| Flip Fade Text | `flip-fade-text` | `textrotate` / `quotefade` | covered |
| Liquid Text | `liquid-text` | shader displacement | skip |
| Morph Text | `morph-text` | `wordmorph` — blur crossfade between words | backlog |
| ASCII Glitch Ripple | `ascii-glitch-ripple` | `shuffle` | covered |
| Stagger Text | `stagger-text` | `letterstagger` — per-letter stagger inside one line | backlog |
| Gooey Text Reveal | `gooey-text-reveal` | `textmask` covers the wipe; the gooey blur edge does not | partial |

### Interactive (20)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Image Collage | `image-collage` | composition: `reveal` + `carousel` | block |
| Interactive Book | `interactive-book` | 3D page physics — three.js territory | skip |
| Share Sheet | `share-sheet` | `sharebar` + `modal` | covered |
| Tap Reveal | `tap-reveal` | `pixeldissolve` — a cell grid dissolving from the tap point | backlog |
| Model Viewer | `model-viewer` | 3D scene | skip |
| Image Trail | `image-trail` | `cursortrail` — this pass | BUILT |
| Perspective Carousel | `perspective-carousel` | `coverflow` — 3D perspective carousel | backlog |
| Cylinder Carousel | `cylinder-carousel` | `coverflow` with `shape: 'cylinder'` | backlog |
| Diagonal Carousel | `diagonal-carousel` | `coverflow` with `diagonal: true` | backlog |
| Ripple Displacement Slider | `ripple-displacement-slider` | WebGL ripple displacement | skip |
| Scroll Dissolve Reveal | `scroll-dissolve-reveal` | R3F shader dissolve | skip |
| Pixelated Image Trail | `pixelated-image-trail` | `cursortrail` (tile trail) | BUILT |
| Interactive Keyboard | `interactive-keyboard` | `kbd` | covered |
| Typing Keyboard | `typing-keyboard` | isometric 3D scene | skip |
| Solar System | `solar-system` | 3D scene | skip |
| Interactive Particles | `interactive-particles` | canvas particles | skip |
| Music Player | `music-player` | composition: `ticker` + `slider` + `progress` | block |
| Verse Cards | `verse-cards` | `deckfan` — a deck fanning out of its trigger | backlog |
| Circular Gallery | `circular-gallery` | `carousel` handles drag and snap; the 3D ring needs `coverflow`'s geometry | partial |
| 3D Books Showcase | `books-showcase` | 3D scene | skip |

### Layout & Cards (12)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Agent Bento Grid | `agent-bento-grid` | grid block from `lift` + `cellglide` | block |
| Expandable Bento Grid | `expandable-bento-grid` | `elasticstack` panels in a grid | block |
| Staggered Grid | `staggered-grid` | `reveal` with a stagger | block |
| Image Scatter | `image-scatter` | `scattersettle` — scroll-scattered photos settling into a grid | backlog |
| Glow Border Card | `glow-border-card` | `modal` traces a border once; a continuously travelling border is a new option | partial |
| Testimonials Card | `testimonials-card` | `quotefade` | covered |
| Highlight Grid | `highlight-grid` | `cellglide` — this pass | BUILT |
| Developer Service Bento | `research-bento-grid` | composition | block |
| Team Reveal Grid | `team-reveal-grid` | `reveal` + `avatar` | covered |
| Pricing Section | `pricing-section` | `segment` (billing switch) + `countup` (rolling prices) + `lift` | block |
| Pricing Tiers | `pricing-tiers` | static layout with `lift` | block |
| Why Us Bento Grid | `why-us-bento` | composition | block |

### Tooltip & Marquee (9)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Cursor Card | `cursor-card` | `cursorcard` — a preview that follows the cursor over a link | backlog |
| Elastic Stack | `elastic-stack` | `elasticstack` — this pass | BUILT |
| Logo Slider | `logo-slider` | `marquee` | covered |
| Stacked Logos | `stacked-logos` | static overlap; `avatar` stack does the same for people | covered |
| Masked Avatars | `masked-avatars` | `avatar` group | covered |
| Image Reveal List | `image-reveal-list` | `hoverpreview` — rows that reveal an image on hover | backlog |
| FAQ Accordion | `faq-accordion` | `accordion` | covered |
| Shared Tooltip Avatars | `shared-tooltip-avatars` | `sharedtooltip` — one tooltip sliding between avatars | backlog |
| Magnetic Spotlight Marquee | `magnetic-spotlight-marquee` | `marquee` + `glowfollow` composed | partial |

### Loaders (1)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Kinetic Text Loader | `kinetic-text-loader` | `kinetictext` — typography as the loader | backlog |

### Navbar & Docs (8)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Glass Dock | `glass-dock` | `dock` | covered |
| Spotlight Navbar | `spotlight-navbar` | `glowfollow` — this pass | BUILT |
| Notch Navbar | `notch-navbar` | static shape, no motion | skip |
| Mega Menu Navbar | `mega-menu-navbar` | `menubar` + `drawer` + `reveal` | block |
| Gooey Search | `gooey-search` | `gooeymorph` — a blob that morphs into a search field | backlog |
| Animated Footer | `animated-footer` | `reveal` + `cursortrail` + parallax | block |
| Awwwards Nav | `awwwards-nav` | `tabbar` expanding into `drawer` | block |
| Search Modal | `search-modal` | `command` | covered |

### Collections (3)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Line Hover Link | `line-hover-link` | `linkunderline` | covered |
| Folder Preview | `folder-preview` | `cursorcard` (folder open on hover) | backlog |
| Animated Tooltip | `animated-tooltip` | `tooltip` / `toggletip` | covered |

### Backgrounds (8)

| Component | Slug | TraceLoop answer | Verdict |
|---|---|---|---|
| Wave Grid | `wave-grid-background` | `wavegrid` — CSS grid lines with a travelling wave | backlog |
| Aurora Hero | `aurora-hero` | `aurora` — drifting blurred gradients | backlog |
| Fluid Morph Background | `fluid-morph-bg` | shader | skip |
| Twisting Ribbon | `twisting-ribbon` | shader | skip |
| Animated Rays | `animated-rays` | `rays` — rotating conic gradient | backlog |
| Perspective Grid | `perspective-grid` | `gridplane` — a horizon grid in CSS 3D | backlog |
| Light Lines | `light-lines` | `lightlines` — travelling vertical lines | backlog |
| Liquid Ocean | `liquid-ocean` | shader | skip |
