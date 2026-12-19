# Vega Native

Vega’s React Native package for iOS and macOS. It shares the web system’s colors, radii and 23 typography roles through `@jackkkonggg/vega-tokens`. The Apple catalog pairs React 19.2, React Native 0.83.10 and react-native-macos 0.83.1.

## Install in a native app

In this workspace, add `@jackkkonggg/vega-native` with the `workspace:*` range. To use the unpublished package elsewhere, run `pnpm pack --pack-destination <directory>` in each of `packages/vega-tokens`, `packages/vega-ui` and `packages/vega-native`. Install the three tarballs and point your package manager’s `@jackkkonggg/vega-tokens` and `@jackkkonggg/vega-ui` overrides at the local tarballs. The [consumer check](../../apps/native-catalog/scripts/check-consumer.mjs) demonstrates the install and bundles both Apple renderers.

Install `react-native-svg` as a direct application dependency. The catalog uses 15.16.2 and the Mac app uses 15.15.5. Keep a single copy of the renderer. The `/controls` and `/chart-plot` entry points use React Native and SVG without the VegaNative pod. For the complete package, run `pod install` in each Apple target. Hosts that declare pods manually should include both entries and adjust the paths to their node_modules directory.

```ruby
pod 'RNSVG', :path => '../node_modules/react-native-svg'
pod 'VegaNative', :path => '../node_modules/@jackkkonggg/vega-native'
```

For the macOS 0.83.1 renderer, copy the [renderer patch](patches/react-native-macos@0.83.1.patch) into the consuming workspace and register it under `pnpm.patchedDependencies["react-native-macos@0.83.1"]` before installing pods. It aligns clickable text with its glyphs, refreshes cursor regions when controls are disabled or clipped, and uses an AppKit secure text field so password inputs can receive focus safely. This workspace already applies it.

Add `Onest.ttf`, `IBMPlexMono-500.ttf` and `IBMPlexMono-600.ttf` from the package’s `assets/fonts` directory to the host’s Copy Bundle Resources phase. Register the bundled fonts before mounting React. The [catalog host](../../apps/native-catalog/apple/CatalogHost.mm) uses Core Text on both platforms. For custom native text, use the package’s `nativeTextStyle(role, width)`. It maps the shared type role to the registered PostScript face for each IBM Plex Mono weight. The Phosphor glyphs travel with the Metro bundle.

On macOS, use the react-native-macos renderer for both application and dependency imports of `react-native`. The [catalog Metro configuration](../../apps/native-catalog/metro.config.cjs) shows how both renderers can share one entry point. The VegaNative pod provides scroll-edge masks and message blur on both platforms, and scopes accessibility to the foreground overlay on AppKit.

## Controls and layout stability

Version 0.3 defaults to `sharp` on both iOS and macOS. To keep the previous token radii, pass `value="rounded"` to `VegaRadiusProvider`. The intermediate preset is `subtle`. Place the appearance and radius providers above each window’s `OverlayHost` so panels inherit the same choices. Count badges, switches, radio indicators and timed carousel marks retain circular ends. Ordinary badges, avatars and manual carousel controls follow the preset.

A state change must preserve the control’s dimensions and its neighbours’ positions. Set `labelSet` on a changing button and give its pending state the same size, labels and icon slot. The first Yoga pass measures all alternatives. A status with unknown text uses a fixed slot for an indicator and up to two lines. Supply `detail: null` on states that temporarily have no second line when another state has one.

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
        labelSet={{ value: verb, labels: ["Play", "Resume"], icon: playIcon }}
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

## Interaction and motion

Use the [shared Vega rules](../../docs/vega-direction.md) on both Apple platforms. A standalone button presses to 98% in 70 ms and releases over 300 ms. Joined controls, navigation and overlay anchors keep their geometry. A switch thumb travels for 300 ms while its colors change in 150 ms. Tabs swap their content immediately. Counts update in place and skeletons stay still. AppKit keyboard actions and the system’s Reduce Motion setting skip transitions.

Use `MorphIcon` from the root package or `/controls` when one action changes state. Keep the same icon mounted, change `active`, and put the accessible name and state on the surrounding control. It uses the same SVG geometry as the web package. Each 150 ms morph reverses from its current shape. The supported pairs are `plus-check`, `minus-check`, `plus-minus`, `play-pause`, `chevron` and `search-close`. Use `active={true}` for the second shape, or the expanded chevron. Switch to a short opacity fade if the two glyphs have no meaningful common shape.

```tsx
import { Button, MorphIcon } from "@jackkkonggg/vega-native/controls"

<Button
  variant="secondary"
  accessibilityState={{ selected: saved }}
  onClick={toggleSaved}
  labelSet={{
    labels: ["Watchlist", "In watchlist"],
    value: saved ? "In watchlist" : "Watchlist",
    icon: <MorphIcon name="plus-check" active={saved} />,
  }}
/>
```

Use `PopoverContent frequency="frequent"` for search or profile menus. Anchored frequent menus and option lists open immediately and fade out over 150 ms. An occasional anchored menu such as playback settings scales from 96% at the trigger over 150 ms. Dialogs enter from 98% over 300 ms and exit in 150 ms. Sheets enter over 500 ms and leave over 300 ms. Touch menus retain their native swipeable drawer presentation on iPhone.

### Artwork and carousels

Wrap an image in `PosterFrame` inside its existing pressable. It clips to the selected corners and draws a 1 pt inset edge that brightens from 10% to 85% white on hover. Pass `highlighted` for an equivalent host-controlled emphasis. Keep the pressable stationary and place its accessible label and keyboard focus ring outside the cropped art.

Use `CarouselPager` inside `Carousel` for manual browsing. It follows the same one-based pages as the previous and next controls. Put `HeroControls` at the trailing edge of a timed hero’s action row. It takes zero-based indices into the original slides, including when `skipped` hides a set of keys. Pass a visible active slide. Users can tap or drag across the marks, use the Mac arrow keys, Home and End, or adjust the selected title with VoiceOver.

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

Share `playing` with the playback menu’s switch. Start paused when Reduce Motion is enabled, and pause if it becomes enabled. The host can still honor an explicit request to play. `running` pauses the current interval without changing that preference. One linear clock drives the fill and calls `onElapsed` after 8 seconds by default. Set `intervalMs` to override that duration. The clock stops while the app is inactive and resumes when the app returns. The host chooses the next title and supplies its artwork.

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
