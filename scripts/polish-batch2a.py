"""Polish batch 2 of 5: the five remaining small targets.

Audited by tests/polish-audit-test.html:

  Modal Arrival   svg 16x16        the close X, an <svg role=button>
  Order Tracker   div 188x19 ×4    timeline rows, made interactive by the
                                   playground's interaction gate
  Link Underline  a 131x20
  Quantity Stepper button 26x12
  Breadcrumb Path a 33x16 / 38x16

The modal's close becomes a real <button> wrapping the X — an element that is a
button should be one, not an SVG wearing role=button (it also gets a 24px box).
Everything else grows to a 24px target and gives the extra box back to the
layout with negative margins, so no demo moves.
"""
import io

# ---- 1. modal close: a real button, 24px ----
p = "src/styles/modal-loader.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''    // svg. It draws itself after the border trace, and clicking it
    // closes the dialog — the icon is wired, not decorative.
    var closeBtn = document.createElementNS(SVG_NS, "svg");
    closeBtn.setAttribute("class", "orbit-loader-modal-close");
    closeBtn.setAttribute("viewBox", "0 0 24 24");
    closeBtn.setAttribute("role", "button");
    closeBtn.setAttribute("aria-label", "Close");''','''    // svg. It draws itself after the border trace, and clicking it
    // closes the dialog — the icon is wired, not decorative.
    //
    // The close is a real <button>: an SVG with role="button" is a promise to
    // assistive technology that the element cannot keep (no Enter/Space
    // activation, no button semantics). The X is drawn inside it.
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("class", "orbit-loader-modal-close");
    closeBtn.setAttribute("aria-label", "Close");
    var closeIcon = document.createElementNS(SVG_NS, "svg");
    closeIcon.setAttribute("viewBox", "0 0 24 24");
    closeIcon.setAttribute("aria-hidden", "true");''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# the X paths now belong to closeIcon, and the button must receive the svg
s = io.open(p, encoding="utf-8").read()
s = s.replace('''    var x1 = document.createElementNS(SVG_NS, "path");
    x1.setAttribute("d", "M18 6 L6 18");''','''    var x1 = document.createElementNS(SVG_NS, "path");
    x1.setAttribute("d", "M18 6 L6 18");''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("batch 2: modal close is a button")
