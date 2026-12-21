# Vega packages

GitHub Packages hosts four private npm packages under `@jackkkonggg`. The source repository, tags and GitHub release notes are public. Keep credentials and private details out of commit messages and release notes.

## Install

Add this line to the consuming project's `.npmrc`. Other scopes keep using their existing registry.

```ini
@jackkkonggg:registry=https://npm.pkg.github.com
```

On a developer machine, sign in once with a GitHub personal access token (classic) with `read:packages` and access to these packages. Enter the token as the password at the prompt. Keep it in your user configuration.

```sh
npm login --scope=@jackkkonggg --registry=https://npm.pkg.github.com --auth-type=legacy
pnpm add --save-exact @jackkkonggg/vega-web
```

| Package | Use |
| --- | --- |
| [vega-web](../packages/vega-web/README.md) | React components, theme, typography, motion and rendered layout checks |
| [vega-native](../packages/vega-native/README.md) | React Native controls, Apple sources and renderer patch |
| [vega-tokens](../packages/vega-tokens/README.md) | Design values for standalone use |
| [vega-ui](../packages/vega-ui) | Shared models and keyboard contracts |

Import the styles in the web guide, including `motion.css`. A dependency update affects imported components. Local registry copies and overrides still need review. Update with `pnpm update @jackkkonggg/vega-web --latest` and review the lockfile and app screens.

For GitHub Actions in another repository, grant it read access under **Manage Actions access** on each required package, including transitive dependencies. Give the consuming job `contents: read` and `packages: read`. Configure `actions/setup-node` with registry URL `https://npm.pkg.github.com` and scope `@jackkkonggg`, then set `NODE_AUTH_TOKEN` to `${{ secrets.GITHUB_TOKEN }}` for the install step. Other builders need a read-only token supplied as a build secret.

## Prepare a release

Use Node 24, the pinned pnpm and an up-to-date main checkout with tags. Run one version command for the packages you changed.

```sh
git fetch origin --tags
pnpm version:vega patch web
pnpm pack:vega
```

Choose `patch` for a compatible fix, `minor` for compatible features and `major` for breaking changes. Supply one or more of `web`, `native`, `tokens`, `ui`. A shared bump includes patch bumps for the renderers unless you explicitly selected them too. Include web for registry or stylesheet changes that affect its generated output. When native changes, run `pod install --no-repo-update` in both native catalog platform directories and commit both lockfiles. Review the archives in `.codex-artifacts/vega-release`.

Commit the changes with a descriptive subject and push to main. Use **Actions → Release Vega packages → Run workflow** on main, or run `gh workflow run vega-release.yml --ref main`. Ordinary pushes never publish packages. The upstream shadcn release commands are separate.

The workflow tests, packs and publishes only bumped versions, starting with shared dependencies. It checks private visibility and creates a GitHub release and tag such as `vega-web@0.7.12` at the tested commit. Commit subjects since the previous package tag form the changelog. Each package has its own version. Existing tags are skipped. For a partial failure, retry the same commit. An already published archive must match byte for byte before tagging can resume. Never move a tag or replace published contents. Pin the prior version in consumers to roll back and issue a new patch for corrections.
