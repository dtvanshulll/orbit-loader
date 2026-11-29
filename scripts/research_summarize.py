"""
Summarise the scraped sources: pull the component-ish names out of headings
and link labels, dedupe, and print per-source inventories so the research
tracker can be written from facts rather than memory.
"""

import json
import os
import re
from collections import Counter, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, ".audit", "research")

NOISE = re.compile(
    r"^(home|docs?|documentation|blog|pricing|login|sign ?in|sign ?up|get started|"
    r"components?|template|templates|examples?|showcase|changelog|about|contact|"
    r"careers?|github|twitter|discord|menu|search|next|previous|back|skip|"
    r"cookie|privacy|terms|newsletter|subscribe|sponsor|submit|all|new|popular|"
    r"see all|view all|load more|read more|learn more|community|resources|"
    r"accordion|.*\bcollection\b.*)$",
    re.I,
)
GOOD = re.compile(r"^[A-Za-z][\w' \-/&+().]{1,42}$")


def load_batches():
    out = []
    for fn in sorted(os.listdir(RES)):
        if not fn.startswith("batch-"):
            continue
        with open(os.path.join(RES, fn), encoding="utf-8") as fh:
            out.extend(json.load(fh))
    return out


def labels(rec):
    seen = OrderedDict()
    for h in rec.get("headings", []):
        seen.setdefault(h, "heading")
    for ln in rec.get("links", []):
        lab = ln["label"]
        if len(lab) > 2:
            seen.setdefault(lab, "link")
    return list(seen)


def main():
    sources = load_batches()
    ok = [s for s in sources if s.get("ok")]
    bad = [s for s in sources if not s.get("ok")]
    print(f"sources attempted: {len(sources)}  ok: {len(ok)}  skipped: {len(bad)}")
    for s in bad:
        print(f"  SKIP {s['name']} ({s.get('status')}) {s['url']}")
    print()

    all_items = Counter()
    for s in ok:
        items = []
        for lab in labels(s):
            base = lab.split(" — ")[0].split(" – ")[0].strip()
            if not GOOD.match(base) or NOISE.match(base):
                continue
            items.append(base)
            all_items[base.lower()] += 1
        uniq = list(OrderedDict.fromkeys(items))
        print(f"### {s['name']} — {len(uniq)} named items")
        print("   " + ", ".join(uniq[:60]))
        print()

    print("== names that appear in 3+ sources (ecosystem consensus) ==")
    for name, n in all_items.most_common():
        if n >= 3:
            print(f"  {n:>2}x  {name}")


if __name__ == "__main__":
    main()
