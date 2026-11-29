"""Report how many off-token colours remain after a polish batch."""
import collections
import glob
import io
import re
import sys

TOKENS = {
    "#1c1b19", "#201e1b", "#262420", "#33312c", "#45423a", "#0f0e0d",
    "#faf9f5", "#b0aea5", "#8f8d84", "#d97757", "#6a9bcc", "#788c5d",
    "#1b1a17", "#e08b6d", "#a9b98c", "#e8a08b", "#e0bd7f", "#e5484d",
    "#d4a27f", "#3a3831", "#4a473e", "#e0826a", "#8ab87a",
}

counts = collections.Counter()
where = collections.defaultdict(set)
for path in glob.glob("animations/*.js") + glob.glob("src/css/*.css"):
    text = io.open(path, encoding="utf-8").read()
    for match in re.finditer(r"#[0-9a-fA-F]{6}\b", text):
        hexv = match.group(0).lower()
        if hexv in TOKENS:
            continue
        counts[hexv] += 1
        where[hexv].add(path.replace("\\", "/").split("/")[-1])

print("off-token values: %d · uses: %d" % (len(counts), sum(counts.values())))
for hexv, n in counts.most_common(10):
    print("  %s %3d  %s" % (hexv, n, ", ".join(sorted(where[hexv])[:2])))
