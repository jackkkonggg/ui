# Vega Design

Vega is a fork of shadcn/ui with the upstream component APIs, charts, blocks, examples, and documentation. The registry ships our Vega theme, a restyle of shadcn’s Vega style with Vega v1’s dark palette and 32, 40, and 48px controls. Vega uses original Onest for interface text and IBM Plex Mono for code. Phosphor supplies the icons. The separate ui-sdk library supplies interactive behavior for components such as Combobox, Carousel, and Calendar.

[Install or release the four private Vega packages](docs/vega-packages.md).

## Run the docs

Use Node 24 and pnpm 10.33.4. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm registry:build
pnpm dev
```

Open [the docs](http://localhost:3000/docs), [charts](http://localhost:3000/charts), [blocks](http://localhost:3000/blocks), [examples](http://localhost:3000/examples), or the [v2 plan](http://localhost:3000/v2-plan.html). See [Typography](http://localhost:3000/typography) for the web type scale and [Foundations](http://localhost:3000/docs/theming) for the 4px detail, 6px control, and 8px panel corners.

Set `NEXT_PUBLIC_APP_URL` to the public site origin before building and starting a deployment. The sitemap, canonical URLs, and social previews share this origin.

## Install components

React apps can also install a versioned [Vega Web](packages/vega-web/README.md) package built from this registry. Its browser tests guard against layout shifts when a control changes state.

Initialize a supported React app from the published Vega registry base, then add components by their registry names.

```sh
npx shadcn@4.24.1 init https://raw.githubusercontent.com/jackkkonggg/ui/main/apps/v4/public/r/vega/vega-base.json
npx shadcn@4.24.1 add @vega/button @vega/chart-area-default @vega/login-01
```

In a project that already has a shadcn `components.json`, add the namespace to its `registries` field and run the same `add` command.

```json
{
  "registries": {
    "@vega": "https://raw.githubusercontent.com/jackkkonggg/ui/main/apps/v4/public/r/vega/{name}.json"
  }
}
```

## Run the native catalog

The [Apple catalog](apps/native-catalog/README.md) runs the component, chart, block and example galleries on iPhone and macOS from one React Native app. It consumes [Vega Native](packages/vega-native/README.md) and the same tokens as the web catalog.

```sh
pnpm --filter @vega/native-catalog ios
pnpm --filter @vega/native-catalog macos
```

## Work on the registry

Edit the [component and block sources](apps/v4/registry/bases/ui-sdk), [Vega recipes](apps/v4/registry/styles), and [docs demos](apps/v4/examples/ui-sdk). Rebuild with `pnpm registry:build` to update the preview sources and the [installable JSON](apps/v4/public/r/vega). Run `pnpm test` to verify the catalog and `pnpm build` for a production build.

Follow the [weekly upstream merge guide](docs/upstream.md) to preview incoming shadcn/ui changes, resolve Vega differences and verify the sync.

Forked from [shadcn/ui](https://github.com/shadcn-ui/ui). Distributed under the [MIT license](LICENSE.md).
