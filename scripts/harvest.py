/*!
 * harvest.py — the template-harvest pipeline, as one runnable harness.
 *
 *   python scripts/harvest.py licences          # verify every seed's licence
 *   python scripts/harvest.py fetch             # shallow-clone the MIT ones
 *   python scripts/harvest.py inventory         # page + component inventory
 *   python scripts/harvest.py all               # the three, in order
 *
 * Everything lands under .tmp/template-harvest/ (gitignored): licences.tsv,
 * repositories/<repo>/ and inventory.json. Nothing from here is ever committed.
 *
 * The licence verdict comes from the repository's own LICENSE file fetched at
 * HEAD — never from GitHub's badge. A popular repository with no licence file
 * is recorded as NONE and rejected, which is the whole point of the step.
 */
#!/usr/bin/env python3
import json
import os
import re
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(ROOT, ".tmp", "template-harvest")
SEEDS = os.path.join(WORK, "seeds.txt")
LIC = os.path.join(WORK, "metadata")
REPOS = os.path.join(WORK, "repositories")

LIC_FILES = ["LICENSE", "LICENSE.md", "LICENSE.txt", "LICENCE", "LICENCE.md",
             "COPYING", "LICENSE-MIT", "LICENSE.rst"]

MARKS = [
    ("MIT", "mit license"),
    ("APACHE-2.0", "apache license"),
    ("GPL-3.0", "general public license"),
    ("GPL-2.0", "gpl 2"),
    ("AGPL-3.0", "affero general public license"),
    ("LGPL", "lesser general public license"),
    ("BSD-3", "bsd 3-clause"),
    ("BSD-2", "bsd 2-clause"),
    ("BSL-1.1", "business source license"),
    ("MPL-2.0", "mozilla public license"),
    ("CC-BY", "creative commons attribution"),
    ("CC0", "cc0 1.0 universal"),
    ("UNLICENSE", "the unlicense"),
    ("PROPRIETARY", "all rights reserved"),
]

# Framework-sized repositories: useful to inventory, wasteful to clone whole.
MAX_CLONE_KB = 150000  # 150 MB


def log(msg):
    print(msg, flush=True)


def read_seeds():
    with open(SEEDS, encoding="utf-8") as fh:
        return [line.strip() for line in fh if line.strip() and not line.startswith("#")]


def http(url, timeout=15):
    req = urllib.request.Request(url, headers={"User-Agent": "traceloop-harvest/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def classify(text):
    head = text[:600].lower()
    for name, mark in MARKS:
        if mark in head:
            return name
    if "permission is hereby granted" in head:
        return "MIT"
    return "OTHER"


def fetch_licence(repo):
    """Return (file, verdict, size_kb) for one repository."""
    size = None
    try:
        meta = json.loads(http("https://api.github.com/repos/" + repo, 12))
        size = int(meta.get("size", 0))
    except Exception:
        pass
    for name in LIC_FILES:
        url = "https://raw.githubusercontent.com/%s/HEAD/%s" % (repo, name)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "traceloop-harvest/1.0"})
            with urllib.request.urlopen(req, timeout=12) as r:
                if r.status == 200:
                    text = r.read().decode("utf-8", "replace")
                    if "404: Not Found" not in text[:40]:
                        return name, classify(text), size
        except Exception:
            continue
    return None, "NONE", size


