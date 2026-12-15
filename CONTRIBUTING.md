# Working on Vega

Start with the [development instructions](README.md#run-the-docs). Keep component behavior in ui-sdk and put Vega recipes alongside the registry source. Use Phosphor for icons.

Run `pnpm check` for Oxlint, Oxfmt and TypeScript across the workspace. Use `pnpm lint:fix` and `pnpm format:write` to apply fixes. The web app extends the root lint rules for React, Next.js and accessibility. Keep line highlights in MDX examples accurate when editing code fences.

For a component change, update its example and registry entry, regenerate the public JSON, then run the tests and production build. Include the source, docs and generated item in the same change.
