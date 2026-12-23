# Vega Native

The React Native parts of Vega's controls on iOS and macOS, for [Vega Controls](../vega-controls/README.md) and the Vega
apps. A control itself belongs in Vega Controls; read [where a control lives](../../docs/vega-packages.md#where-a-control-lives)
first. Everything here draws Vega's dark theme with sharp corners.

| Import                        | What it is                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `/controls`                   | The parts below                                                                     |
| `/chart-plot`                 | `ChartPlot`: a live graph for an existing scale model                               |
| `/transition`                 | `TransitionView`, a Core Animation view that react-strict-dom's transitions run in  |
| `/apple/VegaRailPaging.swift` | The rail's paging for SwiftUI, copied into the Apple app by Vega's design generator |

`/controls` holds:

- `useTabList`, `useTabStop`: a row of tabs as one Tab stop, its keys, and each tab's measured frame.
- `ChoiceCard`, `useRadioKeys`: a choice drawn as a whole card, and the arrow keys of a set of them.
- `AnimatedContent`: a row whose box follows its content's width. `DisclosurePanel`: content that opens and closes.
- `HeroControls`: the timed carousel's marks and its pause button. `RailPager`, `railPagingProps`: a rail's page dashes.
- `PosterFrame`, `PosterArtwork`, `posterClearance`: a poster's lift and zoom, and the room they take.
- `MorphIcon`, `Facts`, `Text`, `useForeground`: an icon that changes shape, a line of facts, and text in a control's colour.
- `motion`, `popupMotion`, `useMotionValue`, `useMotionPreference`, `useReducedMotion`: the timings and how a value moves.
- `keyboardInput`, `recordPress`: whether a key or the pointer acted last. A change a key made shows at once.

## Install in a native app

In this workspace, add `@jackkkonggg/vega-native` with the `workspace:*` range. In other apps,
[configure GitHub Packages](../../docs/vega-packages.md) and run `pnpm add --save-exact @jackkkonggg/vega-native`.
Install `react-native-svg` as a direct dependency of the app, and keep one copy of the renderer.

React Native's codegen reads this package's `codegenConfig` in every host, so each Podfile needs the transition view's pod:

```ruby
pod 'VegaNativeTransition', :path => '../node_modules/@jackkkonggg/vega-native'
```

The [react-strict-dom patch](patches/react-strict-dom@0.0.55.patch) hands CSS transitions and `@starting-style` to that
view. Copy it into the consuming workspace and register it under `patchedDependencies["react-strict-dom@0.0.55"]`. Import
`@jackkkonggg/vega-controls/register-transitions` once in the entry file, before anything renders.

The app registers Onest and the two IBM Plex Mono faces itself, by the PostScript names the controls use.

The `VegaNative` pod holds four view managers (scroll fade, message blur, accessibility boundary, chart hover) that no
JavaScript uses any more. It stays while Vega's iPhone app installs it.

## Rails on macOS and in SwiftUI

React Native macOS 0.83.1 needs [VegaRailSwipe.swift](macos/VegaRailSwipe.swift) in the host target. For a horizontal
gesture over an opted-in list with room to scroll, send the negated horizontal scrolling delta to `move(by:)`, call
`finish(cancelled:)` on release and consume that gesture's momentum. Pass the shared snap duration in seconds and easing
curve. Use `VegaRailWheel` for ticks without phases. Leave vertical gestures and their momentum to the page.

SwiftUI hosts can compile [VegaRailPaging.swift](apple/VegaRailPaging.swift). Apply
`.scrollTargetBehavior(VegaRailPaging(count: columnCount, gap: columnGap))` to a horizontal row of evenly spaced columns.
`VegaRailDash` supplies the manual mark dimensions.
