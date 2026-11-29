# wire.py — registers a wave of styles everywhere the repo expects them.
#   python scripts/wire.py style:GlobalLoader:ReactName [more...]
import io, sys

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

pairs = []
for arg in sys.argv[1:]:
    style, glob, react = arg.split(":")
    pairs.append((style, glob, react))
if not pairs:
    raise SystemExit("usage: wire.py style:GlobalLoader:ReactName ...")

styles = [p[0] for p in pairs]

# 1. CSS build order — appended to the components group, before "tilt"
p = "scripts/build-css.js"
s = read(p)
s = s.replace('"banner", "swap"', ', '.join('"%s"' % n for n in styles) + ', "banner", "swap"', 1)
write(p, s)

# 2. entry imports / named exports / styles map
p = "src/traceloop.js"
s = read(p)
s = s.replace("import './styles/banner-loader.js';",
              "\n".join("import './styles/%s-loader.js';" % n for n in styles) + "\nimport './styles/banner-loader.js';", 1)
s = s.replace('  banner: BannerLoader,',
              "  banner: BannerLoader,\n" + "\n".join("  %s: %s," % (n, g) for n, g, _ in pairs), 1)
s = s.replace('export const BannerLoader = typeof window !== "undefined" ? window.BannerLoader : undefined;',
              'export const BannerLoader = typeof window !== "undefined" ? window.BannerLoader : undefined;\n' +
              "\n".join('export const %s = typeof window !== "undefined" ? window.%s : undefined;' % (g, g) for _, g, _ in pairs), 1)
write(p, s)

# 3. playground page asset tags
p = "playground/index.html"
s = read(p)
a = '<link rel="stylesheet" href="../src/css/banner.css">'
assert a in s
s = s.replace(a, "\n".join('<link rel="stylesheet" href="../src/css/%s.css">' % n for n in styles) + "\n" + a, 1)
a = '<script src="../src/styles/banner-loader.js"></script>'
assert a in s
s = s.replace(a, "\n".join('<script src="../src/styles/%s-loader.js"></script>' % n for n in styles) + "\n" + a, 1)
write(p, s)

# 4. section + destination membership
for p in ("playground/js/pg-sections.js", "playground/js/pg-dest.js"):
    s = read(p)
    s = s.replace('"banner"]', ', '.join('"%s"' % n for n in styles) + ', "banner"]', 1)
    s = s.replace('"speeddial", "banner"]', '"speeddial", ' + ', '.join('"%s"' % n for n in styles) + ', "banner"]', 1)
    write(p, s)

# 5. playground globals + container flags
p = "playground/js/pg-data.js"
s = read(p)
s = s.replace('banner: "BannerLoader",',
              'banner: "BannerLoader", ' + ", ".join('%s: "%s"' % (n, g) for n, g, _ in pairs) + ',', 1)
s = s.replace('banner: 1 }',
              'banner: 1, ' + ", ".join('%s: 1' % n for n in styles) + ' }', 1)
write(p, s)

# 6. react adapter
p = "react/index.js"
s = read(p)
s = s.replace("BannerLoader,", "BannerLoader, " + ", ".join(g for _, g, _ in pairs) + ",", 1)
s = s.replace("export const Banner = makeComponent(BannerLoader, 'Banner', true);",
              "export const Banner = makeComponent(BannerLoader, 'Banner', true);\n" +
              "\n".join("export const %s = makeComponent(%s, '%s', true);" % (r, g, r) for _, g, r in pairs), 1)
write(p, s)

print("wired %d styles" % len(styles))
