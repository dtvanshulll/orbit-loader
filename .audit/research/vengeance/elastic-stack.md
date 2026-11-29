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

Components /Elastic Stack

Elastic Stack
=============

Horizontal expanding staggered stack

PreviewCode

npx shadcn@latest add https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/elastic-stack.jsonCopy

Preparing preview…

Loading source code…

Installation
------------

CLIManual

Run the following command

npmpnpmbunyarn

Copy

`npx shadcn@latest add https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/elastic-stack.json`

Usage
-----

code

```
1import { ElasticStack } from "@/components/ui/elastic-stack"



2



3export function ElasticStackDemo() {



4  const items = [



5    { id: "1", name: "Felix", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix" },



6    { id: "2", name: "Aneka", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Aneka" },



7    { id: "3", name: "Oliver", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver" },



8    { id: "4", name: "Zoe", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Zoe" },



9    { id: "5", name: "Leo", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Leo" },



10    { id: "6", name: "Mia", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Mia" },



11    { id: "7", name: "Noah", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Noah" },



12    { id: "8", name: "Ava", image: "https://api.dicebear.com/7.x/adventurer/svg?seed=Ava" },



13  ];



14



15  return (



16    <ElasticStack



17      items={items}



18      itemSize={70}



19      overlap={35}



20      pushForce={15}



21    />



22  )



23}
```

Props
-----

| Prop Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | `ElasticStackItem[]` | `-` | Array of items with id, image, and optional name. |
| itemSize | `number` | `70` | The base width and height of each item in pixels. |
| overlap | `number` | `30` | The negative margin used to overlap items in pixels. |
| pushForce | `number` | `15` | The multiplier defining how far sibling items are pushed on hover. |
| className | `string` | `-` | Additional CSS classes for the container. |