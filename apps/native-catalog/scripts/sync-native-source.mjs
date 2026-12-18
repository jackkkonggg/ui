import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

import documents from "../src/foundation-docs.json" with { type: "json" }
import reference from "../src/web-reference.json" with { type: "json" }
import { checkOnly, syncJson } from "./catalog-artifact.mjs"
import { checkSourceExamples } from "./check-source-examples.mjs"
import { highlight, highlighter, palette } from "./code-highlighter.mjs"
import { excerpt, previewEntries } from "./demo-source.mjs"
import { createSourceArchive } from "./source-archive.mjs"

const directory = fileURLToPath(new URL("../src/", import.meta.url))
const entry = fileURLToPath(
  new URL("../../../packages/vega-native/src/index.ts", import.meta.url)
)
const pages = JSON.parse(
  readFileSync(resolve(directory, "component-pages.json"), "utf8")
)
const program = ts.createProgram([entry], {
  jsx: ts.JsxEmit.ReactJSX,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
  noLib: true,
  types: [],
})
const checker = program.getTypeChecker()
const names = new Set(
  checker
    .getExportsOfModule(
      checker.getSymbolAtLocation(program.getSourceFile(entry))
    )
    .map((symbol) => symbol.name)
)
const previews = previewEntries(directory)
assert.deepEqual(
  [...previews.keys()].sort(),
  pages.map((p) => p.slug).sort(),
  "Every article needs a live preview"
)
const components = {}
const archive = createSourceArchive(directory, (json) =>
  JSON.stringify(JSON.parse(json), null, 2)
)

// These examples demonstrate a composition built from smaller parts.
const composedPreviews = {
  "code-block": "ScrollFadeView",
  collapsible: "DisclosurePanel",
  form: "Field",
  label: "Checkbox",
  message: "Bubble",
  questionnaire: "QuestionnaireExample",
  sidebar: "SidebarPanel",
  sonner: "Toast",
  trace: "TraceDisclosure",
}

for (const { slug } of pages) {
  const name =
    {
      "input-otp": "InputOTP",
      "navigation-menu": "PanelMenu",
      resizable: "ResizablePanelGroup",
      typography: "Text",
    }[slug] ??
    slug
      .split("-")
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join("")
  assert(names.has(name), "Missing native public export for " + slug)
  const target = previews.get(slug)
  const files = await archive.collect(
    new Map([[target.path, new Set([target.name])]]),
    {
      path: target.path,
      slug,
    }
  )
  const usage = await excerpt(resolve(directory, "component-usage.tsx"), [
    name + "Usage",
  ])
  assert(
    new RegExp(`<V\\.${name}(?=[\\s/>])`).test(usage.code),
    "Usage must render the public component for " + slug
  )
  const expected = composedPreviews[slug] ?? name
  const element = new RegExp(`<(?:V\\.)?${expected}(?=[\\s/>])`)
  assert(
    files.some((id) => element.test(archive.files[id].code)),
    `The live ${slug} preview must render ${expected}`
  )
  components[slug] = { name, files, usage: highlight(usage.code) }
}
const installCommand =
  "pnpm add '@jackkkonggg/vega-native@workspace:*' react-native-svg@15.16.2"

const fences = {}
for (const { blocks } of [
  ...Object.values(documents),
  ...Object.values(reference).flatMap((item) => [
    ...item.guides,
    ...item.sections,
  ]),
]) {
  for (const block of blocks) {
    if (!block.startsWith("```") || block.startsWith("```text")) continue
    const lines = block.split("\n")
    fences[block] = highlight(lines.slice(1, -1).join("\n"), lines[0].slice(3))
  }
}
const installation = highlight(installCommand, "shellscript")
highlighter.dispose()
syncJson(resolve(directory, "native-source.json"), {
  palette,
  installation,
  fences,
  components,
  files: archive.files,
})
if (checkOnly) checkSourceExamples(directory, components, archive.files)
console.log(
  pages.length + " native previews, usage examples and public exports"
)
