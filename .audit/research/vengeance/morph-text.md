[Vengeance UI](/)

Search documentation...`⌘ K`

Search documentation
--------------------

Search pages, components, blocks, and snippets.

[Templates](/templates)[Docs](/docs/install-nextjs)[Sponsors](/sponsors)

[...](https://github.com/Ashutoshx7/VengenceUI)

Follow for updates

[X @Ashutosh\_7x7](https://x.com/Ashutosh_7x7)

Installation

[Install Next.js](/docs/install-nextjs)

[Install Tailwind CSS](/docs/install-tailwind)

[Theming](/docs/theming)

[Add utilities](/docs/add-utilities)

[CLI](/docs/cli)

Buttons

[Liquid ButtonNew](/components/liquid-button)

[Animated Button](/components/my-animated-button)

[Candy Button](/components/candy-button)

[Pop Button](/components/pop-button)

[Generate Button](/components/generate-button)

[Radial Glow Button](/components/radial-glow-button)

[Social Flip Button](/components/social-flip-button)

[Liquid Metal](/components/liquid-metal)

[Creepy Button](/components/creepy-button)

[Corner Button](/components/corner-button)

Text & Motion

[Animated Number](/components/animated-number)

[Stats CounterNew](/components/stats-counter)

[Flip Text](/components/flip-text)

[Flip Fade Text](/components/flip-fade-text)

[Liquid Text](/components/liquid-text)

[Morph Text](/components/morph-text)

[ASCII Glitch Ripple](/components/ascii-glitch-ripple)

[Stagger Text](/components/stagger-text)

[Gooey Text RevealNew](/components/gooey-text-reveal)

Interactive

[Image Collage](/components/image-collage)

[Interactive Book](/components/interactive-book)

[Share SheetNew](/components/share-sheet)

[Tap RevealNew](/components/tap-reveal)

[Model Viewer](/components/model-viewer)

[Image Trail](/components/image-trail)

[Perspective Carousel](/components/perspective-carousel)

[Cylinder Carousel](/components/cylinder-carousel)

[Diagonal Carousel](/components/diagonal-carousel)

[Ripple Displacement Slider](/components/ripple-displacement-slider)

[Scroll Dissolve Reveal](/components/scroll-dissolve-reveal)

[Pixelated Image Trail](/components/pixelated-image-trail)

[Interactive Keyboard](/components/interactive-keyboard)

[Typing Keyboard](/components/typing-keyboard)

[Solar System](/components/solar-system)

[Interactive Particles](/components/interactive-particles)

[Music PlayerNew](/components/music-player)

[Verse CardsNew](/components/verse-cards)

[Circular GalleryNew](/components/circular-gallery)

[3D Books ShowcaseNew](/components/books-showcase)

Layout & Cards

[Agent Bento Grid](/components/agent-bento-grid)

[Expandable Bento Grid](/components/expandable-bento-grid)

[Staggered Grid](/components/staggered-grid)

[Image Scatter](/components/image-scatter)

[Glow Border Card](/components/glow-border-card)

[Testimonials Card](/components/testimonials-card)

[Highlight GridNew](/components/highlight-grid)

[Developer Service BentoNew](/components/research-bento-grid)

[Team Reveal GridNew](/components/team-reveal-grid)

[Pricing SectionNew](/components/pricing-section)

[Pricing TiersNew](/components/pricing-tiers)

[Why Us Bento GridNew](/components/why-us-bento)

Tooltip & Marquee

[Cursor Card](/components/cursor-card)

[Elastic Stack](/components/elastic-stack)

[Logo Slider](/components/logo-slider)

[Stacked Logos](/components/stacked-logos)

[Masked Avatars](/components/masked-avatars)

[Image Reveal List](/components/image-reveal-list)

[FAQ Accordion](/components/faq-accordion)

[Shared Tooltip Avatars](/components/shared-tooltip-avatars)

[Magnetic Spotlight Marquee](/components/magnetic-spotlight-marquee)

Loaders

[Kinetic Text Loader](/components/kinetic-text-loader)

Navbar & Docs

[Glass Dock](/components/glass-dock)

[Spotlight Navbar](/components/spotlight-navbar)

[Notch Navbar](/components/notch-navbar)

[Mega Menu NavbarNew](/components/mega-menu-navbar)

[Gooey Search](/components/gooey-search)

[Animated Footer](/components/animated-footer)

[Awwwards NavNew](/components/awwwards-nav)

[Search ModalNew](/components/search-modal)

Collections

[Line Hover Link](/components/line-hover-link)

[Folder Preview](/components/folder-preview)

[Animated Tooltip](/components/animated-tooltip)

Backgrounds

[Wave Grid](/components/wave-grid-background)

[Aurora Hero](/components/aurora-hero)

[Fluid Morph Background](/components/fluid-morph-bg)

[Twisting Ribbon](/components/twisting-ribbon)

[Animated Rays](/components/animated-rays)

[Perspective Grid](/components/perspective-grid)

[Light Lines](/components/light-lines)

[Liquid Ocean](/components/liquid-ocean)

Loading component…

On this page

* [Overview](#overview)
* [Preview](#preview)
* [Installation](#installation)
* [Usage](#usage)
* [Props](#props)

Loading component…

Components /Morph Text

Morph Text
==========

Blur-morph word rotation effect

PreviewCode

npx shadcn@latest add https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/morph-text.jsonCopy

Preparing preview…

Loading source code…

Installation
------------

CLIManual

Run the following command

npmpnpmbunyarn

Copy

`npx shadcn@latest add https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/morph-text.json`

Usage
-----

code

```
1import { MorphText } from "@/components/ui/morph-text"



2



3// Default — cycles CREATE / DESIGN / DEVELOP



4export function MyHero() {



5  return (



6    <MorphText subtext="The Art of Code" />



7  )



8}



9



10// Custom words and interval



11export function CustomMorph() {



12  return (



13    <MorphText



14      words={["INNOVATE", "BUILD", "SHIP"]}



15      interval={2500}



16      subtext="Move fast. Break things."



17      fontSize="clamp(2rem, 10vw, 8rem)"



18    />



19  )



20}
```

Props
-----

| Prop Name | Type | Default | Description |
| --- | --- | --- | --- |
| words | `string[]` | `["CREATE", "DESIGN", "DEVELOP"]` | Array of words or phrases to cycle through. |
| interval | `number` | `3000` | Duration in ms each word is shown before transitioning. |
| subtext | `string` | `-` | Optional subtext rendered beneath the morphing word. |
| fontSize | `string` | `"clamp(3rem, 15vw, 10rem)"` | CSS font-size value for the morphing text. |
| fontFamily | `string` | `"Space Grotesk", sans-serif` | Font family applied to both the morph text and subtext. |
| className | `string` | `-` | Extra classes on the root wrapper. |
| textClassName | `string` | `-` | Extra classes on the morphing text container. |
| subtextClassName | `string` | `-` | Extra classes on the subtext element. |