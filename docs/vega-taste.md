# Vega taste

Read this first when a screen could be built several reasonable ways. Use
[the direction](vega-direction.md#design-and-motion-requirements) for exact
recipes and [the review checklist](vega-preferences.md) for acceptance examples.

## What should draw the eye?

On a title page, the artwork, title and primary action come first. Keep tools
quiet until needed. A filter's state must be obvious at a glance. A green
recommendation includes its glyph. A successful check can stay silent.
Show a problem near the action that can resolve it.

Use sharp edges, restrained surfaces and deliberate spacing. A count, a switch
and a radio mark have reasons to be round. A regular badge follows the surface.
Keep manual paging and timed playback visually distinct.

## What earns space?

| Situation | Decision |
| --- | --- |
| A label might get a tick | Centre the plain label. Add the glyph and its gap together when selected. |
| Download may show progress later | Fit the download glyph now. Let the larger ring take space when it appears. |
| A season or filter changes | Fit the current value. Cap long text and keep the caret visible. The menu may be wider. |
| An action always has an icon | Keep one glyph mounted through the change. Morph related states in the same box. |
| The answer has yet to arrive | Match the real layout with a static skeleton. Preserve known content on refresh. |
| A grid, table or aligned menu column | Align comparable values down the column. Use this exception only when the alignment is visible. |
| A count changes in navigation | Keep the target stable. Use tabular figures or a corner badge. Avoid widening unrelated actions. |

A group on one line shares its height. Each independent action earns its own
width. When space runs out, wrap between actions and keep the end action at
the trailing edge. Protect the hit area even when the artwork is small.

## What should line up?

Start with the whole page. Compare section edges, then rows, then the ink
inside each control. If two rectangles match but Play looks low, inspect the
triangle and the type baseline. Keep optical corrections beside the glyph or
brand asset so every caller benefits. Check a long label beside a short one,
a mixed row of controls and the first and last item in a scrolling region.

Use Onest for what the viewer reads or chooses. Use IBM Plex Mono for compact
measurements and codes. In “S01E04 | The Gathering”, the number and title
keep their own roles and share a baseline. The divider belongs to the line.
An explanation of a failed download is a sentence, even if it includes a size.

## What should move?

Follow the viewer's input. Press goes inward. Release returns to the current
hover or resting state. A changing label carries its neighbours with it.
Keep the underline when the panel changes. A horizontal gesture pages a rail
while a vertical gesture scrolls the screen. A menu appears from its anchor.

Watch the last frame as carefully as the first. Close, reopen midway, then
reverse again. A disappearing layer stops taking input at once and finishes
its exit. Preserve keyboard immediacy and the package's reduced-motion path.

## How this evolves

A correction belongs here when it changes how to choose between designs.
Record measurable rules once in the direction or type guide. Keep implementation
findings in the [component review](vega-component-review.md) until approved.
Use the [feedback process](vega-preferences.md#how-to-carry-feedback-forward)
to carry decisions into examples, tests and consuming screens.
