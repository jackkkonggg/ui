function vegaPreviewRecipes() {
  return {
    postcssPlugin: "vega-preview-recipes",
    async Once(root, { postcss, result }) {
      const marker = root.nodes.find(
        (node) => node.type === "atrule" && node.name === "vega-recipes"
      )
      if (!marker) return

      const { readVegaRecipes, recipeFiles } = await import("./recipes.ts")
      for (const file of recipeFiles) {
        result.messages.push({
          type: "dependency",
          plugin: "vega-preview-recipes",
          file,
        })
      }
      const layer = postcss.atRule({ name: "layer", params: marker.params })
      layer.append(postcss.parse(await readVegaRecipes()).nodes)
      marker.replaceWith(layer)
    },
  }
}

vegaPreviewRecipes.postcss = true
module.exports = vegaPreviewRecipes
