# Compiled Vega style

Run `pnpm --filter v4 registry:build` from the workspace root to generate `ui-sdk-vega/`. The docs load the compiled components from this directory, including the RTL variants under `ui-rtl/`. Edit source in `apps/v4/registry/bases/ui-sdk/` and style recipes in `apps/v4/registry/styles/`.
