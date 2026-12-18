import type { Snippet, SourceFile } from "./code-runs"
import pages from "./component-pages.json"
import demos from "./demos/example-source.json"
import { examples as tabs, tabId } from "./demos/tab-source"
import source from "./native-source.json"
import {
  examplesFor,
  installFor,
  referenceRows,
  type Manager,
} from "./reference-model"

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
const tabFiles: Record<string, FileEntry> = demos.tabExamples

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
  if (Object.hasOwn(tabFiles, name)) return [{ ...tabFiles[name], palette }]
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

function fenced(language: string, data: string) {
  return ["```" + language, data, "```"].join("\n")
}
export function previewMarkdown(slug: string) {
  return [
    "## Preview source",
    ...componentArticle(slug).files.flatMap((file) => [
      "### " + file.path,
      fenced(file.path.endsWith(".json") ? "json" : "tsx", file.code),
    ]),
  ].join("\n\n")
}
export function articleMarkdown(slug: string, manager?: Manager) {
  const command = manager && installFor(slug, manager)
  const { title, description, usage } = componentArticle(slug)
  return [
    "# " + title,
    description,
    "## Installation",
    ...(command ? ["### Web", fenced("sh", command), "### Native"] : []),
    fenced("sh", installation.code),
    "## Usage",
    fenced("tsx", usage.code),
    previewMarkdown(slug),
    ...(slug === "tabs"
      ? tabs.flatMap((row) => [
          "## " + row.title,
          fenced("tsx", exampleFiles(tabId(row))[0].code),
        ])
      : []),
    ...examplesFor(slug).flatMap((row) => [
      "## " + row.title,
      row.prose,
      fenced("tsx", exampleFiles(row.name)[0].code),
    ]),
    ...(manager
      ? referenceRows(slug).flatMap((row) => [
          (row.apiIndex !== undefined ? "### " : "## ") + row.title,
          ...row.blocks,
        ])
      : []),
  ].join("\n\n")
}
