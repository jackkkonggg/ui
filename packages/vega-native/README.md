# Vega Native

Read [Vega taste](../../docs/vega-taste.md) for design decisions,
[typography rules](../../apps/v4/content/docs/%28root%29/typography-rules.mdx) for text roles and
[motion review](../../docs/vega-direction.md#motion-review) for interaction checks.

Vega’s React Native package for iOS and macOS. It shares the web system’s colors, radii and 23 typography roles through `@jackkkonggg/vega-tokens`. The Apple catalog pairs React 19.2, React Native 0.83.10 and react-native-macos 0.83.1.

Review [Vega design preferences](../../docs/vega-preferences.md) when composing native screens.

## Install in a native app

In this workspace, add `@jackkkonggg/vega-native` with the `workspace:*` range. In other apps, [configure GitHub Packages](https://github.com/jackkkonggg/ui/blob/main/docs/vega-packages.md) and run `pnpm add --save-exact @jackkkonggg/vega-native`. The package pins its shared models and tokens. The [consumer check](../../apps/native-catalog/scripts/check-consumer.mjs) demonstrates the install and bundles both Apple renderers.

Install `react-native-svg` as a direct application dependency. The catalog uses 15.16.2 and the Mac app uses 15.15.5. Keep a single copy of the renderer. The `/controls` and `/chart-plot` entry points use React Native and SVG without the VegaNative pod. For the complete package, run `pod install` in each Apple target. Hosts that declare pods manually should include both entries and adjust the paths to their node_modules directory.

```ruby
pod 'RNSVG', :path => '../node_modules/react-native-svg'
pod 'VegaNative', :path => '../node_modules/@jackkkonggg/vega-native'
```

For the macOS 0.83.1 renderer, copy the [renderer patch](patches/react-native-macos@0.83.1.patch) into the consuming workspace and register it under `pnpm.patchedDependencies["react-native-macos@0.83.1"]` before installing pods. It aligns clickable text with its glyphs, refreshes cursor regions when controls are disabled or clipped, and uses an AppKit secure text field so password inputs can receive focus safely. This workspace already applies it.

### Transition view and react-strict-dom

The [react-strict-dom patch](patches/react-strict-dom@0.0.55.patch) hands CSS transitions and `@starting-style` to
`TransitionView` from `@jackkkonggg/vega-native/transition`, a Core Animation view. Register the patch as above, under
`react-strict-dom@0.0.55`. React Native's codegen reads this package's `codegenConfig` in every host, so each Podfile
needs the view's pod beside `VegaNative`, or without it:

```ruby
pod 'VegaNativeTransition', :path => '../node_modules/@jackkkonggg/vega-native'
```

Import `@jackkkonggg/vega-controls/register-transitions` once in the entry file, before anything renders.

Add `Onest.ttf`, `IBMPlexMono-500.ttf` and `IBMPlexMono-600.ttf` from the package’s `assets/fonts` directory to the host’s Copy Bundle Resources phase. Register the bundled fonts before mounting React. The [catalog host](../../apps/native-catalog/apple/CatalogHost.mm) uses Core Text on both platforms. For custom native text, use the package’s `nativeTextStyle(role, width)`. It maps the shared type role to the registered PostScript face for each IBM Plex Mono weight. The Phosphor glyphs travel with the Metro bundle.

On macOS, use the react-native-macos renderer for both application and dependency imports of `react-native`. The [catalog Metro configuration](../../apps/native-catalog/metro.config.cjs) shows how both renderers can share one entry point. The VegaNative pod provides scroll-edge masks and message blur on both platforms, and scopes accessibility to the foreground overlay on AppKit.

## Loading asynchronous content

Follow the [loading requirements](../../docs/vega-direction.md#loading-and-reveal) on iOS and macOS.
Import `Skeleton`, `TextLineSkeleton`, `Pending` and `Reveal` from the package root or `/controls`.
Keep the region mounted and reuse its layout. Text placeholders follow the role, viewport and font scale.

```tsx
<Pending value={count} fallback={<TextLineSkeleton type="metadata" width={88} />}>
  {(value) => <Text type="metadata">{value} results</Text>}
</Pending>
```

Only `undefined` means pending. For explicit loading, error and empty states use
`<Reveal ready={!loading} fallback={<Skeleton height={40} />}>…</Reveal>` around a 40-unit field.
Keep its label visible. Fade the outgoing placeholder for one linear snap after a sustained wait.
Preserve data during refresh. Reduce Motion, keyboard input and fast reads settle immediately.

## Controls and layout stability

Version 0.3 defaults to `sharp` on both iOS and macOS. To keep the previous token radii, pass `value="rounded"` to `VegaRadiusProvider`. The intermediate preset is `subtle`. Place the appearance and radius providers above each window’s `OverlayHost` so panels inherit the same choices. Count badges, switches, radio indicators and timed carousel marks retain circular ends. Ordinary badges and avatars follow the preset. Manual rail dashes stay straight.

Buttons measure the current face in Yoga. Use `labelSet={{ value, icon }}` for a changing label and glyph, or `layout: "status"` with optional `detail` for a two-line action. As the face changes, animate its width on `ui` and let the row move with it. Preserve height and the split seam. Pending controls use their current face. Keyboard input and Reduce Motion settle immediately.

```tsx
import {
  Button,
  SplitButton,
  VegaAppearanceProvider,
  VegaRadiusProvider,
} from "@jackkkonggg/vega-native/controls"

<VegaAppearanceProvider value="dark">
  <VegaRadiusProvider value="sharp">
    <SplitButton trigger={menuTrigger}>
      <Button
        size="lg"
        pending={loading}
        onClick={play}
        labelSet={{ value: verb, icon: playIcon }}
      />
    </SplitButton>
    <Button
      size="lg"
      variant="secondary"
      labelSet={{ layout: "status", value: progress, icon: meter }}
    />
  </VegaRadiusProvider>
</VegaAppearanceProvider>
```

Use `Input variant="ghost"` inside a search bar or field group that draws its own focus ring and border.

Use `Button variant="overlay"` for actions placed over artwork. Its tinted background keeps the label legible as the image changes.

Use `RadioCard` inside `RadioGroup` for a single choice and `ToggleCard` for independent choices. The default group has one Tab stop. Use `tabStops="all"` when the window’s key loop visits every choice. For page navigation, `TabsList activation="manual"` moves focus without opening a page until the user activates the tab. Pass `previousValue` to a newly mounted list to carry the indicator across pages. When a new panel gives focus to an input, set `focusOnPress={false}` on its trigger so the tab leaves focus there. Use a fixed tab allocation around a changing `CountBadge`. Test changes at the minimum and normal window sizes, including the frame of the next action.

For a live graph with an existing scale model, use `ChartPlot` from `@jackkkonggg/vega-native/chart-plot`. Its `project` callback receives the plot width and height after insets. Return axis ticks and the bars, paths and markers to paint. Each continuous run gets its own path so missing samples leave a gap.

### Intrinsic controls

Use `layout="fit"` on `RadioCard` and `ToggleCard` for independent filters.
The default `fill` keeps each card in its grid cell. A standalone `SelectTrigger`
fits a single line up to 256 points including its caret. A trigger in a `Field`
or with a specified width fills its column. Use `layout="fit"` or `layout="fill"`
to choose explicitly. Status labels cap the face at 148 points without detail
and 192 with detail. Set `maxWidth` in a status `labelSet` for a different cap.

A compact action fits its visible children. Omit a missing mark and its gap.
Keep both sides of an unmarked chip equal. Use the current icon width for
Download and the ring width while progress is visible. Only reserve a common
slot for a pair that always has a glyph. In a filter row, fit each independent
choice. Keep equal columns for an intentional grid. Test wrapping inside a
panel narrower than the window, including keyboard movement across rows.

## Interaction and motion

Use the [shared Vega rules](../../docs/vega-direction.md) on both Apple platforms. Independent buttons grow to 102% on pointer hover, compress to 98% in 150 ms and release over 300 ms. Leave room at the edges for that movement. A closed popup’s trigger, a select’s trigger and a radio card answer the same way. A trigger stays still while its popup is open, and so does a busy control. Pass `pressFeedback={false}` to a `Button` that is structural navigation. `ButtonGroup` keeps its segments stationary and owns each outlined seam once, including vertical groups. An active neighbor can highlight the shared border. Each half of a `SplitButton` answers alone, with everything it holds: it grows away from the seam under the pointer and compresses toward it on press. A disabled or pending half, and one whose menu is open, keeps still.

Use `ActionGroup` for separate actions in a row. Its default gap is 8 points. Pair text and icon sizes by suffix, such as `size="lg"` and `size="icon-lg"`. The xs, sm, default and lg controls have minimum heights of 24, 32, 40 and 48 points. Their matching icon slots are 12, 16, 16 and 20 points. Use `ProgressButton progress={fraction}` to show a 0–1 progress value at the bottom edge without changing button geometry.

Buttons fit the current label automatically. Use `AnimatedContent` for custom inline content, including a numeric `gap`, and `AnimatedSize` for an intrinsic view. The former defaults to `axis="width"` and the latter to `axis="both"`. Use `axis="height"` for wrapped text in a full-width column. Keep the measurement view independent of the dimension it animates. The first layout settles immediately. Later changes take 300 ms, move adjacent controls and can reverse in flight. Put focus rings and outward transforms outside the measured clip. Match asynchronous fallback geometry with `Pending` and `Reveal`.

Use `DisclosurePanel open={open}` for expanding and collapsing content. `Popover` and `PopoverContent` already adapt placement to the available space. Use `SelectionIndicator selected={selected}` for the same absolute two-point leading edge as a selected option.

A switch thumb travels for 300 ms while its colors change in 150 ms. Tabs swap their content immediately. Counts update in place and skeletons stay still. AppKit keyboard actions and the system’s Reduce Motion setting skip transitions.

Use `MorphIcon` from the root package or `/controls` when one action changes state. Keep the same icon mounted, change `active`, and put the accessible name and state on the surrounding control. It uses the same SVG geometry as the web package. Each 150 ms morph reverses from its current shape. The supported pairs are `plus-check`, `minus-check`, `plus-minus`, `plus-close`, `play-pause`, `chevron` and `search-close`. Use `active={true}` for the second shape, or the expanded chevron. Switch to a short opacity fade if the two glyphs have no meaningful common shape.

```tsx
import { Button, MorphIcon } from "@jackkkonggg/vega-native/controls"

<Button
  variant="secondary"
  accessibilityState={{ selected: saved }}
  onClick={toggleSaved}
  labelSet={{
    value: saved ? "In watchlist" : "Watchlist",
    icon: <MorphIcon name="plus-check" active={saved} />,
  }}
/>
```

Use `PopoverContent frequency="frequent"` for search or profile menus. Anchored menus and option lists fade in over 300 ms, scale from 96% and travel 6 points from the trigger edge. They close over 150 ms. Use the exported `popupMotion` values in native overlay hosts. Select rows meet the panel edges and mark the selected value with a 2-point foreground stripe and a check. Dialogs enter from 98% over 300 ms and exit in 150 ms. Sheets enter over 500 ms and leave over 300 ms. Touch menus retain their native swipeable drawer presentation on iPhone.

### Artwork and carousels

Wrap the image in `PosterArtwork` inside `PosterFrame` for landscape zoom. Keep the image crop inside the moving frame. Use `variant="portrait"` for a two-point lift and a one-point ring. Leave room inside the scroll viewport for the entire raised frame and its ring, including the first and last items of every row. Compensate with outer margins to preserve card positions and page width. Keep keyboard focus outside the clip. Pass `highlighted` for host-controlled emphasis. The frame compresses to 98% on press. Spread `posterClearance(itemWidth, itemHeight, "portrait")` on a horizontal `ScrollView` or `FlatList` to pair negative viewport margins with equal content padding. Use the largest item dimensions in a mixed row. Merge both styles with existing list styles and calculate the page pitch from the original content width. Keep ancestor clips outside the expanded viewport.

Use `CarouselPager` inside `Carousel` for manual browsing. For a virtualized media rail use `RailPager` and `railPagingProps` from `/controls`. Supply a one-based `page`, `count`, `label(page)` and `onPageChange(page, animated)`. Spread `railPagingProps(pageWidth)` on the horizontal list, including one trailing column gap in its viewport and page width. One swipe advances all complete columns and rows. Tap a dash to jump to its page or scrub horizontally across the strip. Vertical gestures stay with the enclosing scroll view. Marks measure 12×2 on a 16-point pitch. Their targets stay 28 points tall on Mac and 48 on touch.

React Native macOS 0.83.1 needs [VegaRailSwipe.swift](macos/VegaRailSwipe.swift) in the host target. For a horizontal gesture over an opted-in list with room to scroll, send the negated horizontal scrolling delta to `move(by:)`, call `finish(cancelled:)` on release and consume that gesture’s momentum. Pass the shared snap duration in seconds and easing curve. Use `VegaRailWheel` for ticks without phases. Leave vertical gestures and their momentum to the page. The host retains its window history.

SwiftUI hosts can compile [VegaRailPaging.swift](apple/VegaRailPaging.swift) directly or copy the exported source when generating their design adapters. Apply `.scrollTargetBehavior(VegaRailPaging(count: columnCount, gap: columnGap))` to a horizontal row of evenly spaced columns. `VegaRailDash` supplies the manual mark dimensions.

Put `HeroControls` at the trailing edge of a timed hero’s action row. It takes zero-based indices into the original slides, including when `skipped` hides a set of keys. Pass a visible active slide. Users can tap or drag across the marks, use the Mac arrow keys, Home and End, or adjust the selected title with VoiceOver.

```tsx
import { HeroControls } from "@jackkkonggg/vega-native/controls"

<HeroControls
  slides={slides}
  active={index}
  playing={playing}
  running={visible && !occupied && !loading}
  onSelect={selectSlide}
  onTogglePlaying={togglePlaying}
  onElapsed={advance}
/>
```

Use the carousel button alone to change `playing`. Opening Play options temporarily holds the clock. Start paused when Reduce Motion is enabled, and pause if it becomes enabled. The host can still honor an explicit request to play. `running` pauses the current interval without changing that preference. One linear clock drives the fill and calls `onElapsed` after 8 seconds by default. Set `intervalMs` to override that duration. The clock stops while the app is inactive and resumes when the app returns. The host chooses the next title and supplies its artwork.

## Use the provider settings form

Mount one `OverlayHost` in a container that fills the application window. It positions Select menus and confirmations and returns focus after dismissal. Supply a stable storage adapter implementing asynchronous `getItem` and `setItem`. The catalog uses AsyncStorage. Give each independent settings surface its own storage key.

```tsx
import AsyncStorage from "@react-native-async-storage/async-storage"
import { OverlayHost } from "@jackkkonggg/vega-native"
import { ProviderSettingsForm } from "@jackkkonggg/vega-native/provider-settings"

export default function Settings() {
  return (
    <OverlayHost>
      <ProviderSettingsForm
        storage={AsyncStorage}
        storageKey="player.provider-settings.v1"
      />
    </OverlayHost>
  )
}
```

The form validates and trims provider names, confirms both values together and retains the draft when a write fails. `Select` accepts `label`, `value`, `options` and `onValueChange`. It opens a touch sheet on iOS and an anchored keyboard-operable list on macOS. The main entry exports the native controls, calendar, charts, navigation, layout, messaging, and feedback components. The catalog’s Usage and View code sections show their public names and exact bundled source.

The web registry’s settings block owns the shared value model. After editing it, run `pnpm --filter @jackkkonggg/vega-native generate:model`. Packing the native package checks that its copy matches the registry. See the [catalog guide](../../apps/native-catalog/README.md) for launch and UI test commands.


Use `<ActionGroup wrap>` to wrap independent controls with an 8-unit gap on both axes.
Match the outer edges of fields, selectors, tabs and segmented controls to the default 40-unit
button. Standard touch controls occupy at least 48 units. Keep joined groups together when wrapping.
