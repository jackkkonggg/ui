## Vega UI

For Vega registry and catalog work, start with [Vega taste](../../docs/vega-taste.md)
and the [design and motion requirements](../../docs/vega-direction.md#design-and-motion-requirements).

## Vega typography

Follow the [web typography rules](content/docs/(root)/typography-rules.mdx) when adding docs, examples, or components. Apply `data-vega-type` to the semantic element. Write artwork stamps in sentence case and give them the `tag` role, which renders the capitals. When syncing Vega’s type tokens, review the guide against `TYPOGRAPHY.md` in the source Vega checkout.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
