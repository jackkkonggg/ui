import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import postcss, { type Rule } from "postcss"

function styleBlock(css: string, from: string) {
  const root = postcss.parse(css, { from })
  const blocks = root.nodes.filter(
    (node): node is Rule =>
      node.type === "rule" && node.selector === ".style-vega"
  )
  if (blocks.length !== 1) {
    throw root.error("Expected one .style-vega block")
  }
  return blocks[0]
}

export function composeRecipes(upstreamCss: string, overridesCss: string) {
  const upstream = styleBlock(upstreamCss, "style-vega.css")
  const overrides = styleBlock(overridesCss, "vega-overrides.css")
  for (const node of overrides.root().nodes) {
    if (node !== overrides && node.type !== "comment") {
      throw node.error("Put Vega recipe overrides inside .style-vega")
    }
  }

  const recipes = Map.groupBy(
    upstream.nodes.filter((node): node is Rule => node.type === "rule"),
    (rule) => rule.selector
  )
  for (const override of overrides.nodes) {
    if (override.type === "comment") continue
    if (override.type !== "rule")
      throw override.error("Expected a recipe selector")
    const matches = recipes.get(override.selector)
    if (matches?.length !== 1) {
      throw override.error(
        `Expected one untouched upstream recipe for ${override.selector}. Review missing or duplicate selectors.`
      )
    }
    recipes.delete(override.selector)
    const [original] = matches
    if (override.nodes.some((node) => node.type !== "comment")) {
      original.replaceWith(override.clone())
    } else {
      original.remove()
    }
  }
  return upstream.root().toString()
}

export const recipeFiles = ["style-vega.css", "vega-overrides.css"].map(
  (name) =>
    fileURLToPath(new URL(`../../registry/styles/${name}`, import.meta.url))
)

export async function readVegaRecipes() {
  const [upstream, overrides] = await Promise.all(
    recipeFiles.map((file) => readFile(file, "utf8"))
  )
  return composeRecipes(upstream, overrides)
}
