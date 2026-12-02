/*!
 * TraceLoop palette — GENERATED from src/css/base.css by
 * scripts/gen-palette.js. Do not edit: change the token there and run
 * `npm run build:palette`.
 *
 * JavaScript cannot read a CSS custom property when it needs a colour as a
 * value — a canvas gradient, an SVG gradient stop, a WAAPI keyframe. This is
 * the same palette in that shape, and scripts/check-palette.js keeps the two
 * copies identical.
 */
(function (global) {
  "use strict";

  var PALETTE = {
    bg: "#0f0e0d",
    card: "#1c1b19",
    raised: "#262420",
    border: "#33312c",
    stage: "#0f0e0d",
    text: "#faf9f5",
    secondary: "#b0aea5",
    muted: "#8f8d84",
    paper: "#faf9f5",
    paperDim: "#e8e6dc",
    ink: "#141413",
    accent: "#faf9f5",
    accentHover: "#e8e6dc",
    accentInk: "#141413",
    accentMark: "#e8e6dc",
    warn: "#939290",
    blue: "#989795",
    green: "#868583",
    danger: "#82817f",
    dangerText: "#a8a7a5",
    dangerDeep: "#656462",
    light: "#e8e6dc",
    borderHi: "#45423a",
    sunken: "#1c1b19",
    fieldBg: "#1b1a17",
    link: "#e8e6dc",
    cmdBg: "#262420",
    tooltipBg: "#3a3831",
    tooltipFg: "#faf9f5",
    page: "#141413",
    rail: "#171614",
    field: "#1b1a17",
    cardHi: "#201e1b",
    raisedHi: "#3a3831",
    gold: "#c3c2c0",
    greenSoft: "#b4b3b1",
    dangerSoft: "#b2b1af",
    sand: "#adacaa",
    toneInfo: "#6a9bcc",
    toneSuccess: "#788c5d",
    toneWarning: "#d97757"
  };

  /**
   * Reading a role by name, with a fallback for the case where a consumer
   * loads a style file without this one. Prefer the property: it fails loudly
   * at review time, where a typo in a string does not.
   */
  function role(name, fallback) {
    return Object.prototype.hasOwnProperty.call(PALETTE, name) ? PALETTE[name] : fallback;
  }

  PALETTE.role = role;
  if (global) global.TraceLoopPalette = PALETTE;
})(typeof window !== "undefined" ? window : this);
