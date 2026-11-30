/*!
 * TraceLoop — SCENE CONFIGS, part twenty-six: the 3D family — a cube field
 * that doubles as a page background, a wireframe globe, and a CSS-depth
 * panel stack.
 *
 * All three are new styles (see src/styles/{cubefield,wireglobe,depthstack}-
 * loader.js); these are their playground cards. WebGL cards need the gl
 * foundation, which the playground loads before the styles.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];

  list.push(

  {
    name: "Cube Field",
    style: "cubefield",
    group: "scenes",
    motion: "showcase",
    note: "A field of cubes waving in depth — one merged buffer, one draw call, the wave GPU-side; the pointer pans the camera",
    tags: ['3d','cubes','field','webgl','depth','background','wave'],
    box: {
      width: 380, height: 260, borderRadius: 8, background: "#141413",
      border: "1px solid #33312c"
    },
    options: { cols: 10, rows: 6, wave: 1, speed: 1, pointer: true, mix: 0.07,
      accent: { corner: "se", tone: 0.92, strength: 0.85 } }
  },

  {
    name: "Wire Globe",
    style: "wireglobe",
    group: "scenes",
    motion: "showcase",
    note: "A wireframe sphere in real GL lines: rings and meridians, node points at the crossings, the far side sunk into the page",
    tags: ['3d','globe','sphere','wireframe','webgl','lines','nodes'],
    box: {
      width: 380, height: 260, borderRadius: 8, background: "#141413",
      border: "1px solid #33312c"
    },
    options: { rings: 9, meridians: 12, nodes: true, speed: 0.16 }
  },

  {
    name: "Depth Stack",
    style: "depthstack",
    group: "scenes",
    motion: "showcase",
    note: "Floating panels in real CSS perspective — no canvas, no GL: the transform is the effect; the pointer parts the stack",
    tags: ['3d','depth','perspective','layers','panels','parallax','css'],
    box: {
      width: 380, height: 260, borderRadius: 8, background: "#141413",
      border: "1px solid #33312c"
    },
    options: { layers: 5, spread: 46, drift: 1, pointer: 1 }
  }

  );
})(typeof window !== "undefined" ? window : this);
