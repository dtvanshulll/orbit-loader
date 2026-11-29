"""
shadcn/ui inventory pass — every component page, not just the index.

shadcn/ui is the reference implementation most of the ecosystem copies, so a
complete inventory of its component set is the cheapest way to find what a
component library is still missing. Strictly inventory: we record *names,
descriptions and section headings*, never implementation code.

Usage:
    python scripts/research_shadcn.py discover     # enumerate component slugs
    python scripts/research_shadcn.py all          # discover + fetch every page
    python scripts/research_shadcn.py fetch retry  # re-fetch pages that failed
"""

import json
import os
import re
import sys
import time

from scrapling.fetchers import Fetcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, ".audit", "research", "shadcn")
BASE = "https://ui.shadcn.com"
INDEX = BASE + "/docs/components"
DELAY = 0.6          # seconds between requests — be a polite guest


def clean(text):
    return re.sub(r"\s+", " ", text or "").strip()


def get(url, tries=2):
    last = None
    for attempt in range(tries):
        try:
            page = Fetcher.get(url)
            status = getattr(page, "status", None)
            if status in (200, None) or (isinstance(status, int) and status < 400):
                return page
            last = "status %s" % status
        except Exception as exc:                  # noqa: BLE001 - report, never crash
            last = str(exc)[:200]
        time.sleep(1.2 * (attempt + 1))
    raise RuntimeError(last or "fetch failed")


def texts(page, selector, limit=200):
    out = []
    try:
        for node in page.css(selector):
            t = clean(node.get_all_text())
            if t and len(t) < 160:
                out.append(t)
            if len(out) >= limit:
                break
    except Exception:                             # noqa: BLE001
        pass
    return out


def discover():
    page = get(INDEX)
    slugs = []
    try:
        for a in page.css("a[href]"):
            href = a.attrib.get("href", "")
            # The docs ship three flavors of the same set (default, base/,
            # aria/). One page per component name is enough for an inventory.
            m = re.match(r"^/docs/components/(?:base/|aria/)?([a-z0-9-]+)/?$", href)
            if m and m.group(1) not in slugs and m.group(1) not in ("base", "aria"):
                slugs.append(m.group(1))
    except Exception:                             # noqa: BLE001
        pass
    slugs.sort()
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "_slugs.json"), "w", encoding="utf-8") as fh:
        json.dump(slugs, fh, indent=1)
    print("discovered %d component pages" % len(slugs))
    return slugs


def fetch_one(slug):
    url = "%s/docs/components/%s" % (BASE, slug)
    page = get(url)
    body = getattr(page, "body", "") or ""
    record = {
        "slug": slug,
        "url": url,
        "ok": True,
        "title": "",
        "description": "",
        "headings": texts(page, "h2, h3"),
        "subcomponents": [],
        "examples": [],
        "bytes": len(body),
    }
    h1 = texts(page, "h1")
    record["title"] = h1[0] if h1 else slug.replace("-", " ").title()
    # the lede: the first paragraph under the title
    try:
        for p in page.css("p"):
            t = clean(p.get_all_text())
            if len(t) > 40:
                record["description"] = t[:300]
                break
    except Exception:                             # noqa: BLE001
        pass
    # examples are linked as /docs/components/<slug>/<example>
    try:
        for a in page.css("a[href]"):
            href = a.attrib.get("href", "")
            m = re.match(r"^/docs/components/%s/([a-z0-9-]+)/?$" % re.escape(slug), href)
            if m and m.group(1) not in record["examples"]:
                record["examples"].append(m.group(1))
    except Exception:                             # noqa: BLE001
        pass
    # sub-component names appear as Headings like "Dialog", "DialogTrigger"
    seen = set()
    for h in record["headings"]:
        name = h.split(" ")[0]
        if re.match(r"^[A-Z][A-Za-z0-9]+$", name) and name not in seen:
            seen.add(name)
            record["subcomponents"].append(name)
    return record


def load_slugs():
    path = os.path.join(OUT, "_slugs.json")
    if not os.path.exists(path):
        return discover()
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def all_pages(only_missing=False):
    os.makedirs(OUT, exist_ok=True)
    slugs = load_slugs()
    done = 0
    for slug in slugs:
        path = os.path.join(OUT, slug + ".json")
        if only_missing and os.path.exists(path):
            with open(path, encoding="utf-8") as fh:
                if json.load(fh).get("ok"):
                    continue
        try:
            record = fetch_one(slug)
        except Exception as exc:                  # noqa: BLE001
            record = {"slug": slug, "ok": False, "error": str(exc)[:200]}
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(record, fh, indent=1)
        done += 1
        flag = "OK  " if record.get("ok") else "FAIL"
        print("%s %-22s %s" % (flag, slug, record.get("description", "")[:70]))
        time.sleep(DELAY)
    print("\nfetched %d pages into %s" % (done, OUT))


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "all"
    if cmd == "discover":
        discover()
    elif cmd == "fetch":
        all_pages(only_missing=True)
    else:
        discover()
        all_pages()


if __name__ == "__main__":
    main(sys.argv)
