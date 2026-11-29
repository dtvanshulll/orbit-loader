"""Each destination's grouped navigation needs its own container.

All three rails (`#pg-nav-animations`, `#pg-nav-components`, `#pg-nav-scenes`)
share one parent, `.pg-nav-scroll`, so "remove the facets I own" scoped by parent
deleted the previous destination's work: only the last built rail survived, and
the sidebar looked empty. Every destination now owns a `[data-dest]` container
and clearing it can only ever clear its own children.
"""
import io

p = "playground/js/pg-groups.js"
s = io.open(p, encoding="utf-8").read()

s = s.replace('''    var host = list.parentNode;
    /* Every rebuild replaces the facets this module owns and nothing else:
       the destination headers above them belong to pg-nav. */
    var old = host.querySelectorAll(".pg-nav-facet, .pg-nav-all");
    for (var o = 0; o < old.length; o++) old[o].parentNode.removeChild(old[o]);
    list.hidden = true;                       /* the flat list is superseded */

    var frag = doc.createDocumentFragment();''','''    var host = list.parentNode;
    /* The three rails share one parent, so ownership has to be per
       destination: a shared bag would have each build delete its siblings. */
    var own = host.querySelector('.pg-nav-facets[data-dest="' + dest + '"]');
    if (!own) {
      own = doc.createElement("div");
      own.className = "pg-nav-facets";
      own.setAttribute("data-dest", dest);
      host.insertBefore(own, list);
    }
    while (own.firstChild) own.removeChild(own.firstChild);
    list.hidden = true;                       /* the flat list is superseded */

    var frag = doc.createDocumentFragment();''')

s = s.replace('''      host.insertBefore(frag, list);
      return;
    }''','''      own.appendChild(frag);
      return;
    }''')

s = s.replace('''      frag.appendChild(facet(group.id, group.label, total, rows));
    }
    host.insertBefore(frag, list);
  }''','''      frag.appendChild(facet(group.id, group.label, total, rows));
    }
    own.appendChild(frag);
  }''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("per-destination facet containers")
