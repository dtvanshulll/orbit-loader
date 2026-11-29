"""Two small correctness fixes the deep audit turned up.

1. `check-groups.js` reported a style with no group as `is in "undefined"`,
   which reads like a crash rather than a diagnosis.
2. The dropdown trigger said `aria-haspopup="true"` and never pointed at the
   panel it controls; a screen reader had no relationship to announce.
"""
import io

p = "scripts/check-groups.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''    problems.push(`card "${card.name}" says group "${card.group}" but "${card.style}" is in "${byStyle[card.style]}"`);''',
'''    const where = byStyle[card.style];
    problems.push(
      where
        ? `card "${card.name}" says group "${card.group}" but "${card.style}" is in "${where}"`
        : `card "${card.name}" is stamped "${card.group}" but "${card.style}" is in no group`
    );''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

p = "playground/js/pg-groups.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''    trigger.setAttribute("aria-haspopup", "true");''',
'''    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-controls", "pg-groupbar-panel");''')
s = s.replace('''    panel.className = "pg-groupbar-panel";''',
'''    panel.className = "pg-groupbar-panel";
    panel.id = "pg-groupbar-panel";''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("gate message + trigger/panel relationship fixed")
