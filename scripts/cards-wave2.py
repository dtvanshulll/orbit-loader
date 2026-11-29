# cards-wave2.py — the twelve wave-2 cards.
import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

H = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);"
B = "font-family:var(--pg-font-body,Lora,Georgia,serif);"

CARDS = r'''
  {
    name: "Tag Chip",
    style: "chip",
    motion: "state",
    note: "A pill you can dismiss: the remove button is a real keyboard target, and the chip fades out before it leaves the DOM",
    tags: ['chip','tag','pill','dismiss','remove','filter','token'],
    box: {
      width: 264, height: 108, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:14px"
    },
    options: { label: "Design", tone: "accent", removable: true, avatar: "D" },
    mount: ".orbit-loader-chip, .pg-stage > div"
  },

  {
    name: "Toggletip",
    style: "toggletip",
    motion: "state",
    note: "A bubble you press to open — not hover. Hover tooltips are unreachable by touch and keyboard, so anything with content in it has to be a toggletip",
    tags: ['toggletip','tooltip','disclosure','bubble','info','accessible'],
    box: {
      width: 240, height: 112, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#8f8d84", styleCss: "display:flex;align-items:center;justify-content:center;gap:8px",
      html: "<span style='" + H + "font-size:11.5px;color:#b0aea5'>Visibility</span>"
    },
    options: { content: "Only members of this workspace can see the board.", placement: "top", label: "About visibility" },
    mount: ".orbit-loader-toggletip, .pg-stage > div:last-child > span"
  },

  {
    name: "Theme Switch",
    style: "themeswitch",
    motion: "state",
    note: "Light, dark or system in one control, with the indicator measured from the chosen button — it reports the mode and lets the app apply it",
    tags: ['theme','dark','light','system','appearance','switch','toggle'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { value: "dark", durationMs: 260 }
  },

  {
    name: "Copy Button",
    style: "copybutton",
    motion: "state",
    note: "The label folds to a tick for a moment and comes back — a copy button that says nothing is a button people press three times",
    tags: ['copy','clipboard','button','confirm','code','snippet'],
    box: { width: 240, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { text: "npm i traceloop", label: "Copy install", copiedLabel: "Copied", holdMs: 1400 }
  },

  {
    name: "Bookmark Toggle",
    style: "bookmark",
    motion: "state",
    note: "Pressing fills the outline and pops once; pressing again empties it quietly. The saved state lives in aria-pressed, not in the fill alone",
    tags: ['bookmark','save','toggle','favourite','aria-pressed'],
    box: { width: 200, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { saved: false, label: "Save this article", durationMs: 320 }
  },

  {
    name: "Icon Button",
    style: "iconbutton",
    motion: "micro",
    note: "The press answers with a ring that expands from the icon and fades — the button itself never moves under the pointer",
    tags: ['icon','button','press','ring','toolbar','action'],
    box: {
      width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:8px",
      html: "<span class='tl-ib' style='display:inline-flex'></span>"
    },
    options: { label: "Settings", tone: "neutral", size: 32 },
    mount: ".tl-ib"
  },

  {
    name: "Quantity Stepper",
    style: "stepperinput",
    motion: "state",
    note: "Minus, field and plus: the buttons clamp to the range, the field takes typing, and the value is announced politely rather than silently changed",
    tags: ['stepper','quantity','input','number','plus','minus','clamp'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { value: 2, min: 1, max: 9, step: 1, label: "Tickets" }
  },

  {
    name: "Tag Field",
    style: "taginput",
    motion: "state",
    note: "Type and press Enter to add a token, Backspace on an empty field to drop the last one — the input half of a chip list",
    tags: ['tag','token','input','chips','enter','keywords'],
    box: { width: 264, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { tags: ["motion", "css"], placeholder: "Add a tag…", label: "Tags" }
  },

  {
    name: "Vote Pair",
    style: "voting",
    motion: "micro",
    note: "Two arrows and a score: a vote bumps the number once in the direction you moved, and pressing the same arrow again takes it back",
    tags: ['vote','upvote','score','like','arrows','counter'],
    box: {
      width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:10px",
      html: "<span style='" + B + "font-size:11px;color:#8f8d84'>Is this useful?</span>"
    },
    options: { value: 24 }
  },

  {
    name: "Subscribe Form",
    style: "subscribe",
    motion: "state",
    note: "Submit and the field is replaced by a drawn tick and a line of confirmation — a form that clears itself silently reads as a failure",
    tags: ['subscribe','newsletter','email','form','success','signup'],
    box: { width: 268, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { buttonLabel: "Join", successText: "You're on the list.", placeholder: "you@example.com" }
  },

  {
    name: "Action FAB",
    style: "fab",
    motion: "state",
    note: "A floating button that opens into its actions — closed actions leave the tab order, which is what makes an expanding FAB usable on a keyboard",
    tags: ['fab','floating','actions','expand','menu','speed','plus'],
    box: { width: 240, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;justify-content:flex-end;padding:14px" },
    options: {
      label: "Create",
      actions: [
        { label: "Note", icon: "M12 5v14M5 12h14" },
        { label: "Task", icon: "M4 7h16M4 12h16M4 17h10" }
      ]
    }
  },

  {
    name: "Character Count",
    style: "charcounter",
    motion: "state",
    note: "A live count that turns warm past eighty percent and red when it is over — the limit is what it counts, so it counts characters",
    tags: ['counter','characters','limit','textarea','form','validation'],
    box: {
      width: 264, height: 120, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", padding: "12px 14px",
      html: "<textarea class='tl-ta' aria-label='Message' style='width:100%;height:52px;resize:none;border:1px solid #33312c;" +
            "border-radius:7px;background:#1c1b19;color:#faf9f5;padding:6px 8px;font-family:var(--pg-font-body,Lora,Georgia,serif);" +
            "font-size:11.5px;box-sizing:border-box'>Ships Tuesday, all being well.</textarea>" +
            "<div class='tl-cc'></div>"
    },
    options: { target: ".tl-ta", max: 160, warnAt: 0.8 },
    mount: ".tl-cc"
  },
'''

p = "animations/components.js"
s = read(p)
i = s.rindex(");")
s = s[:i] + CARDS.lstrip("\n") + s[i:]
write(p, s)
print("cards appended")
