function blocksFrom(text) {
  return text.split(/(^```[^\n]*\n[\s\S]*?^```$)/m).flatMap((block) => {
    if (block.startsWith("```")) {
      const language = block.slice(3).split(/\s/)[0]
      if (
        !["text", "tsx", "css", "typescript", "json", "bash", "ts"].includes(
          language
        )
      )
        return []
      return [block.replace(/^```.*\n/, "```" + language + "\n")]
    }
    return block
      .replace(/<Callout[^\n]*>\n?|<\/Callout>/g, "")
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith("<") && !s.startsWith("import "))
  })
}

export function webReference(mdx) {
  const headings = mdx.split(/^## /m).slice(1)
  const install =
    headings.find((part) => part.startsWith("Installation\n")) ?? ""
  const command = install.match(/^npx shadcn@latest add (.+)$/m)?.[1]
  const items = command?.split(/\s+/).map((spec) => {
    if (!/^@vega\/[a-z0-9-]+$/.test(spec))
      throw new Error("Unknown registry item " + spec)
    return spec.slice("@vega/".length)
  })
  const dependencies = install.match(/^npm install (.+)$/m)?.[1]
  const sections = []
  const guides = []
  for (const part of headings) {
    const [title, ...lines] = part.split("\n")
    const text = lines.join("\n").trim()
    if (/^API Reference$/i.test(title)) {
      const root = { id: "API Reference", title: "API Reference", blocks: [] }
      sections.push(root)
      for (const [index, section] of text.split(/(?=^### )/m).entries()) {
        const heading =
          section.match(/^### (.+)$/) ?? section.match(/^### (.+)\n/)
        const blocks = blocksFrom(section.slice(heading?.[0].length ?? 0))
        if (heading)
          sections.push({
            id: "api-" + index,
            title: heading[1],
            blocks,
            apiIndex: index,
          })
        else root.blocks = blocks
      }
    } else if (
      !["Installation", "Usage", "Examples"].includes(title) &&
      !text.includes("<ComponentPreview") &&
      !text.includes("\n### ") &&
      !text.startsWith("### ")
    ) {
      const blocks = blocksFrom(text)
      if (
        blocks.length &&
        !blocks.some(
          (block) =>
            !block.startsWith("```") &&
            /<\/?[A-Z]\w*\b[^\n]*>|^\{/m.test(block.replace(/`[^`]*`/g, ""))
        )
      )
        guides.push({ id: "guide-" + guides.length, title, blocks })
    }
  }
  return {
    items,
    dependencies,
    examplesHeading: headings.some((part) => part.startsWith("Examples\n")),
    guides,
    sections,
  }
}
