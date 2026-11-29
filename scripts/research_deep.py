"""
Phase 33, deep pass: fetch component *detail* pages and public repositories
(READMEs, component source listings) for the sources that looked richest in
the catalog pass. Inventory only — we read for technique, never paste code.
"""

import json
import os
import re
import sys
import time

from scrapling.fetchers import Fetcher, StealthyFetcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, ".audit", "research")

DEEP = [
    # (name, url, dynamic?)
    ("Magic UI — marquee", "https://magicui.design/docs/components/marquee", False),
    ("Magic UI — animated beam", "https://magicui.design/docs/components/animated-beam", False),
    ("Magic UI — text shimmer", "https://magicui.design/docs/components/animated-shiny-text", False),
    ("Magic UI — number ticker", "https://magicui.design/docs/components/number-ticker", False),
    ("Magic UI — dock", "https://magicui.design/docs/components/dock", False),
    ("React Bits — repo", "https://github.com/DavidHDev/react-bits", False),
    ("Motion Primitives — repo", "https://github.com/ibelick/motion-primitives", False),
    ("Magic UI — repo", "https://github.com/magicuidesign/magicui", False),
    ("shadcn/ui — repo", "https://github.com/shadcn-ui/ui", False),
    ("Mantine — pagination", "https://mantine.dev/core/pagination/", False),
    ("Mantine — avatar", "https://mantine.dev/core/avatar/", False),
    ("Radix — avatar", "https://www.radix-ui.com/primitives/docs/components/avatar", False),
    ("HeroUI — avatar", "https://www.heroui.com/docs/components/avatar", False),
    ("Shadcn — carousel", "https://ui.shadcn.com/docs/components/carousel", False),
    ("Embla — carousel engine", "https://www.embla-carousel.com/get-started/", False),
    ("Motion Primitives — tilt", "https://motion-primitives.com/docs/tilt", False),
    ("Motion Primitives — magnetic", "https://motion-primitives.com/docs/magnetic", False),
    ("Motion Primitives — in-view", "https://motion-primitives.com/docs/in-view", False),
    ("Animate UI — page transition", "https://animate-ui.com/docs/components/radix/page-transition", False),
    ("21st.dev — popular", "https://21st.dev/community/components", True),
    ("uiverse — loaders", "https://uiverse.io/loaders", False),
    ("Hover.dev — loaders", "https://www.hover.dev/components/loaders", False),
]


def clean(t):
    return re.sub(r"\s+", " ", t or "").strip()


def snapshot(name, url, dynamic=False):
    t0 = time.time()
    try:
        page = (StealthyFetcher.fetch(url, headless=True, network_idle=True)
                if dynamic else Fetcher.get(url))
    except Exception as exc:                            # noqa: BLE001
        return {"name": name, "url": url, "ok": False, "error": str(exc)[:200]}
    text = ""
    try:
        text = clean(page.get_all_text(ignore_tags=("script", "style")))
    except Exception:                                   # noqa: BLE001
        pass
    code = []
    try:
        for c in page.css("pre, code"):
            t = clean(c.get_all_text())
            if t:
                code.append(t[:900])
    except Exception:                                   # noqa: BLE001
        pass
    return {
        "name": name,
        "url": url,
        "ok": True,
        "status": getattr(page, "status", None),
        "bytes": len(getattr(page, "body", "") or ""),
        "seconds": round(time.time() - t0, 1),
        "text": text[:14000],
        "code": code[:8],
    }


def main(argv):
    start = int(argv[1]) if len(argv) > 1 else 0
    end = int(argv[2]) if len(argv) > 2 else len(DEEP)
    recs = []
    for name, url, dynamic in DEEP[start:end]:
        rec = snapshot(name, url, dynamic)
        recs.append(rec)
        print(("OK  " if rec.get("ok") else "SKIP") + f" {name:34s} {rec.get('bytes', 0):>7}b "
              f"{len(rec.get('code', []))} code  {rec.get('seconds', 0)}s")
    path = os.path.join(OUT, f"deep-{start}-{end}.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(recs, fh, indent=1)
    print("wrote", path)


if __name__ == "__main__":
    main(sys.argv)
