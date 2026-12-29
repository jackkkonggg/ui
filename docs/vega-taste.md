# Vega taste

Start with [taste](taste.md), which applies to any product. This page adds what is particular to Vega. Use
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

Give scrims over artwork a long smooth curve with no visible band.

## What can be left out?

- A download's size belongs in its menu.
- Without a known name there is no “Created by”.
- For the file that is playing, show its own folders, not the whole release.
- A video without HDR has no HDR control.
- Play a suitable source and open the picker only when the viewer asks for it or nothing suitable can be chosen.
- The sources of a title are a list for comparing. Show every fact and do not fold any behind “+1”.

In errors, never name catalogs, sessions or providers. “Your watchlist wasn’t updated. Try again.” is enough. A search
that worked does not report how it went.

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
width. On phones, shorten a label when the nearby text already explains the
choice. Keep any words that clarify what changes or how much gets removed.
When space runs out, wrap between actions and keep the end action at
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
measurements that stand alone, and inside a line of Onest for sizes, speeds, percentages and episode codes:
“1.42 GB of 4.00 GB”, “Paused 42%”, “S01E04 | The Gathering”. Counts, dates and lengths of time are words, so
“TV-MA | 2h 3min” is all Onest. Mono in a line has the line's size, so its capitals are as tall as the words'.
The divider belongs to the line.
File and release names are in Plex Mono capitals, except where the name is the row's title in the
source picker, and in the file tree.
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

Tabs in the player and tabs on a title page are one control, and so are all the “See all” links. Vega's default lives in
this library, not in the app. A control that moves here keeps the look it has today.

## Which client leads?

The website is the reference for the Mac app: its looks, wording, errors and
motion, adjusted for the sidebar. Build both from one component. The Mac app
draws Vega's own controls. Only the traffic lights are the system's. Its own buttons stand
together at the end of the sidebar's top row: Back, then the button that hides the sidebar. Where the Mac
has a habit of its own, follow it: Tab in a dialog obeys the system's keyboard setting.

On iPhone, only the floating navigation bars use Liquid Glass. The player controls,
main buttons, artwork and sheets keep Vega's square corners. The Mac app and the
website use no Liquid Glass.

The iPhone player uses the same Phosphor icons, weights and morphs as the website and the Mac app, sized for touch.
See [the player icon recipe](vega-direction.md#interactions).

Design for desktop and tablet first. A phone browser must work, but comes last.

## How this evolves

A correction belongs here when it changes how to choose between designs.
Record measurable rules once in the direction or type guide. Keep implementation
findings in the [component review](vega-component-review.md) until approved.
Use the [feedback process](vega-preferences.md#how-to-carry-feedback-forward)
to carry decisions into examples, tests and consuming screens.
