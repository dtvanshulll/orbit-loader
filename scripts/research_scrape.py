"""
Phase 33 research scraper — inventory pass.

Fetches a source URL, extracts the page text and its links, and writes one
JSON file per source into .audit/research/. Strictly inventory: we collect
*what exists* (component names, section headings, described behaviours) and
never copy implementation code into the library.

Usage:
    python scripts/research_scrape.py batches/1
"""

import json
import os
import re
import sys
import time

from scrapling.fetchers import Fetcher, StealthyFetcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, ".audit", "research")


def clean(text):
    text = re.sub(r"\s+", " ", text or "")
    return text.strip()


def scrape(name, url, dynamic=False):
    """Return a dict describing one source, or a skip record."""
    fetcher = StealthyFetcher if dynamic else Fetcher
    t0 = time.time()
    try:
        page = fetcher.fetch(url, headless=True, network_idle=True) if dynamic else fetcher.get(url)
    except Exception as exc:                       # noqa: BLE001 - report, never crash a batch
        return {"name": name, "url": url, "ok": False, "error": str(exc)[:300]}

    status = getattr(page, "status", None)
    body = getattr(page, "body", "") or ""
    text = ""
    headings = []
    links = []
    try:
        text = clean(page.get_all_text(ignore_tags=("script", "style")))
    except Exception:                              # noqa: BLE001
        text = clean(re.sub(r"<[^>]+>", " ", body))[:20000]
    try:
        for h in page.css("h1, h2, h3"):
            t = clean(h.get_all_text())
            if t and len(t) < 90:
                headings.append(t)
    except Exception:                              # noqa: BLE001
        pass
    try:
        for a in page.css("a[href]"):
            href = a.attrib.get("href", "")
            label = clean(a.get_all_text())
            if href.startswith("/"):
                href = url.rstrip("/") + href
            if href.startswith("http") and label:
                links.append({"href": href, "label": label[:70]})
    except Exception:                              # noqa: BLE001
        pass

    # de-duplicate headings and links, keep order
    seen = set()
    uniq_headings = [h for h in headings if not (h.lower() in seen or seen.add(h.lower()))]
    seen_links = set()
    uniq_links = [l for l in links if not (l["href"] in seen_links or seen_links.add(l["href"]))]

    return {
        "name": name,
        "url": url,
        "ok": status in (200, None) or (isinstance(status, int) and status < 400),
        "status": status,
        "bytes": len(body),
        "seconds": round(time.time() - t0, 1),
        "headings": uniq_headings[:120],
        "links": uniq_links[:150],
        "text": text[:24000],
    }


