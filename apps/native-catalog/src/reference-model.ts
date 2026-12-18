import examples from "./demos/example-sections.json"
import documents from "./web-reference.json"

export type ExampleSection = (typeof examples)[keyof typeof examples][number]
const examplesBySlug: Record<string, ExampleSection[]> = examples
export const examplesFor = (slug: string) => examplesBySlug[slug] ?? []

export type ReferenceSection = {
  id: string
  title: string
  blocks: string[]
  apiIndex?: number
}
type Reference = {
  examplesHeading: boolean
  items?: string[]
  dependencies?: string
  guides: ReferenceSection[]
  sections: ReferenceSection[]
}
const references: Record<string, Reference> = documents
export const referenceFor = (slug: string) => references[slug]

export function referenceRows(slug: string) {
  const { guides, sections } = referenceFor(slug)
  return [...guides, ...sections]
}

export const launchers = {
  pnpm: "pnpm dlx",
  npm: "npx",
  yarn: "yarn dlx",
  bun: "bunx",
}
export type Manager = keyof typeof launchers
export function addCommand(manager: Manager, specs: Iterable<string>) {
  return [launchers[manager], "shadcn@latest add", ...specs].join(" ")
}
export function registryCommand(manager: Manager, ...items: string[]) {
  return addCommand(
    manager,
    items.map((name) => "@vega/" + name)
  )
}
export function installFor(slug: string, manager: Manager) {
  const items = referenceFor(slug)?.items
  return items && registryCommand(manager, ...items)
}
