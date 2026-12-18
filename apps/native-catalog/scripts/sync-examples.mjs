import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { relative } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

import {
  exampleCode,
  tabId,
  examples as tabs,
} from "../src/demos/tab-source.ts"
import { checkOnly, syncJson } from "./catalog-artifact.mjs"
import { highlight, highlighter, palette } from "./code-highlighter.mjs"
import {
  exampleRegistries,
  importedDependency,
  relevantImport,
} from "./demo-source.mjs"
import { createSourceArchive } from "./source-archive.mjs"
import { article, componentDocs } from "./web-catalog.mjs"

const target = new URL("../src/demos/", import.meta.url)
const directory = fileURLToPath(new URL("../src/", import.meta.url))
const sourceSections = {}
const examples = {}
const articles = {}
const printer = ts.createPrinter()
const archive = createSourceArchive(directory, (json) => json.trimEnd())
const importKeys = new Map()

const demos = fileURLToPath(target)
const registries = exampleRegistries(
  fileURLToPath(new URL("native-examples.tsx", target)),
  "registry"
)
for (const path of [...registries.keys()].sort()) {
  const file = relative(demos, path)
  const { registry, source, declarations: snippets } = registries.get(path)
  const imports = source.statements.filter(ts.isImportDeclaration)
  for (const prop of registry.properties) {
    assert(ts.isPropertyAssignment(prop), file)
    const name = prop.name.text
    assert(!(name in examples), "Duplicate native example " + name)
    const sections = new Set(),
      used = new Set(["React"])
    function visit(node) {
      if (ts.isIdentifier(node)) {
        used.add(node.text)
        if (snippets.has(node.text)) {
          const declaration = snippets.get(node.text)
          const symbol = ts.isVariableStatement(declaration)
            ? declaration.declarationList.declarations[0].name.getText(source)
            : node.text
          const id = file + "/" + symbol
          if (!sections.has(id)) {
            sections.add(id)
            sourceSections[id] = declaration.getText(source)
            ts.forEachChild(declaration, visit)
          }
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(prop.initializer)
    const entry = file + "/" + name,
      needed = new Map()
    const relevant = imports
      .map((imp) => relevantImport(imp, used))
      .filter(Boolean)
    for (const imp of relevant) {
      const dependency = importedDependency(path, imp)
      if (dependency) {
        const [child, names] = dependency
        needed.set(child, new Set([...(needed.get(child) ?? []), ...names]))
      }
    }
    const importsText = relevant
      .map((imp) => printer.printNode(ts.EmitHint.Unspecified, imp, source))
      .join("\n")
    if (!importKeys.has(importsText))
      importKeys.set(importsText, "imports-" + (importKeys.size + 1))
    const importId = importKeys.get(importsText)
    sourceSections[importId] = importsText
    sourceSections[entry] =
      "export const Example = " + prop.initializer.getText(source)
    examples[name] = {
      path: relative(directory, path),
      sections: [
        importId,
        ...[...sections].sort(
          (a, b) =>
            snippets.get(a.slice(file.length + 1)).pos -
            snippets.get(b.slice(file.length + 1)).pos
        ),
        entry,
      ],
      files: await archive.collect(needed),
    }
  }
}
let total = 0,
  covered = 0
const omitted = []
const tabExamples = Object.fromEntries(
  tabs.map((tab) => {
    const id = tabId(tab)
    return [id, { path: id + ".tsx", ...highlight(exampleCode(tab)) }]
  })
)
for (const file of readdirSync(componentDocs).filter((f) =>
  f.endsWith(".mdx")
)) {
  const slug = file.slice(0, -4)
  const { mdx, examples: previews } = article(slug)
  const entries = []
  for (const { name, index, previewClasses, align, hideCode } of previews) {
    total++
    if (
      !examples[name] &&
      !(slug === "tabs" && Object.hasOwn(tabExamples, name))
    ) {
      omitted.push(name)
      continue
    }
    covered++
    if (slug === "tabs") continue
    const before = mdx.slice(0, index)
    const heading = [...before.matchAll(/^#{2,5} (.+)$/gm)].at(-1)
    assert(heading, name + " missing heading")
    const raw = before.slice(heading.index + heading[0].length).trim()
    const prose =
      raw.length <= 900 &&
      !raw.includes("ComponentPreview") &&
      !raw.includes("\u0060\u0060\u0060")
        ? raw.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\n(?!\n)/g, " ")
        : ""
    entries.push({
      id: name + "-" + entries.length,
      name,
      title: heading[1],
      prose,
      previewClasses,
      align,
      hideCode,
    })
  }
  if (entries.length) articles[slug] = entries
}
if (checkOnly)
  assert.equal(
    omitted.length,
    0,
    "Web previews missing from the native registry: " + omitted.join(", ")
  )
for (const name of Object.keys(examples))
  assert(
    Object.values(articles).some((rows) => rows.some((r) => r.name === name)),
    name + " is not referenced by a web article"
  )
const sections = Object.fromEntries(
  Object.entries(sourceSections).map(([id, code]) => [id, highlight(code)])
)
highlighter.dispose()
for (const [file, data] of [
  ["example-sections.json", articles],
  [
    "example-source.json",
    {
      palette,
      examples,
      sections,
      supportingFiles: archive.files,
      tabExamples,
    },
  ],
]) {
  syncJson(new URL(file, target), data)
}
console.log(
  covered +
    "/" +
    total +
    " below-fold preview references (" +
    Object.keys(examples).length +
    " registered native examples plus Tabs)"
)
if (process.argv.includes("--unmapped")) console.log(omitted.join("\n"))
