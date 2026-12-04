import catalog from "@/vega/catalog.json"

export const registryBase = "https://raw.githubusercontent.com/jackkkonggg/ui/main/apps/v4/public/r/vega"
export const sourceBase = "https://github.com/jackkkonggg/ui/blob/main/apps/v4/vega"
export const cli = "pnpm dlx shadcn@4.23.1"
export const componentGroups = [...new Set(catalog.map((entry) => entry.group))]
export const sectionId = (title: string) => title.toLowerCase().replaceAll(" ", "-")
export type CatalogItem = (typeof catalog)[number]

const guides = [
  { path: "", title: "Introduction", description: "Vega is a dark React design system built on ui-sdk. Install its components into your project and edit the source alongside your application." },
  { path: "installation", title: "Installation", description: "Connect your React project to the Vega registry and install your first component." },
  { path: "theming", title: "Theming", description: "Set the corner radius, choose a typeface, and use Vega’s semantic colors in your application." },
  { path: "components", title: "Components", description: "Browse the components in the Vega registry. Each page includes a live example, an install command, and source you can copy." },
]

export const docsPages = [
  ...guides,
  ...catalog.map(({ slug, title, description }) => ({ path: `components/${slug}`, title, description })),
]
export const docUrl = (path: string) => path ? `/docs/${path}` : "/docs"

export function getDocPage(slug: string[] = []) {
  const path = slug.join("/")
  const index = docsPages.findIndex((page) => page.path === path)
  if (index === -1) return null
  return {
    ...docsPages[index],
    previous: docsPages[index - 1],
    next: docsPages[index + 1],
    component: slug[0] === "components" ? catalog.find((item) => item.slug === slug[1]) : undefined,
  }
}

export function getHeadings(path: string, component?: CatalogItem) {
  if (component) return ["Preview", "Installation", "Usage", ...(component.slug === "button" ? ["Examples"] : []), "API reference"]
  if (path === "components") return componentGroups
  if (path === "installation") return ["Initialize a project", "Use an existing configuration", "Add a component"]
  if (path === "theming") return ["Border radius", "Appearance control", "Colors", "Typography"]
  return ["Getting started", "Component source", "Monitoring workspace"]
}
