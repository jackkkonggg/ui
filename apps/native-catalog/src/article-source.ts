import pages from "./component-pages.json"
import source from "./native-source.json"

export type SourceFile = { path: string; code: string }

export const installCommand =
  "pnpm add '@jackkkonggg/vega-native@workspace:*' react-native-svg@15.16.2"

const components: Record<string, { files: string[]; usage: string }> =
  source.components
const sourceFiles: Record<string, SourceFile> = source.files

export function componentArticle(slug: string) {
  const page = pages.find((entry) => entry.slug === slug)!
  const { files, usage } = components[slug]
  return { ...page, usage, files: files.map((key) => sourceFiles[key]) }
}

export function articleMarkdown(slug: string) {
  const { title, description, usage, files } = componentArticle(slug)
  const fenced = (language: string, data: string) =>
    ["```" + language, data, "```"].join("\n")
  return [
    "# " + title,
    description,
    "## Installation",
    fenced("sh", installCommand),
    "## Usage",
    fenced("tsx", usage),
    "## Preview source",
    ...files.flatMap((file) => [
      "### " + file.path,
      fenced(file.path.endsWith(".json") ? "json" : "tsx", file.code),
    ]),
  ].join("\n\n")
}
