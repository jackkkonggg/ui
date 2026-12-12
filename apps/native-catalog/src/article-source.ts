import type { Snippet, SourceFile } from "./code-runs"
import pages from "./component-pages.json"
import demos from "./demos/example-source.json"
import source from "./native-source.json"

type FileEntry = Snippet & { path: string }
const components: Record<string, { files: string[]; usage: Snippet }> =
  source.components
const files: Record<string, FileEntry> = source.files
const fences: Record<string, Snippet> = source.fences
const examples: Record<
  string,
  { path: string; sections: string[]; files: string[] }
> = demos.examples
const sections: Record<string, Snippet> = demos.sections
const supportingFiles: Record<string, FileEntry> = demos.supportingFiles
const tabs: Record<string, FileEntry> = demos.tabExamples

export const installation = { ...source.installation, palette: source.palette }

export function foundationCode(block: string) {
  return { ...fences[block], palette: source.palette }
}

export function componentArticle(slug: string) {
  const page = pages.find((entry) => entry.slug === slug)!
  const component = components[slug]
  const { palette } = source
  return {
    ...page,
    usage: { ...component.usage, palette },
    files: component.files.map((id) => ({ ...files[id], palette })),
  }
}

export function exampleFiles(name: string): SourceFile[] {
  const { palette } = demos
  if (Object.hasOwn(tabs, name)) return [{ ...tabs[name], palette }]
  const example = examples[name]
  const parts = example.sections.map((id) => sections[id])
  return [
    {
      path: example.path,
      code: parts.map((part) => part.code).join("\n\n"),
      runs: parts.map((part) => part.runs).join("\n\n"),
      palette,
    },
    ...example.files.map((id) => ({ ...supportingFiles[id], palette })),
  ]
}

export function articleMarkdown(slug: string) {
  const { title, description, usage, files } = componentArticle(slug)
  const fenced = (language: string, data: string) =>
    ["```" + language, data, "```"].join("\n")
  return [
    "# " + title,
    description,
    "## Installation",
    fenced("sh", installation.code),
    "## Usage",
    fenced("tsx", usage.code),
    "## Preview source",
    ...files.flatMap((file) => [
      "### " + file.path,
      fenced(file.path.endsWith(".json") ? "json" : "tsx", file.code),
    ]),
  ].join("\n\n")
}
