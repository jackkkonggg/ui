# Vega packages

The five Vega npm packages use the `@jackkkonggg` scope. Private distribution is pending. The source repository, tags and GitHub release notes are public. Keep credentials and private details out of commit messages and release notes.

## Install after private publication

Add this line to the consuming project's `.npmrc`. Other scopes keep using their existing registry.

```ini
@jackkkonggg:registry=https://npm.pkg.github.com
```

On a developer machine, sign in once with a GitHub personal access token (classic) with `read:packages` and access to these packages. Enter the token as the password at the prompt. Keep it in your user configuration.

```sh
npm login --scope=@jackkkonggg --registry=https://npm.pkg.github.com --auth-type=legacy
pnpm add --save-exact @jackkkonggg/vega-web
```

| Package                                              | Use                                                                    |
| ---------------------------------------------------- | ---------------------------------------------------------------------- |
| [vega-web](../packages/vega-web/README.md)           | React components, theme, typography, motion and rendered layout checks |
| [vega-native](../packages/vega-native/README.md)     | Native parts of the controls, Apple sources, renderer patch            |
| [vega-tokens](../packages/vega-tokens/README.md)     | Design values for standalone use                                       |
| [vega-ui](../packages/vega-ui)                       | Shared models and keyboard contracts                                   |
| [vega-controls](../packages/vega-controls/README.md) | Controls defined once for the web, iOS and macOS                       |

## Where a control lives

A control shared by the web, iOS and macOS is written once in `vega-controls`: its face and motion in
react-strict-dom, with a thin web and native host beside it. The other packages keep one job each.

```
vega-tokens     every value: theme, type, motion, and each control's sizes and timings (`controls`)
vega-ui         models: what a key does, what is highlighted
vega-web        registry components as built JavaScript and CSS
vega-native     React Native parts, Apple sources, the renderer patch, the transition view
vega-controls   the shared controls, on top of all four
```

It is a package of its own because a control needs both renderers. Its web button wraps the registry's, and its native
one uses the fitted label from `vega-native`. An area inside `vega-ui` would have to import `vega-native`, which already
imports `vega-ui`. One package also gives a control one import path, whose `react-native` export condition picks the host.

It ships TypeScript source. StyleX has to compile a face inside the app, so the app's Babel, PostCSS and Metro
configurations name the package. Its [README](../packages/vega-controls/README.md#set-up-an-app) lists the steps.

When a control moves here, delete the older copy in `vega-web` or `vega-native` once nothing in this repository or an app
uses it. Never re-export it from the old place.

Import the styles in the web guide, including `motion.css`. A dependency update affects imported components. Local registry copies and overrides still need review. Update with `pnpm update @jackkkonggg/vega-web --latest` and review the lockfile and app screens.

For GitHub Actions in another repository, grant it read access under **Manage Actions access** on each required package, including transitive dependencies. Give the consuming job `contents: read` and `packages: read`. Configure `actions/setup-node` with registry URL `https://npm.pkg.github.com` and scope `@jackkkonggg`, then set `NODE_AUTH_TOKEN` to `${{ secrets.GITHUB_TOKEN }}` for the install step. Other builders need a read-only token supplied as a build secret.

## Work against an app

An app can install these packages from archives in a `vendor` directory under one of its packages. From this checkout:

```sh
pnpm link:vega ../app            # this checkout's files over the installed ones
pnpm link:vega ../app --watch    # and again after every change
pnpm restore:vega ../app         # the installed archives' own files again
pnpm install:vega ../app         # pack every package into the app and point its manifests at the archives
```

`link:vega` copies files and packs nothing. The packages stay where pnpm installed them, inside the app's root, and
resolve the app's one React and one react-strict-dom. Run `pnpm --filter @jackkkonggg/vega-web build` first when the
web package changed. A new dependency or version needs `install:vega`, which also refreshes the app's copy of the
react-strict-dom patch. Run `pnpm install` in the app afterwards. A production build may keep the last stylesheet for
files changed in place, so clear its cache first (`.next/cache` in a Next.js app). Restore or install before committing the app: the
lockfile describes the archives, not linked files.

## Check the whole repository

An app's repository holds more than the app. After installing or upgrading Vega, search all of it for what the change
affects: other apps and prototypes that import the app's source, dashboards, alert templates, sample data and documents.
Build and open each one, because a page without `data-vega-theme` still builds but loses its colours.

Run `pnpm check:ui-text` in the UI repository. It checks source files, examples,
documentation and generated registry entries for bullets (U+2022) and middle dots (U+00B7),
including escaped forms. Add an equivalent [copy check](../apps/v4/registry/vega-separators.test.ts)
to each consuming repository. Preserve verbatim third-party output and user text.

## Prepare a release

Use Node 24, the pinned pnpm and an up-to-date main checkout with tags. Run one version command for the packages you changed.

```sh
git fetch origin --tags
pnpm version:vega patch web
pnpm pack:vega
```

Choose `patch` for a compatible fix, `minor` for compatible features and `major` for breaking changes. Supply one or more of `web`, `native`, `tokens`, `ui`, `controls`. A shared bump includes patch bumps for the renderers, and any bump one for the controls, unless you explicitly selected them too. Include web for registry or stylesheet changes that affect its generated output. Review the archives in `.codex-artifacts/vega-release`.

Commit the changes with a descriptive subject and push to main. Run **Actions → Verify Vega release archives** to test and package the selected versions. This public workflow has read-only permissions.

## Publication boundary

Do not publish from this public repository. GitHub assigned public visibility to a linked package even with npm's `--access restricted`. Use a private publisher and verify visibility before creating a package tag such as `vega-web@0.7.12` on the tested source commit. Never move a release tag or replace an existing version. The upstream shadcn release commands are separate.
