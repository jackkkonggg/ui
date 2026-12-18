import componentPages from "./component-pages.json"
import { examples as tabs, tabId } from "./demos/tab-source"
import foundationDocs from "./foundation-docs.json"
import {
  blocks as blockPages,
  charts as chartPages,
} from "./galleries/registry.generated"
import {
  examplesFor,
  referenceFor,
  type ReferenceSection,
} from "./reference-model"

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
  anchor?: string
  installable?: boolean
  isNew?: boolean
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
    {
      slug: "forms",
      title: "Forms",
      description:
        "Validate a username, show an error beside its field, and confirm a successful submission.",
    },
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
  foundationPage("forms"),
  foundationPage("colors"),
]

export const headerSections = [
  "Foundations",
  "Components",
  "Blocks",
  "Charts",
] as const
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
  if (route.startsWith("/docs/components/"))
    return library.Components.find(
      (item) => item.slug === route.split("/").pop()
    )
  const slug = route.replace(/^\/(docs\/)?/, "")
  return library.Foundations.find((item) => item.slug === slug)
}
export function referenceLink(path: string, slug?: string): Page | undefined {
  const [route, fragment] = path.split("#")
  const page = route
    ? foundationLink(route)
    : library.Components.find((item) => item.slug === slug)
  if (!page || !fragment) return page
  const section = articleSections(page).find(
    (row) =>
      row.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, "") === fragment
  )
  return section ? { ...page, anchor: section.id } : route ? page : undefined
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

export const installationSections = [
  {
    title: "Install the packages",
    body: "In this workspace, add @jackkkonggg/vega-native to your app and install the SVG renderer. For an app outside the workspace, pack vega-native and vega-tokens and install both local tarballs. Set the package manager\u2019s @jackkkonggg/vega-tokens override to the local tokens tarball so vega-native resolves that copy.",
  },
  {
    title: "Configure the Apple host",
    body: "Add Onest.ttf, IBMPlexMono-500.ttf and IBMPlexMono-600.ttf from the native package to Copy Bundle Resources. Register them before mounting React. On Mac, resolve react-native imports to react-native-macos. A manually configured Podfile needs RNSVG and the VegaNative accessibility pod in the macOS app target.",
  },
  {
    title: "Use a component",
    body: "Mount one OverlayHost at the root of the window so menus and dialogs can appear above the page.",
  },
]
export const formSections = [
  {
    title: "Install the example",
    body: "Install Vega Native and the SVG renderer, register the fonts, then copy the ProfileForm example above into your app. Mount OverlayHost at the root to display the confirmation toast.",
  },
  {
    title: "How validation works",
    body: "The username accepts 3 to 10 letters, digits, or underscores. Save shows an error below the input if validation fails. A valid submission displays the accepted username in a toast. Reset clears the field and the validation message.",
  },
]
export function articleSections(page: Page) {
  const rows: (Omit<ReferenceSection, "blocks"> & {
    body?: string
    blocks?: string[]
  })[] = []
  function add(title: string, body?: string, id = title) {
    rows.push({ id, title, body })
  }
  if (page.section === "Foundations") {
    if (page.slug === "forms")
      formSections.forEach((row) => add(row.title, row.body))
    if (page.slug === "installation")
      installationSections.forEach((row) => add(row.title, row.body))
    const doc = foundationDocs[page.slug as keyof typeof foundationDocs]
    if (doc) {
      for (const block of doc.blocks) {
        if (block.startsWith("## ")) add(block.slice(3))
        else if (
          rows.length &&
          !block.startsWith("<") &&
          !block.startsWith("```")
        )
          rows[rows.length - 1].body =
            (rows[rows.length - 1].body ?? "") + " " + block
      }
    }
  }
  if (page.section === "Components" && page.slug && page.slug !== "/") {
    add("Installation")
    add("Usage")
    const reference = referenceFor(page.slug)
    rows.push(...reference.guides)
    if (page.slug === "select") add("Language selection")
    if (reference.examplesHeading) add("Examples")
    if (page.slug === "tabs")
      tabs.forEach((row) => add(row.title, "", tabId(row)))
    for (const { title, prose, id } of examplesFor(page.slug))
      add(title, prose, id)
    rows.push(...reference.sections)
  }
  return rows
}

type SearchRow = Page & { label: string; category: string }
const searchIndex = [...library.Foundations, ...library.Components]
  .flatMap((page) => {
    const root = { page, anchor: undefined, apiIndex: undefined }
    return [
      { ...root, text: page.title, heading: true },
      { ...root, text: page.description ?? "", heading: false },
      ...articleSections(page).flatMap((row) => {
        const content = row.blocks ?? [row.body ?? ""]
        const { id: anchor, apiIndex } = row
        return [
          { page, text: row.title, anchor, apiIndex, heading: true },
          ...content
            .filter(
              (block) =>
                block && !block.startsWith("```") && !block.startsWith("|")
            )
            .map((block) => ({
              page,
              anchor,
              apiIndex,
              heading: false,
              text: block
                .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                .replace(/[*`]/g, "")
                .replace(/\s+/g, " ")
                .trim(),
            })),
        ]
      }),
    ]
  })
  .map((entry) => ({ ...entry, lower: entry.text.toLowerCase() }))

export function searchRows(query: string): SearchRow[] {
  const q = query.trim().toLowerCase()
  const rows: SearchRow[] = []
  for (const section of headerSections) {
    const page = sectionLanding(section)
    if (!q || page.title.toLowerCase() === q)
      rows.push({ ...page, label: page.title, category: "Pages" })
  }
  const matches = q
    ? matchingPages(q)
    : [...gettingStarted, ...library.Components, ...library.Examples]
  for (const page of matches) {
    rows.push({
      ...page,
      label: page.slug === "overview" ? "Overview" : page.title,
      category:
        page.section === "Foundations"
          ? "Getting Started"
          : page.section === "Examples"
            ? "Full-page examples"
            : page.section,
    })
  }
  if (q) {
    const words = q.split(/\s+/)
    const hits = searchIndex.filter(({ lower }) =>
      words.every((word) => lower.includes(word))
    )
    function score(entry: (typeof hits)[number]) {
      if (!entry.heading) return 0
      if (entry.lower === q) return 6
      if (!entry.anchor) return 5
      if (entry.lower.startsWith(q)) return entry.lower.includes(" ") ? 3 : 4
      return 2
    }
    const seen = new Set<string>()
    for (const { page, text, anchor } of hits.sort(
      (a, b) =>
        score(b) - score(a) ||
        (a.apiIndex !== undefined &&
        b.apiIndex !== undefined &&
        a.page === b.page
          ? b.apiIndex - a.apiIndex
          : 0)
    )) {
      if (
        seen.has(text) ||
        (text.toLowerCase() === q &&
          matches.some((page) => page.title.toLowerCase() === q))
      )
        continue
      seen.add(text)
      rows.push({ ...page, anchor, label: text, category: "Search Results" })
      if (seen.size === 30) break
    }
  }
  return rows
}
