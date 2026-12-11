import assert from "node:assert/strict"

// Paragraphs, lists, tables and fences come from the same MDX as the web docs.
// The two JSX specimens are rendered with native controls.
function paragraphs(markdown) {
  const lines = markdown.trim().split("\n")
  const result = []
  for (let start = 0; start < lines.length; ) {
    if (!lines[start].trim()) {
      start++
      continue
    }
    const first = lines[start]
    let end = start + 1
    if (first.startsWith("```") || first.startsWith("<div ")) {
      const close = first.startsWith("<div ") ? "</div>" : "```"
      while (end < lines.length && lines[end] !== close) end++
      assert.ok(end < lines.length, "Unclosed docs block: " + first)
      end++
    } else {
      while (end < lines.length && lines[end].trim()) end++
    }
    result.push(lines.slice(start, end).join("\n"))
    start = end
  }
  return result
}

export function foundationDocuments(read) {
  return Object.fromEntries(
    ["overview", "theming", "typography-rules"].map((slug) => {
      const source = read(
        "content/docs/(root)/" + (slug === "overview" ? "index" : slug) + ".mdx"
      )
      const [, metadata, body] = source.split(/^---$/m)
      const title = metadata.match(/^title: (.+)$/m)?.[1]
      let description = metadata.match(/^description: (.+)$/m)?.[1]
      assert.ok(
        title && description && body,
        "Missing foundation article: " + slug
      )
      const blocks = paragraphs(body)
      if (slug === "overview") {
        description = description.replace(
          "React interface",
          "React Native interface"
        )
        const first = blocks.indexOf("## Add your first component")
        assert.ok(
          first > 0 && blocks[first + 2].startsWith("```bash"),
          "Getting Started setup changed"
        )
        blocks[0] =
          "Vega is a design system for React Native on iOS and macOS. The native package brings together Vega’s components, Phosphor icons, and the colors and typography shared with the web catalog."
        blocks[first + 1] =
          "Follow the [installation guide](/docs/installation) to connect your app to Vega’s native packages, register its fonts, and configure the Apple host. Once connected, import a component from the native package."
        blocks[first + 2] =
          '```tsx\nimport { Select } from "@jackkkonggg/vega-native"\n```'
      }
      return [slug, { title, description, blocks }]
    })
  )
}
