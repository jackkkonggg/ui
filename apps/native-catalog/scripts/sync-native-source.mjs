import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

import { checkOnly, syncJson } from "./catalog-artifact.mjs"
import { checkSourceExamples } from "./check-source-examples.mjs"
import { excerpt, previewEntries, previewTarget } from "./demo-source.mjs"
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

for (const { slug } of pages) {
  const name =
    { "input-otp": "InputOTP", typography: "Text" }[slug] ??
    slug
      .split("-")
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join("")
  assert(names.has(name), "Missing native public export for " + slug)
  const target = previewTarget(previews.get(slug), slug)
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
    usage.code.includes("<V." + name),
    "Usage must render the public component for " + slug
  )
  components[slug] = { name, files, usage: usage.code }
}
syncJson(resolve(directory, "native-source.json"), {
  components,
  files: archive.files,
})
if (checkOnly) checkSourceExamples(directory, components, archive.files)
console.log(
  pages.length + " native previews, usage examples and public exports"
)
