# Vega Controls

Each control here is defined once for the web, iOS and macOS: its look, its motion and its behaviour. The visible part is
written in react-strict-dom. A `.tsx` or `.native.tsx` host around it owns placement, focus, keys and the layer it draws
in, and holds no sizes, colours, durations or curves.

| Import                                                                    | What it is                                                                            |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `/button`                                                                 | `Button`, `ButtonLink`, `SplitButton`                                                 |
| `/button-element`                                                         | Web: the `button` element with its events and `ref`, and `buttonStyles` for a link    |
| `/dialog`, `/confirm-dialog`                                              | A modal dialog, and one that asks before an action                                    |
| `/tooltip`                                                                | A short note on a control                                                             |
| `/fade`                                                                   | Content that fades by `visible`                                                       |
| `/motion.css`                                                             | The named timings and scales as StyleX constants                                      |
| `/host`                                                                   | What the app supplies: its icon set, links and, on Apple platforms, its overlay layer |
| `/icon-context`                                                           | The size and colour an icon takes inside a control                                    |
| `/register-transitions`                                                   | Apple platforms: import once, before anything renders                                 |
| `/open-state`, `/presence`, `/placement`, `/measure`, `/fullscreen-layer` | Parts an app's own overlays share                                                     |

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
  `--font-sans` and `--vega-mono-typeface`. Import `button.css` after Tailwind and the vega-web stylesheets.
- **Apple platforms:** use the preset with `platform: "native"` and resolve the `react-native` export condition. Add the
  `VegaNativeTransition` pod from vega-native and import `/register-transitions` first in the entry file.

One copy of React and one of react-strict-dom must reach the bundle.
