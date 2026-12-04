# Vega v2 registry

Vega installs editable React components and their styles through the shadcn CLI. The components use ui-sdk primitives, Vega CSS and Phosphor icons. The docs preview the same files consumers install.

## Install a component

From a React 19 TypeScript app configured for shadcn's Tailwind v4 initialization, run:

```sh
pnpm dlx shadcn@4.23.1 init https://raw.githubusercontent.com/jackkkonggg/ui/main/apps/v4/public/r/vega/vega-base.json
pnpm dlx shadcn@4.23.1 add @vega/button
```

For an app that already has `components.json`, set `"iconLibrary": "phosphor"` and merge this entry into its `registries` object. The CLI installs files under your `aliases.ui` directory.

```json
{
  "@vega": "https://raw.githubusercontent.com/jackkkonggg/ui/main/apps/v4/public/r/vega/{name}.json"
}
```

```tsx
import { Button } from "@/components/ui/button"

export function TraceLink() {
  return <Button href="/traces" variant="solid">View traces</Button>
}
```

The foundation installs both ui-sdk packages at `0.1.0-beta.24` and Phosphor at `2.1.10`. Each visual component imports the CSS it uses. Install `@vega/font-dm-sans` for the self-hosted typeface, `@vega/highlight` for Shiki helpers, or `@vega/monitoring` for the Recharts monitoring example.

## Change the radius

Set `--vega-dimension-radius` on your root element. Both shadcn's `--radius` and ui-sdk's `--ui-radius` follow it. The shipped default is `0px`.

```css
:root {
  --vega-dimension-radius: 8px;
}
```

Install `@vega/appearance` to let visitors change that default with a number input. Wrap the page in `RadiusProvider` from `@/components/ui/radius-preference` and render `AppearanceControl` from `@/components/ui/appearance-control` inside it. The input applies the change immediately and saves the visitor's preference in browser storage.

## Edit and build

Edit component entry points and recipes in `ui/`. Describe their install targets and dependencies in `registry.json`. Live examples are in `examples/`, with their page descriptions, usage and install commands in `catalog.json` and lazy imports in `example-loaders.ts`.

Build the registry from the repository root and commit its public JSON alongside source changes:

```sh
node apps/v4/vega/build.mjs
```

The docs serve the generated catalog at `/r/vega/registry.json`. To try a different registry origin, set `VEGA_REGISTRY_ORIGIN` when building and use `--output` to select a separate directory. The shadcn CLI also accepts the source manifest directly. To validate it, run the following from this directory:

```sh
pnpm dlx shadcn@4.23.1 registry validate ./registry.json
```

## Credits

Component descriptions and usage examples adapt the Apache-2.0 documentation distributed with `@ui-sdk/react@0.1.0-beta.24` by vercel-labs/ui. The examples use Vega's installed import paths and Phosphor glyphs. The ui-sdk license is in `licenses/ui-sdk-LICENSE.txt`. Notices for shadcn, Phosphor and DM Sans accompany their files under `ui/vega/`.
