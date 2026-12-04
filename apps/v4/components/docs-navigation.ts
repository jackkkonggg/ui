import { componentGroups, docsPages, docUrl } from "@/lib/vega-docs"
import catalog from "@/vega/catalog.json"

export type NavigationGroup = {
  title: string
  links: { title: string; href: string }[]
}

export const primaryLinks = [
  { title: "Docs", href: "/docs" },
  { title: "Components", href: "/docs/components" },
  { title: "Monitoring", href: "/monitoring" },
]

export const navigationGroups: NavigationGroup[] = [
  {
    title: "Getting started",
    links: docsPages
      .filter((page) => !page.path.includes("/"))
      .map(({ path, title }) => ({ title, href: docUrl(path) })),
  },
  ...componentGroups.map((group) => ({
    title: group,
    links: catalog
      .filter((item) => item.group === group)
      .map((item) => ({ title: item.title, href: `/docs/components/${item.slug}` })),
  })),
]
