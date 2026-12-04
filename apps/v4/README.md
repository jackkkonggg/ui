# Vega docs and registry

This Next.js app serves the component documentation, charts, blocks, and working examples. See the [workspace README](../../README.md) for setup and CLI installation.

The editable registry lives in `registry/bases/ui-sdk/`. Run `pnpm registry:build` from the workspace root after editing the registry or style recipes. The docs render the resulting `styles/ui-sdk-vega/` sources. Consumers install the generated files under `public/r/vega/`.
