# Vega tokens

Use the web registry’s light and dark palettes, corner radius scale, and Vega typography in JavaScript or TypeScript. The package ships precomputed values and has zero runtime dependencies.

```ts
import { colors, radii, textStyle } from "@jackkkonggg/vega-tokens"

const panel = {
  backgroundColor: colors.dark.card,
  borderColor: colors.dark.border,
  borderRadius: radii.lg,
}
const heading = textStyle("section-title", 720)
```

Color roles use the same names as the public registry, including `colors.dark["muted-foreground"]`. Colors are resolved sRGB hex strings with an alpha byte for translucent values. Radii use unitless logical sizes. Use `radii.sm` (4) for details such as badges and menu items, `radii.md` (6) for controls, and `radii.lg` (8) for panels. The existing `radius` export is the default control size. The other named corner sizes map to the nearest of these three steps.

`textStyle(role, width?)` returns a font family, weight, logical size, absolute line height and letter spacing, text case, and figure variant. Supply the container width to select the same size as the web catalog at its exported `breakpoints`. Omitting width selects the compact size. Font families identify the original Onest and IBM Plex Mono. Applications load and register their font assets and choose how to apply user text scaling.

The `motionDuration` export exposes the web theme’s press, snap, release, and UI timings in milliseconds.

## Use the package locally

From the fork root, run `pnpm --filter @jackkkonggg/vega-tokens pack --pack-destination /tmp`. Install the resulting tarball in a consumer with `pnpm add /tmp/jackkkonggg-vega-tokens-0.1.0.tgz`. Existing shadcn registry installs carry the CSS values in their theme item and work independently of this package.

## Change a token

Edit palette or radius in `apps/v4/registry/styles/vega-theme.css`. The package reads the existing font registration in `apps/v4/app/vega-fonts.css` and the web type roles synced into `apps/v4/lib/vega-typography.json`. Refresh the role catalog, registry typography CSS, and font assets with `node apps/v4/scripts/sync-vega-typography.mjs /path/to/vega`. The registry build runs `pnpm --filter @jackkkonggg/vega-tokens generate` before building the web items. Commit regenerated exports with the source change. Run `pnpm --filter @jackkkonggg/vega-tokens test` to check for drift and exercise a packed consumer.
