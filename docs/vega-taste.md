# Vega taste

Read this first when a screen could be built several reasonable ways. Use
[the direction](vega-direction.md#design-and-motion-requirements) for exact
recipes and [the review checklist](vega-preferences.md) for acceptance examples.

## What should draw the eye?

On a title page, the artwork, title and primary action come first. Keep tools
quiet until needed. A filter's state must be obvious at a glance. A green
recommendation includes its glyph. A successful check can stay silent.
Show a problem near the action that can resolve it.

Use sharp edges, restrained surfaces and deliberate spacing. A count, a switch,
a radio mark and a timed carousel mark have reasons to be round. A regular badge
follows the surface. A mark laid over artwork, such as the watched tick or a
card's dismiss button, is a square, grey, translucent plate.
Keep manual paging and timed playback visually distinct.

Anything over artwork has to survive every picture. Try it on a white frame, a
grey one and a dark one. Give scrims a long smooth curve with no visible band.

## What can be left out?

Show what helps the viewer decide or act. Leave the rest out, or put it one step
away in a menu, a tab or a tooltip.

- Leave out counts, sizes and technical details that change nothing for the viewer.
  A download's size belongs in its menu.
- Leave out a fact Vega does not know, with its label. No “Created by” without a name.
- Answer the question asked. For the file that is playing, show its own folders, not the whole release.
- Offer a choice only when it applies. A video without HDR has no HDR control.
  A feature that is off has no place in the navigation.
- Give one action one entry point on a screen. Never repeat a title already in view.
- Skip eyebrows over headings, decorative numbers, activity logs and paragraphs
  that explain the screen.
- Choose for the viewer when the answer is known. Play a suitable source and open
  the picker only when they ask for it or nothing suitable can be chosen.
- Comparing is the exception. In a list made for comparison, such as the sources of
  a title, show every known fact on the row and let it wrap. Do not fold facts behind “+1”.

An error says what did not happen, in the viewer's words, then the one thing to do about it:
“Your watchlist wasn’t updated. Try again.” Say what is still safe when they might worry. Name who
is at fault only when it tells them what to do. Leave out “please”, “currently unavailable” and the
names of services, catalogs and sessions. The server's own words go in the copied report, never on
screen. Debug details appear only when something failed; a search that worked does not report how it went.

## What earns space?

| Situation | Decision |
| --- | --- |
| A label might get a tick | Centre the plain label. Add the glyph and its gap together when selected. |
| Download may show progress later | Fit the download glyph now. Let the larger ring take space when it appears. |
| A season or filter changes | Fit the current value. Cap long text and keep the caret visible. The menu may be wider. |
| An action always has an icon | Keep one glyph mounted through the change. Morph related states in the same box. |
| The answer has yet to arrive | Match the real layout with a static skeleton. Preserve known content on refresh. |
| A grid, table or aligned menu column | Align comparable values down the column. Use this exception only when the alignment is visible. |
| The window gets narrow | Keep the layout and the words. Move a secondary action into the more menu, then show fewer columns. A label never wraps inside its button. |
| A phone row has an action | Make the row the action: a tap does the main thing, a hold opens the rest. Do not squeeze a button in beside a title. |
| A button can appear beside another | Place it so the one already there never moves. |
| A count changes in navigation | Keep the target stable. Use tabular figures or a corner badge. Avoid widening unrelated actions. |

A group on one line shares its height. Each independent action earns its own
width. When space runs out, wrap between actions and keep the end action at
the trailing edge. Protect the hit area even when the artwork is small.

## What should line up?

Start with the whole page. Compare section edges, then rows, then the ink
inside each control. If two rectangles match but Play looks low, inspect the
triangle and the type baseline. Keep optical corrections beside the glyph or
brand asset so every caller benefits, and carry them through a refactor.
Check a long label beside a short one, a mixed row of controls and the first and
last item in a scrolling region.

Logos are the exception to the baseline. Centre them on the line and match their
visible heights by eye. A streaming service's logo may be slightly larger.

Use Onest for what the viewer reads or chooses. Use IBM Plex Mono for compact
measurements and codes. In “S01E04 | The Gathering”, the number and title
keep their own roles and share a baseline. The divider belongs to the line.
An explanation of a failed download is a sentence, even if it includes a size.

## What should move?

Follow the viewer's input. Anything that looks like a button answers like one:
it grows slightly under a mouse and goes inward on a press. Release returns to
the current hover or resting state. A changing label carries its neighbours with it.
Keep the underline when the panel changes. A horizontal gesture pages a rail
while a vertical gesture scrolls the screen. A menu appears from its anchor.

When something is dismissed, it fades, then what was under it slides up into its place.
Nothing jumps to fill a gap.

Watch the last frame as carefully as the first. Close, reopen midway, then
reverse again. A disappearing layer stops taking input at once and finishes
its exit. Preserve keyboard immediacy and the package's reduced-motion path.

Content fades in where its skeleton stood, in the same way on every screen. A
cached answer crosses in too. An image never appears, goes and appears again. Pages have
no transition of their own, and nothing pulls towards the pointer or shimmers.

## Does it look like its siblings?

The same control has one look everywhere in Vega. Two versions of one thing are a fault, even when
each is fine alone: tabs in the player and tabs on a title page, or two kinds of “See all”. Where
versions differ, keep the one used in most places unless the other has a real reason.

Never restyle a control in an app. If its default is wrong, change it in this library, so every
place gets the fix. A control that moves here keeps the look it has today. Question every older copy
that stays behind.

Refine what already works. When a layout is liked, fix the details inside it and leave the rest.

## Which client leads?

The website is the reference for the Mac app: its looks, wording, errors and
motion, adjusted for the sidebar. Build both from one component. The Mac app
draws Vega's own controls. Only the traffic lights are the system's. Its own buttons stand
together at the end of the sidebar's top row: Back, then the button that hides the sidebar. Where the Mac
has a habit of its own, follow it: Tab in a dialog obeys the system's keyboard setting.

On the iPhone, the floating top and bottom bars and
the player are Liquid Glass. The main buttons, artwork and sheets stay Vega's, with
square corners. The Mac app and the website use no Liquid Glass.

Design for desktop and tablet first. A phone browser must work, but comes last.

## How this evolves

A correction belongs here when it changes how to choose between designs.
Record measurable rules once in the direction or type guide. Keep implementation
findings in the [component review](vega-component-review.md) until approved.
Use the [feedback process](vega-preferences.md#how-to-carry-feedback-forward)
to carry decisions into examples, tests and consuming screens.
