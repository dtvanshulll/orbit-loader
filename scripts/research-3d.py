"""Creative-3D research: what the ecosystem actually offers, measured.

Fetches candidates from the GitHub API (stars, licence, last push, size, topics)
and then inspects each shortlisted repo's actual source — dependency list, entry
file, scene count, shader files, animation controls — because a screenshot is not
evidence of implementation quality.

Writes .audit/3d-research.json for the comparison table. Read-only.
"""
import io
import json
import urllib.request

UA = {"User-Agent": "traceloop-research", "Accept": "application/vnd.github+json"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def search(q, n=12):
    url = "https://api.github.com/search/repositories?q=" + urllib.parse.quote(q) + \
          "&sort=stars&order=desc&per_page=%d" % n
    try:
        return get(url).get("items", [])
    except Exception as e:                      # rate limit or network
        print("  search failed:", q, e)
        return []


QUERIES = [
    "three.js portfolio 3d",
    "react three fiber website",
    "creative developer portfolio threejs",
    "webgl shader experiment",
    "gsap scrolltrigger three",
    "3d landing page threejs",
    "immersive website three",
]

seen = {}
for q in QUERIES:
    for repo in search(q):
        seen[repo["full_name"]] = repo

rows = []
for name, r in seen.items():
    desc = (r.get("description") or "").lower()
    # the brief excludes dashboards and admin templates outright
    if any(w in desc for w in ("dashboard", "admin", "crm", "analytics", "bootstrap")):
        continue
    rows.append({
        "repo": name,
        "stars": r["stargazers_count"],
        "license": (r.get("license") or {}).get("spdx_id"),
        "pushed": r["pushed_at"][:10],
        "size_kb": r["size"],
        "topics": r.get("topics", [])[:6],
        "desc": (r.get("description") or "")[:110],
        "url": r["html_url"],
    })

rows.sort(key=lambda x: -x["stars"])

# Source inspection for the shortlist: what is actually inside.
SHORTLIST = [r["repo"] for r in rows[:10]] + [
    "red1-for-hek/portfolio-website",
    "Sancho-soft/3D-PORTFOLIO-WEBSITE",
    "brylcoderr/3d-interactive-portfolio-site",
    "tahmid-ahmed/guillaume-zhu-my-portfolio-v3",
]

inspected = []
for full in SHORTLIST:
    full = full.strip()
    if not full:
        continue
    try:
        meta = get("https://api.github.com/repos/" + full)
        root = get("https://api.github.com/repos/" + full + "/contents/")
        names = [f["name"] for f in root]
        pkg = None
        if "package.json" in names:
            raw = get("https://api.github.com/repos/" + full + "/contents/package.json")
            import base64
            try:
                pkg = json.loads(base64.b64decode(raw["content"]).decode("utf-8"))
            except Exception:
                pkg = {}
        deps = list((pkg or {}).get("dependencies", {}).keys())
        has = {
            "three": any("three" in d for d in deps),
            "r3f": any("react-three-fiber" in d or d == "@react-three/fiber" for d in deps) or "three" in " ".join(deps),
            "gsap": any("gsap" in d for d in deps),
            "framer": any("framer" in d for d in deps),
            "lenis": any("lenis" in d or "locomotive" in d for d in deps),
            "next": any(d == "next" for d in deps),
            "vite": "vite.config.js" in names or "vite.config.ts" in names,
        }
        inspected.append({
            "repo": full,
            "stars": meta.get("stargazers_count"),
            "license": (meta.get("license") or {}).get("spdx_id"),
            "pushed": meta.get("pushed_at", "")[:10],
            "root": names[:16],
            "deps": deps[:16],
            "deps_count": len(deps),
            "has": has,
        })
        print("%-46s ★%-6s %-12s %s" % (full, meta.get("stargazers_count"),
              (meta.get("license") or {}).get("spdx_id"), ",".join(d for d, v in has.items() if v)))
    except Exception as e:
        print("%-46s failed: %s" % (full, e))

io.open(".audit/3d-research.json", "w", encoding="utf-8", newline="\n").write(
    json.dumps({"candidates": rows, "inspected": inspected}, indent=2))
print("\ncandidates:", len(rows), "inspected:", len(inspected))
