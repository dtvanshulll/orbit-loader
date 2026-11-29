# wire-wave1.py — registers the wave-1 styles in every place the repo expects.
import io, re

W = ["statusdot", "alert", "lift", "linkunderline", "ticker", "sparkline",
     "meter", "progressring", "notificationbadge", "countdown", "quotefade"]
GLOBALS = {"statusdot": "StatusDotLoader", "alert": "AlertLoader", "lift": "LiftLoader",
           "linkunderline": "LinkUnderlineLoader", "ticker": "TickerLoader",
           "sparkline": "SparklineLoader", "meter": "MeterLoader",
           "progressring": "ProgressRingLoader", "notificationbadge": "NotificationBadgeLoader",
           "countdown": "CountdownLoader", "quotefade": "QuoteFadeLoader"}
REACT = {"statusdot": "StatusDot", "alert": "Alert", "lift": "Lift",
         "linkunderline": "LinkUnderline", "ticker": "Ticker", "sparkline": "Sparkline",
         "meter": "Meter", "progressring": "ProgressRing",
         "notificationbadge": "NotificationBadge", "countdown": "Countdown",
         "quotefade": "QuoteFade"}


def read(p):
    return io.open(p, encoding="utf-8").read()


def write(p, s):
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)


# 1. CSS build order — after "thread"
p = "scripts/build-css.js"
s = read(p)
s = s.replace('"chat", "thread",', '"chat", "thread", ' + ", ".join('"%s"' % n for n in W) + ",", 1)
write(p, s)

# 2. entry: imports, named exports, styles map
p = "src/traceloop.js"
s = read(p)
s = s.replace("import './styles/thread-loader.js';",
              "import './styles/thread-loader.js';\n" +
              "\n".join("import './styles/%s-loader.js';" % n for n in W), 1)
s = s.replace('export const ThreadLoader = typeof window !== "undefined" ? window.ThreadLoader : undefined;',
              'export const ThreadLoader = typeof window !== "undefined" ? window.ThreadLoader : undefined;\n' +
              "\n".join('export const %s = typeof window !== "undefined" ? window.%s : undefined;' % (GLOBALS[n], GLOBALS[n]) for n in W), 1)
s = s.replace("  thread: ThreadLoader,",
              "  thread: ThreadLoader,\n" + "\n".join("  %s: %s," % (n, GLOBALS[n]) for n in W), 1)
write(p, s)

# 3. playground index.html — one stylesheet link and one script tag per style
p = "playground/index.html"
s = read(p)
anchor = '<link rel="stylesheet" href="../src/css/thread.css">'
assert anchor in s
s = s.replace(anchor, anchor + "\n" + "\n".join('<link rel="stylesheet" href="../src/css/%s.css">' % n for n in W), 1)
anchor = '<script src="../src/styles/thread-loader.js"></script>'
assert anchor in s
s = s.replace(anchor, anchor + "\n" + "\n".join('<script src="../src/styles/%s-loader.js"></script>' % n for n in W), 1)
write(p, s)

# 4. section membership + destination membership (same list in two files)
for p in ("playground/js/pg-sections.js", "playground/js/pg-dest.js"):
    s = read(p)
    s = s.replace('"split", "chat", "thread",', '"split", "chat", "thread", ' +
                  ", ".join('"%s"' % n for n in W) + ",", 1)
    write(p, s)

# 5. React adapter: loader list + one component per style
p = "react/index.js"
s = read(p)
s = s.replace("ChatLoader, ThreadLoader,", "ChatLoader, ThreadLoader, " +
              ", ".join(GLOBALS[n] for n in W) + ",", 1)
s = s.replace("export const Thread = makeComponent(ThreadLoader, 'Thread', false);",
              "export const Thread = makeComponent(ThreadLoader, 'Thread', false);\n" +
              "\n".join("export const %s = makeComponent(%s, '%s', true);" % (REACT[n], GLOBALS[n], REACT[n]) for n in W), 1)
write(p, s)

print("wired source + playground + react")
