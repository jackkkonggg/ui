# Vega Native

Vega’s React Native package for iOS and macOS. It shares the web system’s colors, radii and 23 typography roles through `@jackkkonggg/vega-tokens`. The Apple catalog pairs React 19.2, React Native 0.83.10 and react-native-macos 0.83.1.

## Install in a native app

In this workspace, add `@jackkkonggg/vega-native` with the `workspace:*` range. To use the unpublished package elsewhere, run `pnpm pack --pack-destination <directory>` in each of `packages/vega-tokens`, `packages/vega-ui` and `packages/vega-native`. Install the three tarballs and point your package manager’s `@jackkkonggg/vega-tokens` and `@jackkkonggg/vega-ui` overrides at the local tarballs. The [consumer check](../../apps/native-catalog/scripts/check-consumer.mjs) demonstrates the install and bundles both Apple renderers.

Install `react-native-svg@15.16.2` as a direct application dependency. Run `pod install` in each Apple target after adding the packages. If your host declares pods manually, include both entries and adjust their paths to your node_modules directory.

```ruby
pod 'RNSVG', :path => '../node_modules/react-native-svg'
pod 'VegaNative', :path => '../node_modules/@jackkkonggg/vega-native'
```

For the macOS 0.83.1 renderer, copy the [renderer patch](patches/react-native-macos@0.83.1.patch) into the consuming workspace and register it under `pnpm.patchedDependencies["react-native-macos@0.83.1"]` before installing pods. It aligns clickable text with its glyphs, refreshes cursor regions when controls are disabled or clipped, and uses an AppKit secure text field so password inputs can receive focus safely. This workspace already applies it.

Add `Onest.ttf`, `IBMPlexMono-500.ttf` and `IBMPlexMono-600.ttf` from the package’s `assets/fonts` directory to the host’s Copy Bundle Resources phase. Register the bundled fonts before mounting React. The [catalog host](../../apps/native-catalog/apple/CatalogHost.mm) uses Core Text on both platforms. For custom native text, use the package’s `nativeTextStyle(role, width)`. It maps the shared type role to the registered PostScript face for each IBM Plex Mono weight. The Phosphor glyphs travel with the Metro bundle.

On macOS, use the react-native-macos renderer for both application and dependency imports of `react-native`. The [catalog Metro configuration](../../apps/native-catalog/metro.config.cjs) shows how both renderers can share one entry point. The VegaNative pod provides scroll-edge masks and message blur on both platforms, and scopes accessibility to the foreground overlay on AppKit.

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
