import postcss from "postcss"
import { createStyleMap } from "shadcn/utils"
import { describe, expect, it } from "vitest"

import { composeRecipes } from "./recipes"

const upstream = `
@layer ui-sdk;
.style-vega {
  .cn-before { @apply block; }
  .cn-panel { @apply p-2; }
  .cn-obsolete { @apply hidden; }
  .cn-after { @apply flex; }
}
`

describe("Vega recipe composition", () => {
  it("shares upstream additions and replaces or omits recipes for both consumers", () => {
    const css = composeRecipes(
      upstream,
      `
      .style-vega {
        .cn-obsolete {}
        .cn-panel { @apply p-4; }
      }
    `
    )
    expect(createStyleMap(css)).toEqual({
      "cn-before": "block",
      "cn-panel": "p-4",
      "cn-after": "flex",
    })
    const rules: string[] = []
    postcss.parse(css).walkRules((rule) => {
      rules.push(rule.selector)
    })
    expect(rules).toEqual([
      ".style-vega",
      ".cn-before",
      ".cn-panel",
      ".cn-after",
    ])
    expect(css).toContain("@layer ui-sdk;")
  })

  it.each([
    [
      upstream.replace(".cn-panel", ".cn-renamed"),
      ".style-vega { .cn-panel {} }",
    ],
    [
      upstream.replace(".cn-after", ".cn-panel"),
      ".style-vega { .cn-panel {} }",
    ],
    [upstream, ".style-vega { .cn-panel {} .cn-panel {} }"],
  ])(
    "reports an override that cannot match exactly once",
    (source, overrides) => {
      expect(() => composeRecipes(source, overrides)).toThrow(/cn-panel/)
    }
  )

  it("rejects overrides outside the style block", () => {
    expect(() =>
      composeRecipes(upstream, ".style-vega {} .cn-panel {}")
    ).toThrow(/inside .style-vega/)
  })
})
