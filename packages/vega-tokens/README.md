# Vega tokens

Read [Vega taste](../../docs/vega-taste.md) for design decisions,
[typography rules](../../apps/v4/content/docs/%28root%29/typography-rules.mdx) for text roles and
[motion review](../../docs/vega-direction.md#motion-review) for interaction checks.

Use the web registry’s light and dark palettes, corner radius scale, and Vega typography in JavaScript or TypeScript. The package ships precomputed values and has zero runtime dependencies.

```ts
import { colors, sharpRadii, textStyle } from "@jackkkonggg/vega-tokens"

const panel = {
  backgroundColor: colors.dark.card,
  borderColor: colors.dark.border,
  borderRadius: sharpRadii.lg,
}
const heading = textStyle("section-title", 720)
```

Color roles use the same names as the public registry, including `colors.dark["muted-foreground"]`. Colors are resolved sRGB hex strings with an alpha byte for translucent values. Radii use unitless logical sizes. Use `sharpRadii` by default and `subtleRadii` for a softer preset. The opt-in rounded scale uses `radii.sm` (4) for details such as badges and menu items, `radii.md` (6) for controls, and `radii.lg` (8) for panels. The `radius` export is the control size for the rounded preset. Both component packages default to sharp corners. The other named corner sizes map to the nearest of these three steps.

`textStyle(role, width?)` returns a font family, weight, logical size, absolute line height and letter spacing, text case, and figure variant. Supply the container width to select the same size as the web catalog at its exported `breakpoints`. Omitting width selects the compact size. Font families identify the original Onest and IBM Plex Mono. Applications load and register their font assets and choose how to apply user text scaling.

`motionDuration` provides `press` and `snap` (150 ms), `release` and `ui` (300 ms), `gentle` (500 ms) and `ambient` (800 ms). `motionCurve.ease` holds the four cubic Bézier coordinates and `motionCurve.spring` holds evenly spaced samples. Both come from the same CSS as the durations. `pressScale` holds the `hover` (1.02) and `press` (0.98) sizes of a control; the package test checks them against the web CSS. Each renderer applies the live Reduce Motion preference.

`morphPaths[name](progress)` returns an SVG path on a 24-unit grid. Pass a `MorphIconName` and progress from 0 to 1. The web registry and native package also share `morphPaint(name, color)` for fill and stroke and `morphProgress(from, target, elapsed, snap)` for interpolation. Both time arguments use milliseconds. Use the package’s `MorphIcon` inside controls to get interruption and accessibility handling.

For layout and tone, select a semantic role before choosing a metric. Onest
covers names, controls and sentences. IBM Plex Mono covers measurements,
codes and technical states. A `stat` headline uses Onest. Only `reading` and
`tag` apply capitals. Keep tabular figures for changing measurements.

Use the spring for contact, release and switch travel. Use the ease curve for
layout, linear interpolation for opacity and elapsed time, and `morphProgress`
for path changes. Match the named intent even when two durations are equal.

## Install

[Configure GitHub Packages](https://github.com/jackkkonggg/ui/blob/main/docs/vega-packages.md) and run `pnpm add --save-exact @jackkkonggg/vega-tokens`. For a local preview, run `pnpm --filter @jackkkonggg/vega-tokens pack --pack-destination /tmp` and install the resulting archive. Existing shadcn registry installs carry the CSS values in their theme item and work independently of this package.

## Change a token

Edit the palette and radius formulas in `apps/v4/registry/styles/vega-theme.css` and the preset sizes in `apps/v4/registry/styles/vega-base.css`. The package reads the existing font registration in `apps/v4/app/vega-fonts.css` and the web type roles synced into `apps/v4/lib/vega-typography.json`. Refresh the role catalog, registry typography CSS, and font assets with `node apps/v4/scripts/sync-vega-typography.mjs /path/to/vega`. The registry build runs `pnpm --filter @jackkkonggg/vega-tokens generate` before building the web items. Commit regenerated exports with the source change. Run `pnpm --filter @jackkkonggg/vega-tokens test` to check for drift and exercise a packed consumer.

Use `controlHeights` (24, 32, 40, 48) and `controlPadding` (8, 12, 16, 24) for xs, sm, default and lg.
Use `spacing` for gaps and insets from 2 through 32. Prefer 8 or 16 unit steps above 16.

`controls` holds each shared control's own values: `recipes` for sizes, opacities and timings, `tints` for its colours
over the theme's, and `settleCurve`, the Bézier nearest the shared spring. Edit [controls.js](controls.js) and run
`pnpm --filter @jackkkonggg/vega-tokens generate`, then the same for `vega-controls`.
