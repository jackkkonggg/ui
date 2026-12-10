import { examplePages, siteConfig } from "@/lib/config"
import { docsNavigation } from "@/lib/source"

export const dynamic = "force-static"

export function GET() {
  const groups = [
    ...docsNavigation,
    {
      label: "Catalog",
      items: [
        { label: "Components", href: "/docs/components" },
        { label: "Charts", href: "/charts/area" },
        { label: "Blocks", href: "/blocks" },
        ...examplePages,
      ],
    },
  ]

  const sections = groups.map(({ label, items }) => {
    const links = items.map(
      ({ label, href }) => `- [${label}](${new URL(href, siteConfig.url).href})`
    )
    return [`## ${label}`, "", ...links].join("\n")
  })

  return new Response(
    [
      `# ${siteConfig.name}`,
      `> ${siteConfig.description}`,
      ...sections,
      "",
    ].join("\n\n"),
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    }
  )
}
