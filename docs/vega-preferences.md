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
- On the Mac a page starts where the trail's first word starts, 54 from the sidebar, with
  the same margin on the right, at every window width: title, tabs, posters, heroes and
  placeholders. The title stands level with the VEGA wordmark. The website keeps its own margins.
- Leave 16 under a heading and between a section's tabs and what they show, 24 from a page's title
  to its tabs or filters, 32 from there to the content, and 48 between sections. Cards keep
  their own, tighter gaps.
- Give a page one biggest thing. A second level never outgrows the page's title: a person's name
  and an account's section stay at or under it. Put no line under a page title.
- Line a floating panel up with what it belongs to. The player's settings end at the timeline's right edge.
- Centre what stands in a row: a name, its state and its menu beside an avatar share one middle line.
- Give one wait one loading mark: the same size, in the same place, through all its stages.
- Never write a page's name twice on one screen. The Mac's bar names the page only once its own
  title has scrolled away.
- Keep Play and the next heading in view: a top picture stops 80 above the window's bottom.
- Use 8 or 16 unit steps for larger sizes and 2 or 4 for small adjustments.
  Keep hairlines, intrinsic dimensions, aspect ratios and fluid sizing. Retain
  intentional optical corrections and explain them at the component.
- Compare the visible faces of adjacent buttons, inputs, selects, tabs and
  triggers. Match heights, baselines, icon centers and stroke weights. Inspect
  the ink inside the box, especially the Play triangle beside its label and
  the Dolby Vision logo beside metadata. Equal bounding boxes can still look wrong.
  On a line of logos, centre each one and compare their visible heights. 5.1 must not
  tower over Dolby Atmos.
- Keep tags in one row the same size, with tight vertical padding. Keep an icon close
  to its label. Look for gaps nobody can explain, such as an empty header above a page.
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
  indicators, and timed carousel marks. Keep a status mark over artwork square, grey and
  translucent. Use 12-unit straight dashes with 4-unit
  gaps for manual pages. Let horizontal swipes follow the fingers and settle
  by page. Vertical scrolling belongs to the page.
- Fade a title's picture into the page with no edge at its foot, and keep the picture as bright as
  that allows. Check a bright title, a colourful one and a dark one.
- Use the thirteen text styles as they are. If none fits, question the design before the style.
- Draw every "more" link the same: "See all" for a list, "Read more" for a text, in 65% white.
- Say once that a part didn't load, at the end of what did.
- Use Onest for reading and IBM Plex Mono for compact data. Show diagnostics
  when something needs attention. Make selection clear beyond an icon fill.
  A recommended source's rocket should share its green emphasis.
- Put badges, buttons, rank numbers and scrims over a white frame, a grey one and a dark one.
  Each must stay readable, and no scrim may show a band. The player's top and bottom
  scrims mirror each other.
- Use the underlined tabs to move between pages and sections, as in Library, Profile
  and a title page. Do not mix in a segmented control for the same job.
  The bar is as tall as its names, with no empty space above them. In a panel, the names
  stand as far from the panel's top as its content stands from the sides, 16, and 8 over the line.
- Keep words clear of pictures: an episode card's number, name and buttons stand under a clean still.
- Let read items fade instead of marking new ones. Group a diary by day, with the day in the margin.
- Put a date or year beside its titles, in one tone. A history's date is no bigger than a card's title.
- Close the hole in a caption: the facts and the rating follow the last line of the title.
- Run menu, select and popover rows to the panel's edges. The padded version is banned.
  A new list should look like the season selector's.
- Show hierarchy with size, tone and space before adding a line. Fade secondary facts
  such as a date behind the title.
- Write in sentence case with short labels: “Season paused”, not how to resume it.
  Write episodes as S01E04. Never write “Loading…”. Separate facts with space or a
  hairline, never with “•” or “·”.
- Show at most three significant figures for a size, speed or bitrate, and update a
  live one at most twice a second.

## Review the interaction

- Hover and press every rectangle that can be clicked: buttons, filters, chips, player controls,
  source rows and the trigger of a closed menu. Each grows and draws in. An open menu's
  trigger, tabs and flush list rows keep still. An episode row draws in from both ends
  at the same height, with its controls.
- Focus each control with the keyboard. It shows one square ring, whole on every side, with no browser
  outline under it and no system blue. The ring takes the control's tone: red on a danger button, white on a plain one.
  On a Mac, everything clickable shows the pointing hand.
