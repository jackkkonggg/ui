# Vega Web

Read [Vega taste](../../docs/vega-taste.md) for design decisions,
[typography rules](../../apps/v4/content/docs/%28root%29/typography-rules.mdx) for text roles and
[motion review](../../docs/vega-direction.md#motion-review) for interaction checks.

This package builds React components from the same Vega registry files used by the shadcn CLI. The package exports each component separately. The catalog owns the source, recipes and theme. Never edit the generated build directory.

## Use the package

[Configure GitHub Packages](https://github.com/jackkkonggg/ui/blob/main/docs/vega-packages.md) and run `pnpm add --save-exact @jackkkonggg/vega-web`.

In a Tailwind CSS 4.3 app, import the SDK layer before Tailwind and the Vega theme after it. The theme registers the package with Tailwind’s scanner. Put `data-vega-theme="dark"` and the `dark` class on the container or document. For light mode, use `data-vega-theme="light"` without the class. Define the sans and mono font variables for Onest and IBM Plex Mono in the app.

```css
@import "@jackkkonggg/vega-web/layer.css";
@import "tailwindcss";
@import "@jackkkonggg/vega-web/theme.css";
@import "@jackkkonggg/vega-web/rail.css";
@import "@jackkkonggg/vega-web/typography.css";
@import "@jackkkonggg/vega-web/motion.css";

@custom-variant dark (&:is(.dark *));
```

Import `motion.css` once to enable the shared motion timings, presses, labels, switches, tab indicators, overlays and feedback. Hosts that omit this import must provide their own timings and switch styling. Without a snap duration, icons settle immediately. Hosts with their own buttons or links can import `buttonVariants`, `buttonContent` and `SplitButton` from `@jackkkonggg/vega-web/button-layout` to use the same styling and sizing without loading a second set of event handlers.

## Corner styles

Vega Web uses `sharp` by default. To opt into softer corners, set `data-vega-radius="subtle"` or `data-vega-radius="rounded"` on the same element as `data-vega-theme`. Put it on the document to include portals. A nested element can override the preset for a preview. Changing this attribute only changes corner radii and keeps the layout fixed.

| Preset    | Details (xs / sm) | Controls | Panels | Artwork |
| --------- | ----------------- | -------- | ------ | ------- |
| `sharp`   | 0 / 0             | 0        | 0      | 0       |
| `subtle`  | 1 / 2px           | 3px      | 4px    | 0       |
| `rounded` | 4 / 4px           | 6px      | 8px    | 8px     |

Use `rounded-artwork` or `var(--vega-radius-artwork)` for a poster, its placeholder and its overlay. Avatars, ordinary badges, buttons and menus follow the preset. The avatar image, fallback and border inherit the frame's corners. Reserve fully rounded shapes for counts, switches, status dots and timed carousel indicators. Manual rail indicators stay straight in every preset.

The `/radius` entry exports `radiusPresets`, `RadiusPreset`, `defaultRadiusPreset` and `isRadiusPreset`. Apps can persist a preference locally and apply it before first paint.

## Loading asynchronous content

Follow the [loading requirements](../../docs/vega-direction.md#loading-and-reveal) for each missing region.
Import `typography.css` and `motion.css` as shown above. Registry consumers can install `@vega/reveal`
to get both the reveal and skeleton modules.

```tsx
import { Pending } from "@jackkkonggg/vega-web/reveal"
import { TextLineSkeleton } from "@jackkkonggg/vega-web/skeleton"

;<Pending
  value={count}
  fallback={<TextLineSkeleton type="metadata" width="8ch" />}
>
  {(value) => <div data-vega-type="metadata">{value} results</div>}
</Pending>
```

Only `undefined` means pending. Zero, false, null and empty arrays are results. For explicit request
states use `<Reveal ready={status !== "pending"} fallback={<RowSkeleton />}>…</Reveal>` from the same
module and render errors and empty states inside it. Keep the boundary mounted in one layout slot.
Use the same grid or flex component for both branches. Keep geometry on the inner layout and give
the fallback the final line heights, widths and aspect ratios. The outgoing layer is inert and fades
for one linear snap after a sustained wait. A missing motion token or reduced motion skips the fade.

## Content and action layout

Use `layout="fit"` on `RadioCard` and `ToggleCard` for an independent filter row.
Both default to `fill` for grids. Standalone `Toggle` and `SelectTrigger` fit their current
content by default. Use `layout="fill"` for a form field or fixed column. A compact
trigger caps at 16rem including the caret. Size the popup independently for long choices.
A status label set accepts `maxWidth` in pixels. An omitted detail and a null detail
use the same label layout.

Use `AnimatedSize` from `/button` to fit both dimensions, or pass `axis="width"` or
`axis="height"` to constrain the change. Height mode fills the available width for wrapped text.
`AnimatedContent` defaults to a horizontal row and animates width. The ordinary button already
uses it for text and label sets. Keep growing controls outside the clipped content slot.
Use `ActionGroup` from `/button-group` for independent actions with an 8 px default gap.
Use `ButtonGroup` for joined segments, or `SplitButton` for an action with a wrapped menu trigger.
The halves of a joined control stay together. The package also holds popup triggers still; the
[shared rules](../../docs/vega-direction.md#interactions) now ask a closed trigger to answer like any button. Use matching sizes for text and icon buttons.

```tsx
import { Button, ProgressButton } from "@jackkkonggg/vega-web/button"
import { ActionGroup } from "@jackkkonggg/vega-web/button-group"

;<ActionGroup>
  <ProgressButton progress={fraction}>{status}</ProgressButton>
  <Button variant="secondary">Cancel</Button>
</ActionGroup>
```

Progress is a fraction from 0 to 1. The fill stays inside the button without taking space.
For a custom option row, place `SelectionIndicator` from `/selection-indicator` inside a
relatively positioned container and pass `selected`. Select already paints its own leading stripe.

`ExpandablePanel` from `/expandable-panel` wraps a single accordion item with a `label` and
children. `AdaptivePopover` from `/adaptive-popover` accepts a `trigger` element, `title` and
children. Pass `compact` from the host layout to use a bottom sheet on small screens. Both
support controlled `open` and `onOpenChange`. Keep form state above the responsive boundary
when it must survive a change of presentation.

## Motion and changing icons

Follow the [shared design and motion requirements](../../docs/vega-direction.md#design-and-motion-requirements).
Use a single `MorphIcon` for two related states of the same control. Keep it mounted, give the parent an accessible name and expose the state on the parent. The icon is decorative. It draws the initial state on the server and interpolates its path over 150 ms. Reversing begins at the visible shape. Keyboard changes and Reduce Motion skip interpolation.

| `name`         | `active={false}` | `active={true}` |
| -------------- | ---------------- | --------------- |
| `plus-close`   | Add              | Close           |
| `plus-check`   | Add              | Saved           |
| `play-pause`   | Play             | Pause           |
| `chevron`      | Collapsed        | Expanded        |
| `search-close` | Search           | Close search    |
| `plus-minus`   | Expand           | Collapse        |
| `minus-check`  | Mixed            | Checked         |

Use `<PopoverContent frequency="frequent">` for a search or profile menu. Anchored menus, popovers and selects fade in over `ui`, moving 6 px from the trigger edge and scaling from 96%. They close over `snap`. Keyboard activation settles immediately. Select options meet the panel edges, with a 2 px foreground stripe and a check on the selected row. Import `Dialog` from `/dialog`, `Sheet` from `/sheet` and `Accordion` from `/accordion`. Keep the trigger and content mounted together so the primitive can handle dismissal and focus.

## Manual rails

Use `Rail` from `@jackkkonggg/vega-web/rail` with `rail.css`. A horizontal swipe advances at most one page. Keep horizontal overflow and native snapping enabled from the first trackpad sample. Chrome owns movement, momentum and reversal. Small movements can settle back in place. Offer adjacent page boundaries and refresh them on scroll end. Keep vertical scrolling on the surrounding page. Do not wrap a rail in a wheel or touch interceptor. All visible rows count, so three columns and two rows advance six items. A short last page ends flush. The 12×2 px dashes have 4 px gaps and jump directly to a page. Focus the track to use the arrow keys, Home or End. Pass `start` to open a collection at a specific item.

A split button paints its shared edge once. The resting edge matches the outline, and either half can highlight it.

Rails containing artwork leave room for activation, lift and the outer ring. Keep the frame outside the image crop. When building a custom scrolling surface, leave enough room for a control at the edge to finish its hover and release. Keep clipping on the image or the progress fill itself.

For a fixed-width single-row preview, pass `ref={attachRailPaging}` from the same entry point to the scroll container. Set `scroll-snap-type: x mandatory` and match any inline padding with scroll padding. The package counts only fully visible cards. A static grid without horizontal overflow keeps its usual scrolling.

Manual marks are 12 × 2 px with a 4 px visible gap on both pointer and touch screens. Each target is 16 px wide and 48 px tall. Long strips scroll horizontally to keep the selected page visible and leave space for the heading.

## Timed hero carousels

Import `rail.css` and place `HeroControls` last inside `HeroActions`. The dots and play/pause button sit at the trailing edge of the action row. Use the carousel button alone to change `playing`. The split button's popover contains playback settings and temporarily holds the clock.

For longer replacements such as release alerts, set `data-hero-action="extended"` on the button and keep its icon mounted. Label optional metadata with `data-hero-detail`. The row hides that detail at 620 px and below, then shows only the icon below 480 px. Keep the complete action name on the button.

```tsx
import { Button } from "@jackkkonggg/vega-web/button"
import { SplitButton } from "@jackkkonggg/vega-web/button-group"
import { HeroActions, HeroControls } from "@jackkkonggg/vega-web/hero-controls"
import { MorphIcon } from "@jackkkonggg/vega-web/morph-icon"

;<HeroActions>
  <SplitButton trigger={playbackOptions}>
    <Button
      size="lg"
      data-hero-action="primary"
      aria-label="Play"
      onClick={play}
    >
      {playIcon}
      <span data-hero-label>Play</span>
    </Button>
  </SplitButton>
  <Button
    size="lg"
    variant="secondary"
    data-hero-action="secondary"
    aria-label="More info"
    onClick={openDetails}
    labelSet={{ value: "More info", icon: infoIcon }}
  />
  <Button
    size="icon-lg"
    variant="secondary"
    aria-label="Watchlist"
    aria-pressed={saved}
    onClick={toggleSaved}
  >
    <MorphIcon name="plus-check" active={saved} />
  </Button>
  <HeroControls
    slides={slides}
    skipped={skipped}
    active={active}
    playing={playing}
    running={visible && !occupied && !loading}
    onSelect={selectSlide}
    onTogglePlaying={() => setPlaying(!playing)}
    onElapsed={advance}
  />
</HeroActions>
```

- Give each slide a stable `key` and a `title` for its accessible name. `active` and `onSelect` use zero-based indices in the original array. `skipped` is a set of unavailable keys. Controls disappear when fewer than two slides are available. If the active slide becomes unavailable, navigation stays usable and the clock waits for the host to select a replacement.
- The active fill is the clock. It calls `onElapsed` after `intervalMs` (8,000 by default). The host picks the next slide, loads its artwork and handles swipes. Keep the controls mounted outside the changing slide layers.
- `playing` records user intent. Set `running` to false when the page or hero is hidden, the menu is open, or the slide content has hover or focus. Leave the controls themselves operable. The fill resumes where it stopped. Start with `playing` false for users who prefer reduced motion and pause when they enable it. The active mark stays static if they choose to play. The clock pauses automatically while the document is hidden or the user scrubs the dots.
- Mark the split button's dropdown button with `data-hero-action="trigger"`. The row hides secondary labels first, then primary labels as space shrinks. Keep an icon and an accessible name on each action. Use `data-hero-compact` on a secondary icon that should only appear when its label is hidden.

Use `<MorphIcon name="chevron" active={open} />` on the playback trigger. Keep playback quality choices in the menu. The package’s `hero.fixture.tsx` demonstrates a single autoplay control and a Watchlist action that keeps one morphing icon at every width.

For hero artwork, put the slides inside `.vega-hero` and the decorative backdrop images inside `.vega-hero-art` with `aria-hidden="true"` on their container. Keep the outgoing and incoming images mounted and set `aria-current="true"` on the active image for a 500 ms linear fade. Use `.vega-hero-title` on the heading that contains the logo, `.vega-hero-facts` on `Facts`, and `.vega-hero-synopsis` on the description. Use `data-vega-type="metadata"` for years and durations, `label` for genres and `body-sm` for the synopsis.

Use `MediaCard` from `/media-card` with `href`, `artwork`, optional caption children and a `variant` (default `portrait`). For custom markup set `data-poster="landscape"` or `data-poster="portrait"` on the artwork clip inside a `data-artwork-frame` wrapper. Landscape images zoom to 104% on hover and portraits lift two pixels with a brighter ring. The link or button enclosing the card compresses to 98% on press. For an ordinary SDK carousel, import `Carousel` and its parts from `/carousel`. Its default `CarouselPlayToggle` morphs between play and pause. Use a single clock per carousel.

## Choosing controls

- Use `Tabs` for sections with separate content. For pages with their own URLs, render each trigger as a link and set `activation="manual"` so arrow keys move focus and Enter follows the link. Use `ToggleGroup` for display options such as list and grid.
- Use `RadioCard` inside `RadioGroup` for one selection. Use `ToggleCard` for settings that can change independently. Both come from `/radio-card`.
- Import `ChartContainer`, tooltips and legends from `/chart` with Recharts 3.8 or newer in the 3.x series. Use the same Recharts installation for the series and axes. Set a height on the container before measurements arrive. Keep each series key stable when data is reordered.
- Use `CountBadge` in a fixed tab column or an absolutely positioned corner. The badge stays circular for one digit and grows into a pill for longer counts.
- `CopyButton` tracks pending and copied states and clears its timer when the component unmounts. Supply the clipboard operation and render the action with the provided `copy` handler. When creating a new value and copying it in one action, `useCopyFeedback` accepts the operation at click time. `OverflowTooltip` observes the available space, text and font changes. Attach its ref to the clipped element and enable the host tooltip only when `overflowing` is true.
- `Facts` wraps a row of metadata and hides the first divider on each line. `Rail` lays out one or two rows of cards and manages paging and keyboard navigation. Import `rail.css` when using a rail. Set `--rail-columns` and `--rail-rows` on the track for custom breakpoints.

## Layout stability is required

Buttons fit the visible label and icon on the first render. Use `labelSet={{ value, icon }}` for changing faces. The optional legacy `labels` array no longer determines the width. On change, the measured width animates over `ui` and brings neighbouring controls with it. A second change reverses from the current width. Keyboard activation and Reduce Motion settle immediately. Keep pending placeholders matched to the current face and keep the button height stable. Use `layout: "status"` with optional `detail` for a meter and up to two lines.

```tsx
import { Button } from "@jackkkonggg/vega-web/button"
import { SplitButton } from "@jackkkonggg/vega-web/button-group"

;<SplitButton trigger={optionsTrigger}>
  <Button labelSet={{ value: saved ? "Saved" : "Save" }} onClick={save} />
</SplitButton>
```

For a chip, render the optional glyph conditionally inside `AnimatedContent`.
Remove its wrapper and gap when absent. A status button fits the current
glyph or meter. Reserve aligned check columns for menu lists. In an intrinsic
select, cap the measured text and keep the caret outside it. A form field
can fill its column. Use explicit grid columns only for comparable cells.

Add a browser geometry case for new stateful controls. Check narrow and wide layouts and measure the positions of adjacent controls as well as the one that changes. Interaction-driven shifts can be excluded from the browser’s CLS score and still move a click target.

## Layout checks

Run `pnpm test:vega` from the UI root. For [screen review](../../docs/vega-preferences.md)
import the audit in a browser test. The default check covers action groups
and progress tracks. Pass selectors for page-specific relationships.

```ts
import { auditVegaLayout } from "@jackkkonggg/vega-web/audit"

const issues = await page.evaluate(auditVegaLayout, {
  rows: '[data-slot="action-group"]',
  centeredLabels: 'button[data-rule-state="neutral"]',
  gutters: ["#interests, #channels"],
  frames: "#first [data-artwork-frame], #last [data-artwork-frame]",
  tracks: '[data-testid="watch-progress"]',
  flushTo: "[data-artwork-frame]",
})
expect(issues).toEqual([])
```

Use `centeredLabels` on text-only states. Check the selected control again
after clearing it and compare its width to the initial width. The text range
check detects a spare slot on one side. To catch symmetric excess, compare
the glyph, text, gap and inline padding to the measured control width.

Each gutter selector must match at least two visible sections. Choose frames
intended to be fully visible, excluding partial rail previews. Check at rest,
on hover and during press. Use `flushTo` for the ancestor whose sides and
bottom should meet the track. Inspect optical alignment separately.

## Build and distribute

Run these commands from the UI repository. The package test builds the registry components, compiles the consumer fixture and exercises the real Tailwind styles in Chromium.

```sh
pnpm registry:build
pnpm --filter @jackkkonggg/vega-web exec playwright install --only-shell chromium
pnpm --filter @jackkkonggg/vega-web test
pnpm --filter @jackkkonggg/vega-web pack --pack-destination /tmp
```

For a local preview, install the resulting tarball with a relative `file:` dependency. Switch back to the registry version before committing the consumer lockfile.


Use `<ActionGroup wrap>` to wrap independent controls with an 8-unit gap on both axes.
Match the outer edges of fields, selectors, tabs and segmented controls to the default 40-unit
button. Standard touch controls occupy at least 48 units. Keep joined groups together when wrapping.
