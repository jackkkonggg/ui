# Vega Controls

Each control here is defined once for the web, iOS and macOS: its look, its motion and its behaviour. The visible part is
written in react-strict-dom. A `.tsx` or `.native.tsx` host around it owns placement, focus, keys and the layer it draws
in, and holds no sizes, colours, durations or curves.

| Import                                                                    | What it is                                                                                   |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `/button`                                                                 | `Button`, `ButtonLink`, `SplitButton`                                                        |
| `/button-element`                                                         | Web: the `button` element with its events and `ref`, and `buttonStyles` for a link           |
| `/dialog`, `/confirm-dialog`                                              | A modal dialog, and one that asks before an action                                           |
| `/menu`, `/menu-sheet`, `/menu-entries`                                   | A menu with submenus, its sheet in a narrow window, and `separated` for its groups           |
| `/select`                                                                 | One value from a list; `compact` stands in a row of 40-point controls                        |
| `/popover`                                                                | A panel anchored to a control; a sheet in a narrow window                                    |
| `/sheet`                                                                  | A sheet from the window's bottom edge, dragged down to close                                 |
| `/toast-stack`, `/toast-store`                                            | The window's toasts, each drawn by the app                                                   |
| `/focus-ring`, `/focus-ring.css`                                          | The keyboard's one ring, in a normal, danger or warning tone                                 |
| `/focus-panel`                                                            | Apple platforms: an overlay's panel, which has the keyboard while it is open                 |
| `/tabs`                                                                   | `TabBar` for tabs on one page, and `RouteTabs` for tabs that are addresses                   |
| `/segments`                                                               | A few choices side by side, one of them in use                                               |
| `/switch`                                                                 | On or off                                                                                    |
| `/choice-tiles`, `/choice-tiles-skeleton`                                 | One choice from tiles that each explain themselves, and their place while loading            |
| `/chip`, `/cross-label`                                                   | A chip's face, and a label that crosses to its next words                                    |
| `/field`, `/field-box`, `/field-input`                                    | A text field, and its box or its input alone                                                 |
| `/player-button`                                                          | A control over video: an icon, words or both                                                 |
| `/text-link`                                                              | Words that open a page                                                                       |
| `/disclosure`, `/disclosure-panel`                                        | A row that opens what is under it, and the opening part alone                                |
| `/notice`                                                                 | A message in the page, in the tone of its state                                              |
| `/tag`                                                                    | A word in mono capitals, in a line of text or over artwork                                   |
| `/retry-line`                                                             | A sentence that something did not load, with Retry                                           |
| `/empty-panel`                                                            | Nothing to show, or a read that failed, in place of a page, a panel or a line                |
| `/status-dot`                                                             | A round mark in the colour of a state                                                        |
| `/setting-row`                                                            | A setting's name, what it does and its control                                               |
| `/search-picker`                                                          | A control that opens a search field over a long list, to add something from it               |
| `/expandable-text`                                                        | Text cut to a few lines, behind Read more                                                    |
| `/drawer`                                                                 | A panel from the window's side, over a player or as a narrow window's menu                   |
| `/segment-bar`                                                            | One bar in shares, and a share's colour beside its name                                      |
| `/checkbox`                                                               | Picked or not: the control, and its square alone for a card that is itself pressed           |
| `/copy-button`                                                            | Copies something and shows a tick for a moment                                               |
| `/selection-bar`                                                          | What is picked and what to do with it                                                        |
| `/progress-bar`, `/meter`                                                 | A thin progress line, and a labelled amount                                                  |
| `/loader`, `/shutter-pulse`                                               | The mark that turns while something is awaited, and the bars that pulse                      |
| `/skeleton`, `/skeleton-element`                                          | The place of something on its way; web's version takes classes for its size                  |
| `/ring-button`, `/use-focus-ring`                                         | A plain button of the app's own look with the keyboard's ring, and the ring alone            |
| `/list-row`                                                               | A row of a list that opens something: a glyph or poster, two lines, what ends it and a caret |
| `/monogram`                                                               | A person as a square: their initial or picture, and what waits unread                        |
| `/touch-press`                                                            | How a row, a poster or a link of the app's own fades under a finger                          |
| `/moves.css`                                                              | Web: a control's moving parts change at once for the keyboard                                |
| `/tooltip`                                                                | A short note on a control                                                                    |
| `/fade`                                                                   | Content that fades by `visible`                                                              |
| `/motion.css`                                                             | The named timings and scales as StyleX constants                                             |
| `/host`                                                                   | What the app supplies: its icon set, links and, on Apple platforms, its overlay layer        |
| `/icon-context`                                                           | The size and colour an icon takes inside a control                                           |
| `/register-transitions`                                                   | Apple platforms: import once, before anything renders                                        |
| `/open-state`, `/presence`, `/placement`, `/measure`, `/fullscreen-layer` | Parts an app's own overlays share                                                            |

Values come from `controls` in [vega-tokens](../vega-tokens/controls.js). After changing one, run
`pnpm --filter @jackkkonggg/vega-tokens generate` and `pnpm --filter @jackkkonggg/vega-controls generate`.
The controls draw Vega's dark theme.

## Set up an app

The package ships TypeScript source, because react-strict-dom's Babel preset has to compile it inside the app.

- **Both:** provide `ControlsHostContext` around the app. Pin `react-strict-dom` to 0.0.55. Copy
  [its patch](../vega-native/patches/react-strict-dom@0.0.55.patch) into the workspace and register it under
  `patchedDependencies`.
- **Web:** run `react-strict-dom/babel-preset` on this package's `src` in the bundler, and list the same files in
  `react-strict-dom/postcss-plugin`. Resolve the package's real path first, so the plugin's glob reaches it. Add the
  package to `transpilePackages`. Name the loaded Onest and IBM Plex Mono faces in
  `--font-sans` and `--vega-mono-typeface`. Import `button.css`, `focus-ring.css` and `moves.css` after Tailwind and the vega-web stylesheets.
- **Apple platforms:** use the preset with `platform: "native"` and resolve the `react-native` export condition. Add the
  `VegaNativeTransition` pod from vega-native and import `/register-transitions` first in the entry file.

One copy of React and one of react-strict-dom must reach the bundle.
