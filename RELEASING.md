# Publishing Vega components

Run `pnpm registry:build`, `pnpm test`, and `pnpm build`. Publish the edited files and their generated registry descriptors together. Consumers can use the published commit SHA in place of `main` in the namespace URL to install that exact revision. See the [registry guide](apps/v4/vega/README.md) for the public install commands.
