# Vega UI work

For Vega components, registry examples, tokens, motion and catalogs, read
[taste](docs/taste.md), [Vega taste](docs/vega-taste.md),
[the design preferences](docs/vega-preferences.md) and
[the shared requirements](docs/vega-direction.md#design-and-motion-requirements)
before editing. For typography, consult the
[type guide](apps/v4/content/docs/%28root%29/typography-rules.mdx).
The [component review](docs/vega-component-review.md) records approved changes and remaining visual checks.
Apply the design rules to the whole family of affected controls and the
equivalent web and native implementations. Preserve unrelated local changes.

When the user corrects a design, follow the feedback process in the preferences
guide. Run the affected checks during development and `pnpm test:vega` after
shared changes settle. Inspect affected states on the actual surface. Report
which environments and interactions remain unverified.