BATCHES = {
    "1": [  # animated component libraries
        ("React Bits", "https://reactbits.dev/"),
        ("Magic UI", "https://magicui.design/docs/components"),
        ("Aceternity UI", "https://ui.aceternity.com/components"),
        ("Motion Primitives", "https://motion-primitives.com/docs"),
        ("Animate UI", "https://animate-ui.com/docs/components"),
        ("Animata", "https://animata.design/docs"),
        ("Hover.dev", "https://www.hover.dev/components"),
        ("Cult UI", "https://www.cult-ui.com/"),
        ("Eldora UI", "https://www.eldoraui.site/"),
        ("Kokonut UI", "https://kokonutui.com/docs/components"),
        ("SmoothUI", "https://smoothui.dev/"),
        ("uiverse", "https://uiverse.io/"),
        ("Animista", "https://animista.net/play/basic"),
        ("Animate.css", "https://animate.style/"),
        ("Motion", "https://motion.dev/docs"),
        ("GSAP", "https://gsap.com/docs/v3/"),
    ],
    "2": [  # component systems
        ("shadcn/ui", "https://ui.shadcn.com/docs/components"),
        ("Radix UI", "https://www.radix-ui.com/primitives/docs/overview/introduction"),
        ("Base UI", "https://base-ui.com/react/overview/quick-start"),
        ("Ark UI", "https://ark-ui.com/docs/overview/introduction"),
        ("Headless UI", "https://headlessui.com/"),
        ("HeroUI", "https://www.heroui.com/docs/components"),
        ("Mantine", "https://mantine.dev/core/package/"),
        ("MUI", "https://mui.com/material-ui/all-components/"),
        ("Chakra UI", "https://chakra-ui.com/docs/components/concepts/overview"),
        ("Ant Design", "https://ant.design/components/overview/"),
        ("DaisyUI", "https://daisyui.com/components/"),
        ("Flowbite", "https://flowbite.com/docs/components/accordion/"),
        ("Tremor", "https://tremor.so/docs/components"),
        ("Origin UI", "https://originui.com/"),
        ("21st.dev", "https://21st.dev/community/components"),
        ("shadcnblocks", "https://www.shadcnblocks.com/"),
    ],
    "3": [  # blocks, layouts, creative UI
        ("Framer", "https://www.framer.com/features/animations/"),
        ("Webflow", "https://webflow.com/interactions-animations"),
        ("Land-book", "https://land-book.com/"),
        ("Awwwards", "https://www.awwwards.com/websites/animation/"),
        ("Godly", "https://godly.website/"),
        ("Dribbble", "https://dribbble.com/"),
        ("Mobbin", "https://mobbin.com/browse/ios/apps"),
        ("Page Flows", "https://pageflows.com/"),
        ("Refero", "https://refero.design/"),
        ("SaaSFrame", "https://www.saasframe.io/"),
        ("Collect UI", "https://collectui.com/"),
        ("UI Garage", "https://uigarage.net/"),
        ("Nicelydone", "https://nicelydone.club/"),
        ("One Page Love", "https://onepagelove.com/"),
    ],
    "4": [  # pattern catalogs and the libraries we had not inventoried yet
        ("Component Gallery", "https://component.gallery/components/"),
        ("UI Patterns", "https://ui-patterns.com/patterns"),
        ("Preline UI", "https://preline.co/docs/index.html"),
        ("Float UI", "https://floatui.com/components"),
        ("Meraki UI", "https://merakiui.com/components"),
        ("HyperUI", "https://www.hyperui.dev/"),
        ("Kibo UI", "https://www.kibo-ui.com/components"),
        ("Once UI", "https://once-ui.com/"),
        ("Untitled UI", "https://www.untitledui.com/components/"),
        ("Tailwind UI", "https://tailwindcss.com/plus/ui-blocks"),
        ("Vaul", "https://vaul.emilkowal.ski/"),
        ("Sonner", "https://sonner.emilkowal.ski/"),
        ("cmdk", "https://cmdk.paco.me/"),
        ("TanStack Table", "https://tanstack.com/table/latest/docs/introduction"),
        ("Basecoat", "https://basecoatui.com/components"),
    ],
    "5": [  # the design systems big products actually ship with
        ("GitHub Primer", "https://primer.style/components"),
        ("Shopify Polaris", "https://polaris.shopify.com/components"),
        ("Atlassian DS", "https://atlassian.design/components"),
        ("Carbon IBM", "https://carbondesignsystem.com/components/overview/components/"),
        ("Fluent 2", "https://fluent2.microsoft.design/components/web/react/"),
        ("Material 3", "https://m3.material.io/components"),
        ("GOV.UK DS", "https://design-system.service.gov.uk/components/"),
        ("Geist Vercel", "https://vercel.com/geist/introduction"),
        ("Radix Themes", "https://www.radix-ui.com/themes/docs/components/theme"),
        ("Nuxt UI", "https://ui.nuxt.com/components"),
        ("PrimeVue", "https://primevue.org/"),
        ("Ariakit", "https://ariakit.org/components"),
        ("Park UI", "https://park-ui.com/"),
        ("Base UI docs", "https://base-ui.com/react/components/accordion"),
        ("MDN ARIA roles", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles"),
    ],
    "6": [  # accessibility authorities, native systems, motion engines, data-viz
        ("Inclusive Components", "https://inclusive-components.design/"),
        ("A11y Project", "https://www.a11yproject.com/patterns/"),
        ("WCAG 2.2 Quickref", "https://www.w3.org/WAI/WCAG22/quickref/"),
        ("Apple HIG", "https://developer.apple.com/design/human-interface-guidelines/components"),
        ("Material 2", "https://m2.material.io/components"),
        ("Ionic", "https://ionicframework.com/docs/components"),
        ("React Native Paper", "https://callstack.github.io/react-native-paper/docs/components/ActivityIndicator/"),
        ("Flutter Material", "https://docs.flutter.dev/ui/widgets/material"),
        ("Anime.js", "https://animejs.com/documentation/"),
        ("Rive", "https://rive.app/docs/"),
        ("Lottie", "https://lottiefiles.com/docs/"),
        ("Theatre.js", "https://www.theatrejs.com/docs/latest/"),
        ("Design Tokens spec", "https://tr.designtokens.org/format/"),
        ("Observable Plot", "https://observablehq.com/plot/features/plots"),
        ("Storybook docs", "https://storybook.js.org/docs/writing-docs/autodocs"),
    ],
    "7": [  # engines and platform APIs: the foundations under every motion library
        ("Lenis", "https://lenis.dev/"),
        ("Embla Carousel", "https://www.embla-carousel.com/"),
        ("Floating UI", "https://floating-ui.com/docs/getting-started"),
        ("AutoAnimate", "https://auto-animate.formkit.com/"),
        ("Swup", "https://swup.js.org/getting-started/"),
        ("Barba.js", "https://barba.js.org/docs/getstarted/intro/"),
        ("View Transitions Chrome", "https://developer.chrome.com/docs/web-platform/view-transitions"),
        ("View Transition API MDN", "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API"),
        ("Web Animations API MDN", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API"),
        ("Scroll-driven animations", "https://scroll-driven-animations.style/"),
        ("react-spring", "https://react-spring.dev/docs"),
        ("D3 transition", "https://d3js.org/d3-transition"),
        ("ScrollReveal", "https://scrollrevealjs.org/"),
        ("Locomotive Scroll", "https://scroll.locomotive.ca/docs"),
        ("Shoelace", "https://shoelace.style/"),
        ("Web Awesome", "https://webawesome.com/docs/components/"),
    ],
}


def main(argv):
    os.makedirs(OUT, exist_ok=True)
    batch = argv[1] if len(argv) > 1 else "1"
    targets = BATCHES[batch]
    results = []
    for name, url in targets:
        dynamic = any(k in name for k in ("React Bits", "Magic UI", "Aceternity", "21st.dev",
                                          "Mobbin", "Dribbble", "Awwwards", "Godly", "Refero",
                                          "SaaSFrame", "Kokonut", "Smooth", "Cult", "Eldora",
                                          "Kibo", "Once UI", "Untitled", "Component Gallery",
                                          "Preline", "Float", "Meraki", "HyperUI", "Basecoat",
                                          "Polaris", "Atlassian", "Carbon", "Fluent", "Material",
                                          "Radix Themes", "Nuxt", "PrimeVue", "Ariakit", "Park",
                                          "Ionic", "Flutter", "Material 2", "Apple", "Inclusive",
                                          "Rive", "Lottie", "Theatre", "Observable", "Storybook"))
        rec = scrape(name, url, dynamic=dynamic)
        results.append(rec)
        flag = "OK " if rec.get("ok") else "SKIP"
        print(f"{flag} {name:18s} {rec.get('status')} {rec.get('bytes', 0):>7} b "
              f"{len(rec.get('headings', [])):>3} h {len(rec.get('links', [])):>3} l {rec.get('seconds', 0)}s")
    path = os.path.join(OUT, f"batch-{batch}.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(results, fh, indent=1)
    print(f"\nwrote {path}")


if __name__ == "__main__":
    main(sys.argv)
