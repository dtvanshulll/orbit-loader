# Micro-Animations Reference

A working checklist of the micro-animation patterns a UI motion library is
normally expected to cover, cross-checked against TraceLoop's current
166-style catalog so nothing here duplicates an existing style under a new
name. Entries that name a style in backticks are already shipped; entries marked
"shipped as `name` (2026-12-02)" were built from this list in one batch
(twelve styles, one commit each, gates green after every style); the one
entry marked "covered" is served by an existing style — a real candidate for a
new style. Status checked against `catalog/groups.js` on 2026-12-02.

This doc exists to seed the "Micro Animations" entry once it's wired into
the playground's Animations destination as its own browsable section (see
`docs/audit/PLAYGROUND-MOTION-PROMPT.md` sibling work) — it is a planning
list, not itself a style registry.

## Feedback & state change

1. Shake on invalid input — `shake`
2. Flash/blink attention — `flash`
3. Pop (scale bounce) — `pop`
4. Wiggle (loop attention) — `wiggle`
5. Toast notification — `toast` / `toaststack`
6. Banner with drawn accent edge — `banner`
7. Alert box entrance — `alert`
8. Status dot (online/away/busy) — `statusdot`
9. Notification badge count — `notificationbadge`
10. Countdown timer — `countdown`
11. Progress bar (linear) — `progress`
12. Progress ring (circular) — `progressring`
13. Progress pills (stepped) — `progresspills`
14. Meter (gauge-style value) — `meter`
15. Live ticker / marquee text — `ticker`
16. Sparkline trend — `sparkline`
17. Success checkmark draw (post-submit confirmation, distinct from a
    toggle's own pop) — shipped as `successcheck` (2026-12-02)
18. Confetti/celebration burst (milestone, purchase complete) —
    shipped as `confetti` (2026-12-02)
19. Password-strength meter (segmented, color-graduated — distinct
    enough from the generic `meter` to warrant its own demoed variant;
    verify against `meter`'s options before building) — shipped as `passwordstrength` (2026-12-02)

## Buttons & actions

20. Ripple press — `ripplebutton`
21. Border-trace pending state — `button`
22. Like/heart toggle with burst — `like`
23. Bookmark/save toggle — `bookmark`
24. Copy-to-clipboard confirmation — `copybutton`
25. Icon cross-fade swap (play/pause) — `iconswap`
26. Magnetic cursor pull — `magnetic`
27. Liquid hover fill — `liquidhover`
28. Floating action button menu — `fab`
29. Speed-dial fan-out — `speeddial`
30. Press/dip feedback — `press`
31. Split button with action menu — `splitbutton`
32. Share bar fan-out — `sharebar`
33. Upvote/downvote bump — `voting`
34. Drag handle (grip-dot affordance for reorderable rows/cards) —
    shipped as `draghandle` (2026-12-02)

## Inputs & forms

35. Floating/animated label — check `input` before building new
36. Autocomplete combobox — `combobox`
37. OTP auto-advance — `otp`
38. Tag input chip entry — `taginput`
39. Masked input (card/phone) — `maskinput`
40. Stepper number input — `stepperinput`
41. Drag-and-drop file dropzone — `dropzone`
42. File attachment chip — `attachment`
43. Credit card flip/format — `creditcard`
44. Inline editable text — `editable`
45. @mention autocomplete — `mention`
46. Date picker — `datepicker`
47. Time picker — `timepicker`
48. Color picker swatch panel (distinct from the single-swatch `swatch`
    control — verify `swatch` doesn't already cover a full picker panel
    before building) — shipped as `colorpicker` (2026-12-02)
49. Signature pad (draw-to-sign canvas) — shipped as `signaturepad` (2026-12-02)

## Controls & selection

50. Checkbox check-draw — `checkbox`
51. Radio select — `radio`
52. Slider drag — `slider`
53. Toggle switch — `switch`
54. Star rating hover/select — `rating`
55. Segmented control slide — `segment`
56. Stepper (wizard steps) — `stepper`
57. Gooey morph selection — `gooeymorph`
58. Knob/dial control — `knob`
59. Dual-handle range slider (distinct interaction from single-value
    `slider` — verify `slider`'s own options before building) — shipped as `rangeslider` (2026-12-02)

## Navigation & overlays

60. Tab underline crawl — `tab` / `tabbar`
61. Breadcrumb trail — `breadcrumb`
62. Pagination — `pagination`
63. Scroll-to-top — `scrolltop`
64. Scroll progress bar — `scrollprogress`
65. Theme switch morph — `themeswitch`
66. Sticky header shrink — `stickyheader`
67. Scroll shadow — `scrollshadow`
68. Modal entrance — `modal`
69. Drawer slide-in — `drawer`
70. Tooltip scale-out — `tooltip`
71. Popover — `popover`
72. Context menu — `contextmenu`
73. Dropdown menu — `dropdown`
74. Command palette — `command`
75. Coach mark / onboarding spotlight — `coachmark`
76. Cookie consent bar — `cookiebar`
77. Hover-reveal row actions (table/list row reveals edit/delete icons
    on hover — distinct from `hoverpreview`'s link-preview purpose) —
    shipped as `hoveractions` (2026-12-02)

## Media & lists

78. Tilt-on-hover — `tilt`
79. Image zoom — `zoom`
80. Carousel — `carousel`
81. Coverflow — `coverflow`
82. Cursor-following glow — `glowfollow`
83. Cursor trail — `cursortrail`
84. Reveal on scroll — `reveal`
85. Pixel dissolve — `pixeldissolve`
86. Lightbox — `lightbox`
87. Before/after compare slider — `compare`
88. Video scrubber (seek bar with hover-preview thumbnail track) —
    shipped as `videoscrubber` (2026-12-02)
89. Audio waveform visualizer (animated bars tracking playback) —
    shipped as `waveform` (2026-12-02)
90. Masonry grid reflow (items animate to new positions on
    insert/resize) — shipped as `masonry` (2026-12-02)
91. "Read more" text truncation expand — shipped as `readmore` (2026-12-02)

## Data & lists

92. Timeline — `timeline`
93. Sortable list (drag reorder) — `sortable`
94. Tree view expand/collapse — `treeview`
95. Action list — `actionlist`
96. Terminal typing — `terminal`
97. Table row interactions — `table`
98. "Load more" infinite-scroll spinner at list end (distinct from
    `scrollvelocity`'s velocity-driven effect and `datascroller`'s own
    purpose — verify both before building) — covered - `datascroller` is an infinite list with a skeleton tail driven by a sentinel; a separate style would duplicate it (verdict 2026-12-02)

## Not recommended (checked against project rules)

- Gradient-border glow / pulsing glow around cards — explicitly banned by
  this project's Unslop rules ("no colored glows"). Do not add.
- Lottie-style vector morphing — would require a JSON animation format and
  a runtime interpreter, breaking the "zero runtime dependencies" rule.
  Not compatible with this library's architecture.

## Summary

- **98 entries checked**, of which **97 are now shipped** - the original
  audit found 85 already in the catalog and 13 real candidates; on
  2026-12-02 twelve of those candidates were built (one commit each,
  `npm test` green after every style), and the thirteenth (`loadmore`)
  was dropped on verification: `datascroller` already is an infinite
  list with a skeleton tail and a sentinel, which is that candidate's
  whole feature. The library now covers ~99% of this list.
- **Not recommended** (bottom section) remains rejected: gradient glows
  are banned by the Unslop rules; Lottie-style morphing would break the
  zero-runtime-dependencies rule.
