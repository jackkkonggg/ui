import componentPages from "./component-pages.json"
import foundationDocs from "./foundation-docs.json"
import {
  blocks as blockPages,
  charts as chartPages,
} from "./galleries/registry.generated"

export type Section =
  | "Foundations"
  | "Components"
  | "Charts"
  | "Blocks"
  | "Examples"
export type Page = {
  section: Section
  slug: string
  title: string
  group: string
  description?: string
}
export const sections: Section[] = [
  "Foundations",
  "Components",
  "Charts",
  "Blocks",
  "Examples",
]
function pages(
  section: Section,
  items: readonly {
    slug: string
    title: string
    group?: string
    description?: string
  }[]
): Page[] {
  return items.map((i) => ({ ...i, section, group: i.group ?? section }))
}
const componentGroups: Record<string, string> = {}
for (const [group, names] of Object.entries({
  "Forms and selection":
    "button button-group calendar checkbox combobox date-picker field form input input-group input-otp label questionnaire radio-group select slider switch textarea toggle toggle-group",
  Navigation:
    "accordion breadcrumb carousel collapsible menubar navigation-menu pagination sidebar tabs",
  "Overlays and feedback":
    "alert alert-dialog command context-menu dialog drawer dropdown-menu hover-card popover progress sheet skeleton sonner spinner toast tooltip",
  "Layout and data":
    "aspect-ratio avatar badge card chart code-block data-table direction empty item kbd resizable scroll-area separator table typography",
  Conversation: "attachment bubble marker message message-scroller trace",
}))
  for (const slug of names.split(" ")) componentGroups[slug] = group
export const library: Record<Section, Page[]> = {
  Foundations: pages("Foundations", [
    { slug: "installation", title: "Installation", group: "Getting started" },
    ...Object.entries(foundationDocs).map(([slug, { title, description }]) => ({
      slug,
      title,
      description,
      group: "Getting started",
    })),
    { slug: "colors", title: "Colors" },
    { slug: "typography", title: "Typography" },
  ]),
  Components: pages(
    "Components",
    componentPages.map((p) => ({ ...p, group: componentGroups[p.slug] }))
  ),
  Charts: pages("Charts", chartPages),
  Blocks: pages("Blocks", blockPages),
  Examples: pages(
    "Examples",
    [
      "settings",
      "dashboard",
      "tasks",
      "authentication",
      "editorial",
      "playground",
    ].map((slug) => ({
      slug,
      title:
        slug === "settings"
          ? "Provider Settings"
          : slug[0].toUpperCase() + slug.slice(1),
    }))
  ),
}
export function indexOf(section: Section): Page {
  return { section, slug: "", title: section, group: section }
}
export const foundationPage = (slug: string) =>
  library.Foundations.find((item) => item.slug === slug)!

export const gettingStarted = [
  ...[
    "overview",
    "installation",
    "theming",
    "typography",
    "typography-rules",
  ].map(foundationPage),
  library.Components.find((item) => item.slug === "form")!,
  foundationPage("colors"),
]

export function sectionLanding(section: Section) {
  return section === "Foundations"
    ? foundationPage("overview")
    : indexOf(section)
}

export function foundationLink(path: string): Page | undefined {
  const [route] = path.split("#")
  if (route === "/docs/components") return indexOf("Components")
  if (route === "/blocks") return indexOf("Blocks")
  if (route === "/charts/area") return indexOf("Charts")
  const slug = route.replace(/^\/(docs\/)?/, "")
  return library.Foundations.find((item) => item.slug === slug)
}
export const home: Page = {
  section: "Components",
  slug: "/",
  title: "Vega Design",
  group: "",
}
// The current page is last, with at most 30 previous pages available for Back.
export function catalogHistory(history: Page[], next: Page | "back"): Page[] {
  const current = history[history.length - 1]
  if (next === "back") {
    return history.length > 1
      ? history.slice(0, -1)
      : [indexOf(current.section)]
  }
  if (next.section === current.section && next.slug === current.slug) {
    return next === current ? history : [...history.slice(0, -1), next]
  }
  return [...history.slice(-30), next]
}

export const shortcuts = [
  library.Foundations.find((page) => page.slug === "typography")!,
  library.Components.find((p) => p.slug === "select")!,
  library.Examples[0],
]
const allPages = sections.flatMap((s) => library[s])

export function groupPages(items: Page[], bySection = false) {
  const groups = new Map<string, Page[]>()
  for (const item of items) {
    const key = bySection ? item.section : item.group
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(item)
  }
  return [...groups]
}

export function matchingPages(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/)
  const score = (item: Page) => {
    const title = item.title.toLowerCase()
    if (title === words.join(" ") || item.slug === words.join("-")) return 3
    if (title.startsWith(words.join(" "))) return 2
    return words.every((word) =>
      (title + " " + item.slug + " " + item.group).toLowerCase().includes(word)
    )
      ? 1
      : 0
  }
  return allPages
    .map((item) => ({ item, rank: score(item) }))
    .filter((x) => x.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map((x) => x.item)
}
