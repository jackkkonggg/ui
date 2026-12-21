# Vega design preferences

Start with [Vega taste](vega-taste.md) when choosing a design. Use this checklist to review it.

Keep the artwork prominent and the controls compact. Make the result of an
interaction easy to see. Preserve the small details that already work when
moving a screen onto a shared component.

Use [Design and motion requirements](vega-direction.md#design-and-motion-requirements)
for exact recipes. These examples explain how to apply them in a screen.

## Review the composition

- Give each page one owner for its gutters. Compare the left and right edges of
  adjacent sections. Search results, Channels and On TV should line up. Keep
  secondary actions such as Sort at the trailing edge, even after wrapping.
- Use 8 or 16 unit steps for larger sizes and 2 or 4 for small adjustments.
  Keep hairlines, intrinsic dimensions, aspect ratios and fluid sizing. Retain
  intentional optical corrections and explain them at the component.
- Compare the visible faces of adjacent buttons, inputs, selects, tabs and
  triggers. Match heights, baselines, icon centers and stroke weights. Inspect
  the ink inside the box, especially the Play triangle beside its label and
  the Dolby Vision logo beside metadata. Equal bounding boxes can still look wrong.
- Fit controls to their content. Cap a season selector so a long label can
  truncate. Animate a changing action's width and move its neighbors with it.
  Reserve space for asynchronous content and keep morphing icons in one slot.
  When a mark is optional, remove its slot and gap in the unmarked state.
  Check a neutral source chip for equal left and right label insets.
  Selecting it adds the check and expands the chip smoothly. Clearing it
  restores the original width. Download uses the current glyph width until
  a progress ring is visible. Size independent source filters to their
  labels. Keep equal columns for actual grids and aligned menu rows.
- Keep surfaces sharp. Round counts, switches, conventional status and radio
  indicators, and timed carousel marks. Use 12-unit straight dashes with 4-unit
  gaps for manual pages. Let horizontal swipes follow the fingers and settle
  by page. Vertical scrolling belongs to the page.
- Use Onest for reading and IBM Plex Mono for compact data. Show diagnostics
  when something needs attention. Make selection clear beyond an icon fill.
  A recommended source's rocket should share its green emphasis.

## Review the interaction

- Inspect both sides of a joined control on hover, press and open. Paint the
  seam once. Keep Play and its options aligned as one unit. A press compresses
  the card or independent action. Check the first and last item's entire ring
  through hover, press and release at every clipping boundary.
- Keep watch progress square and flush to the bottom and both sides of its
  artwork or action. Check empty, partial and full values. Keep timed hero
  marks separate from watch progress.
- Use the same tab geometry on Library and title pages. Keep one moving
  underline when switching between a short list and a paged rail. Reverse
  before it settles. Check disclosure height and icon motion together.
- Match static skeletons to the final content. Crossfade page content over
  300 ms. Check a warm response and a slow one for flashes or jumps.
- Exercise entry, dismissal and immediate reopening in the actual host.
  A source picker must cancel pending work when closed and finish its visual
  exit. Check pointer, touch, keyboard and the package's reduced-motion path.
  Record motion when a still image cannot show the failure.

## How to carry feedback forward

1. Compare the reported state with its previous working version. Identify the
   affected family and the smallest shared owner. Keep product-specific
   decisions in the host. Check other callers before changing a default.
2. For an explicit lasting preference, replace the superseded guidance in the
   same change. Update [taste](vega-taste.md) if the decision changes a design preference.
   Keep one concrete acceptance example here and exact values in
   the shared requirements or tokens. The latest explicit decision wins in
   its stated scope. Keep experiments and inferred preferences local until confirmed.
3. Reproduce measurable failures in the relevant test. Confirm the check
   catches the broken state and passes after the fix. Use the
   [web layout audit](../packages/vega-web/README.md#layout-checks) for geometry.
   Run `pnpm test:vega` from the UI root. Verify host-specific cases in the
   consuming app, including narrow layouts and interrupted transitions.
4. Compare before and after visually for optical alignment, artwork, movement
   and gesture feel. Record what was actually checked and any gaps. Keep
   reusable examples free of personal data and private screenshots.
