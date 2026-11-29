"""research_vengeance.py — the complete Vengeance UI inventory, via Scrapling.

`scrapling extract` is fine for one page; for 80 it is a process per page, so this
script uses the same library's Fetcher directly. Inventory only: names, families,
one-line descriptions and prop names. No source code is copied anywhere.
"""
import io
import json
import os
import re
import time

from scrapling.fetchers import Fetcher

BASE = "https://www.vengenceui.com"
OUT = ".audit/research/vengeance"
os.makedirs(OUT, exist_ok=True)


def text_of(node):
    if node is None:
        return ""
    try:
        return re.sub(r"\s+", " ", node.get_all_text(ignore_tags=("script", "style"))).strip()
    except Exception:
        return ""


def slug_of(href):
    m = re.search(r"/components/([a-z0-9-]+)", href or "")
    return m.group(1) if m else None


def family_of(page_text):
    m = re.search(r"Components /([A-Za-z &]+)/", page_text)
    return m.group(1).strip() if m else ""


def main():
    catalogue = Fetcher.get(BASE + "/components", timeout=40)
    slugs = []
    for a in catalogue.css("a[href*='/components/']"):
        s = slug_of(a.attrib.get("href", ""))
        if s and s not in slugs:
            slugs.append(s)
    print("catalogue slugs:", len(slugs))

    records = []
    for i, slug in enumerate(slugs, 1):
        rec = {"slug": slug, "ok": False}
        try:
            page = Fetcher.get(BASE + "/components/" + slug, timeout=40)
            body = text_of(page)
            h1s = page.css("h1")
            h1 = text_of(h1s[0]) if h1s else ""
            # the one-line description sits directly under the h1
            desc = ""
            idx = body.find(h1) if h1 else -1
            if idx >= 0:
                tail = body[idx + len(h1): idx + len(h1) + 220]
                desc = tail.split("Preview")[0].strip(" .")
            props = []
            for row in page.css("table tr td:first-child, table tr th:first-child"):
                name = text_of(row)
                if name and name.lower() not in ("prop", "name", "property") and len(name) < 30:
                    props.append(name)
            headings = [text_of(h) for h in page.css("h2, h3")]
            rec.update({
                "ok": True,
                "name": h1 or slug.replace("-", " ").title(),
                "family": family_of(body),
                "description": desc,
                "props": props[:14],
                "headings": [h for h in headings if h and len(h) < 60][:14],
            })
        except Exception as exc:  # a dead slug is data, not a crash
            rec["error"] = type(exc).__name__ + ": " + str(exc)[:90]
        records.append(rec)
        print("%2d/%d %-28s %s" % (i, len(slugs), slug, "ok" if rec["ok"] else "FAIL"))
        time.sleep(0.4)

    path = os.path.join(OUT, "inventory.json")
    io.open(path, "w", encoding="utf-8").write(json.dumps(records, indent=1, ensure_ascii=False))
    ok = sum(1 for r in records if r["ok"])
    print("wrote %s — %d/%d ok" % (path, ok, len(records)))


if __name__ == "__main__":
    main()