- Inspect both sides of a joined control on hover, press and open. Paint the
  seam once. Only the half of a split button under the pointer grows, away from the seam: Play grows
  to the left. A press compresses that half toward the seam, and the halves never part. A press
  compresses the card or independent action. Check the first and last item's entire ring
  through hover, press and release at every clipping boundary.
- Dismiss each notice with content under it. The notice fades, then the content slides up.
- Look at every alert, toast and player notice in its three tones. Colour stays in the tile at the
  leading edge: a sign on a tint of grey, yellow or red. A notice about a title shows its poster
  there instead, whole at 2:3, and names the title. The words, action and close button stay neutral.
- Keep watch progress square and flush to the bottom and both sides of its
  artwork or action. Check empty, partial and full values. Keep timed hero
  marks separate from watch progress.
- Use the same tab geometry on Library and title pages. Keep one moving
  underline when switching between a short list and a paged rail. Reverse
  before it settles. Check disclosure height and icon motion together.
- Match static skeletons to the final content, and check them again after any change
  of layout. Crossfade page content over 300 ms, the same way for every kind of
  content on the page. Check a warm response, a slow one, Back, and a return from
  the player for flashes, jumps or a hard cut.
- Never show a title as text and then swap it for its artwork. Hold the
  placeholder until the artwork arrives or is known to be missing.
- Open a title page at its top. Going back returns to the same place, with filters and
  search as they were. Scroll the page itself and keep its controls sticky; avoid a
  second scroll area inside it.
- Swipe a rail sideways on a trackpad, then scroll down across it. It pages by a
  full page and never catches the vertical scroll. Compare its feel with the
  version it replaces.
- Press slowly and watch the first frames. The control must be seen to move, not jump.
- Rest the pointer on an icon-only action and on a name that is cut short. The first
  names itself. The second shows that name in full, inside its box. A name that fits has no tooltip.
  Keep a name on one line, and keep a file's extension when its name is cut.
- Hover a countdown such as Up next, or tiles that rotate together. Their timing
  does not change.
- Exercise entry, dismissal and immediate reopening in the actual host.
  A source picker must cancel pending work when closed and finish its visual
  exit. A click anywhere outside a dialog closes it, above and below it too. On a
  confirmation it means Cancel. Check that it stays open while its action runs.
  Check pointer, touch, keyboard and the package's reduced-motion path.
  Record motion when a still image cannot show the failure.

## Present the work

- Before building a new screen or replacing a disliked one, offer several real options in
  one HTML file and open it in the owner's browser. Do not publish it. Build the options from Vega's own
  components and tokens, with realistic data, and draw every menu and state.
- Number the options, say which one you would pick and what it costs. Ask about a look with its picture, and
  show where on the screen it is.
- Match the chosen option exactly. Compare the build with it before showing it.
- Find alignment, height, clipping and state problems before the owner does. Look at
  every affected screen with real data: hovered, pressed, focused and disabled, in the narrowest window and a wide
  one, with facts missing and work half done. A passing test does not say that two things look alike.
- Show a change to the interface as annotated before and after pictures in the reply, before replacing a look
  the owner likes. Take them from the running website and the running Mac app, both. Show motion as a recording.
- When a request seems to reverse an earlier decision, say in one sentence what would change and show it first.
- Fix an obvious mismatch without asking, and say so. Ask when two looks are both defensible.
- Keep test windows out of the owner's way: silent, unfocused and never over their screen.
- A fault in one place is a fault in its family. Check the sibling screens and both
  web and Mac, fix the shared component, and say what was checked.
- Assistive technology is outside the scope of the Vega apps. Leave what these packages
  already do in place. Keyboard use, focus and pointer targets stay in scope.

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
   catches the broken state and passes after the fix. A settled correction keeps its check, so a later
   clean-up cannot bring the fault back. Use the
   [web layout audit](../packages/vega-web/README.md#layout-checks) for geometry.
   Run `pnpm test:vega` from the UI root. Verify host-specific cases in the
   consuming app, including narrow layouts and interrupted transitions.
4. Compare before and after visually for optical alignment, artwork, movement
   and gesture feel. Record what was actually checked and any gaps. Keep
   reusable examples free of personal data and private screenshots.