def cmd_licences(argv):
    os.makedirs(LIC, exist_ok=True)
    repos = read_seeds()
    log("licence audit: %d repositories" % len(repos))
    rows = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        for repo, (fname, verdict, size) in zip(repos, pool.map(fetch_licence, repos)):
            rows.append((repo, fname or "-", verdict, size if size is not None else -1))
            log("  %-46s %-12s %s" % (repo, verdict, fname or "no file"))
    out = os.path.join(LIC, "licences.tsv")
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("repo\tlicence_file\tverdict\tsize_kb\n")
        for r in rows:
            fh.write("%s\t%s\t%s\t%s\n" % r)
    mit = [r[0] for r in rows if r[2] == "MIT"]
    log("\nverdicts: %d MIT, %d other, %d none -> %s" % (
        sum(1 for r in rows if r[2] == "MIT"),
        sum(1 for r in rows if r[2] not in ("MIT", "NONE")),
        sum(1 for r in rows if r[2] == "NONE"),
        out))
    with open(os.path.join(LIC, "mit.txt"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(mit) + "\n")
    return 0


def cmd_fetch(argv):
    mit_path = os.path.join(LIC, "mit.txt")
    if not os.path.exists(mit_path):
        log("no licences.tsv yet — run `licences` first")
        return 1
    with open(mit_path, encoding="utf-8") as fh:
        repos = [l.strip() for l in fh if l.strip()]
    os.makedirs(REPOS, exist_ok=True)
    ok, skipped, failed = [], [], []
    for repo in repos:
        dest = os.path.join(REPOS, repo.replace("/", "__"))
        if os.path.isdir(dest):
            skipped.append(repo)
            log("  %-46s already cloned" % repo)
            continue
        # size gate first: a framework monorepo is inventory via its tree, not
        # worth a 400 MB checkout
        try:
            meta = json.loads(http("https://api.github.com/repos/" + repo, 12))
            size = int(meta.get("size", 0))
        except Exception:
            size = -1
        if size > MAX_CLONE_KB:
            skipped.append(repo)
            log("  %-46s SKIP (%.0f MB)" % (repo, size / 1024))
            continue
        log("  %-46s cloning…" % repo)
        try:
            subprocess.run(
                ["git", "clone", "-q", "--depth", "1",
                 "https://github.com/%s.git" % repo, dest],
                check=True, timeout=420,
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            ok.append(repo)
        except Exception as e:
            failed.append(repo)
            log("    failed: %s" % e)
    log("\nfetched %d, skipped %d (present or oversized), failed %d" % (
        len(ok), len(skipped), len(failed)))
    with open(os.path.join(LIC, "fetch-report.txt"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("fetched:\n" + "\n".join(ok) +
                 "\n\nskipped:\n" + "\n".join(skipped) +
                 "\n\nfailed:\n" + "\n".join(failed) + "\n")
    return 0


TAG_RE = re.compile(r'<(section|header|main|article|aside|table|form|nav|ul|ol|h[1-4])[^>]*class="([^"]{0,60})"')
HEAD_RE = re.compile(r'<h([1-3])[^>]*>(.*?)</h\1>', re.S)


def skeleton(html_text, cap=10):
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", html_text, flags=re.S)
    seen, out = set(), []
    for tag, cls in TAG_RE.findall(text):
        key = (tag, cls.split()[0] if cls else "")
        if key in seen:
            continue
        seen.add(key)
        out.append("%s.%s" % (tag, key[1] or "-"))
        if len(out) >= cap:
            break
    heads = []
    for level, inner in HEAD_RE.findall(text)[:6]:
        t = re.sub(r"<[^>]+>", "", inner).strip()
        if t:
            heads.append("h%s:%s" % (level, t[:44]))
    return out, heads


def cmd_inventory(argv):
    repos = sorted(d for d in os.listdir(REPOS) if os.path.isdir(os.path.join(REPOS, d)))
    lic = {}
    lic_path = os.path.join(LIC, "licences.tsv")
    if os.path.exists(lic_path):
        with open(lic_path, encoding="utf-8") as fh:
            next(fh)
            for line in fh:
                parts = line.rstrip("\n").split("\t")
                lic[parts[0].replace("/", "__")] = parts[2]
    inventory = {}
    for repo_dir in repos:
        repo = repo_dir.replace("__", "/")
        counts, pages, skeletons = {}, [], {}
        for dp, dn, fn in os.walk(os.path.join(REPOS, repo_dir)):
            dn[:] = [d for d in dn if d not in (".git", "node_modules", ".next", "dist", "build", "vendor")]
            for f in fn:
                ext = os.path.splitext(f)[1].lower()
                counts[ext] = counts.get(ext, 0) + 1
                if ext == ".html" and len(pages) < 400:
                    pages.append(os.path.relpath(os.path.join(dp, f), os.path.join(REPOS, repo_dir)).replace("\\", "/"))
        pages.sort()
        # skeletons for a spread of pages, not only the first ones alphabetically
        step = max(1, len(pages) // 8)
        for p in pages[::step][:8]:
            try:
                with open(os.path.join(REPOS, repo_dir, p), encoding="utf-8", errors="ignore") as fh:
                    sk, heads = skeleton(fh.read())
                if sk:
                    skeletons[p] = {"structure": sk, "headings": heads}
            except Exception:
                continue
        inventory[repo] = {
            "licence": lic.get(repo_dir, "?"),
            "files": dict(sorted(counts.items(), key=lambda kv: -kv[1])[:8]),
            "html_pages": len(pages),
            "page_names": [os.path.basename(p) for p in pages[:200]],
            "skeletons": skeletons,
        }
        log("  %-46s %4d pages  %s" % (repo, len(pages), inventory[repo]["files"]))
    out = os.path.join(LIC, "inventory.json")
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(inventory, fh, indent=1, ensure_ascii=True)
    total_pages = sum(v["html_pages"] for v in inventory.values())
    log("\ninventory: %d repositories, %d html pages -> %s" % (len(inventory), total_pages, out))
    return 0


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "all"
    if cmd in ("licences", "all"):
        rc = cmd_licences(argv)
        if rc or cmd == "licences":
            return rc
    if cmd in ("fetch", "all"):
        rc = cmd_fetch(argv)
        if rc or cmd == "fetch":
            return rc
    if cmd in ("inventory", "all"):
        return cmd_inventory(argv)
    log("usage: harvest.py licences|fetch|inventory|all")
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
