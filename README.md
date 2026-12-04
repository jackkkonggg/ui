# Vega UI

Vega is a dark React design system built on ui-sdk, with Phosphor icons and editable components distributed through the shadcn registry. This fork adapts the shadcn/ui documentation app in `apps/v4`. The examples import the same source a consumer installs.

## Run the docs

Use Node 24 or newer and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`. Browse the components at `/docs/components`, adjust the corner radius in **Appearance**, or open the monitoring example at `/monitoring`. The [v2 plan](apps/v4/public/v2-plan.html) is available at `/v2-plan.html`.

## Install in your app

In a React 19 TypeScript app configured for Tailwind v4, initialize the Vega base, then add a component.

```sh
pnpm dlx shadcn@4.23.1 init https://raw.githubusercontent.com/jackkkonggg/ui/main/apps/v4/public/r/vega/vega-base.json
pnpm dlx shadcn@4.23.1 add @vega/button
```

See the [registry guide](apps/v4/vega/README.md) for existing apps, the namespace configuration, optional packages and the root radius token. Replace `main` in the namespace URL with a commit SHA to pin a release.

## Work on Vega

- Edit components and recipes in [vega/ui](apps/v4/vega/ui), examples in [vega/examples](apps/v4/vega/examples), and item metadata in [registry.json](apps/v4/vega/registry.json).
- Run `pnpm registry:build` after editing an item. Commit its generated JSON in [public/r/vega](apps/v4/public/r/vega) with the source.
- Run `pnpm test` for component and monitoring behavior, `pnpm typecheck` for TypeScript, and `pnpm build` to build the docs.

The active workspace is the Vega documentation and registry app. The fork retains the upstream CLI and template sources for reference. The application ships Vega’s own recipes and a single Phosphor icon set.

Forked from [shadcn/ui](https://github.com/shadcn-ui/ui). See the [MIT license](LICENSE.md) and the [third-party notices](apps/v4/vega/README.md#credits).
