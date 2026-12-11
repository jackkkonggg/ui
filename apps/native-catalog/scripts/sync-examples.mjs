import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { relative } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

import { checkOnly, syncJson } from "./catalog-artifact.mjs"
import { importedDependency, relevantImport } from "./demo-source.mjs"
import { createSourceArchive } from "./source-archive.mjs"

const target = new URL("../src/demos/", import.meta.url)
const directory = fileURLToPath(new URL("../src/", import.meta.url))
const docs = new URL(
  "../../v4/content/docs/components/ui-sdk/",
  import.meta.url
)
const sourceSections = {}
const examples = {}
const articles = {}
const printer = ts.createPrinter()
const archive = createSourceArchive(directory, (json) => json.trimEnd())
const importKeys = new Map()

function registryModules(file, registry, found = new Set()) {
  const source = ts.createSourceFile(
    file,
    readFileSync(new URL(file, target), "utf8"),
    ts.ScriptTarget.ESNext,
    true
  )
  const imported = new Map()
  let map
  for (const statement of source.statements) {
    if (
      ts.isImportDeclaration(statement) &&
      statement.importClause?.namedBindings &&
      ts.isNamedImports(statement.importClause.namedBindings)
    ) {
      for (const item of statement.importClause.namedBindings.elements)
        imported.set(item.name.text, [
          statement.moduleSpecifier.text,
          item.propertyName?.text ?? item.name.text,
        ])
    }
    if (ts.isVariableStatement(statement)) {
      const declaration = statement.declarationList.declarations.find(
        (item) => item.name.getText() === registry
      )
      if (declaration) map = declaration.initializer
    }
  }
  assert(
    map && ts.isObjectLiteralExpression(map),
    file + " must define " + registry
  )
  for (const prop of map.properties) {
    if (ts.isPropertyAssignment(prop)) {
      found.add(file)
      continue
    }
    assert(
      ts.isSpreadAssignment(prop) && ts.isIdentifier(prop.expression),
      "Unsupported registration in " + file
    )
    const [module, symbol] = imported.get(prop.expression.text) ?? []
    assert(module, "Unresolved registration " + prop.expression.text)
    const child = [module.slice(2) + ".tsx", module.slice(2) + ".ts"].find(
      (name) => existsSync(new URL(name, target))
    )
    assert(child, "Missing native registry " + module)
    registryModules(child, symbol, found)
  }
  return [...found].sort()
}
for (const file of registryModules("native-examples.tsx", "registry")) {
  const path = fileURLToPath(new URL(file, target))
  const source = ts.createSourceFile(
    file,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.ESNext,
    true,
    ts.ScriptKind.TSX
  )
  const snippets = new Map(),
    imports = []
  let variants
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      imports.push(statement)
      continue
    }
    if (
      (ts.isFunctionDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement) ||
        ts.isInterfaceDeclaration(statement) ||
        ts.isEnumDeclaration(statement)) &&
      statement.name
    ) {
      snippets.set(statement.name.text, statement)
      continue
    }
    if (!ts.isVariableStatement(statement)) continue
    for (const v of statement.declarationList.declarations) {
      if (
        statement.modifiers?.some(
          (m) => m.kind === ts.SyntaxKind.ExportKeyword
        ) &&
        v.name.text.endsWith("Examples") &&
        ts.isObjectLiteralExpression(v.initializer)
      )
        variants = v.initializer
      else snippets.set(v.name.text, statement)
    }
  }
  if (!variants) continue
  for (const prop of variants.properties) {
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
const tabExamples = new Set(
  [
    ...readFileSync(new URL("tab-examples.tsx", target), "utf8").matchAll(
      /title: "(Line|Vertical|Disabled|Icons)"/g
    ),
  ].map(([, name]) => "tabs-" + name.toLowerCase())
)
for (const file of readdirSync(docs).filter((f) => f.endsWith(".mdx"))) {
  const slug = file.slice(0, -4)
  const mdx = readFileSync(new URL(file, docs), "utf8")
  const tags = [...mdx.matchAll(/<ComponentPreview\b([\s\S]*?)\/>/g)].slice(1)
  const entries = []
  for (const match of tags) {
    const attrs = match[1]
    const name = /name="([^"]+)"/.exec(attrs)?.[1]
    if (!name) continue
    total++
    if (!examples[name] && !(slug === "tabs" && tabExamples.has(name))) {
      omitted.push(name)
      continue
    }
    covered++
    if (slug === "tabs") continue
    const before = mdx.slice(0, match.index)
    const heading = [...before.matchAll(/^#{2,5} (.+)$/gm)].at(-1)
    assert(heading, name + " missing heading")
    const raw = before.slice(heading.index + heading[0].length).trim()
    const prose =
      raw.length <= 900 &&
      !raw.includes("ComponentPreview") &&
      !raw.includes("\u0060\u0060\u0060")
        ? raw.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\n(?!\n)/g, " ")
        : ""
    const classes = attrs.match(/previewClassName="([^"]*)"/)?.[1] ?? ""
    entries.push({
      name,
      title: heading[1],
      prose,
      previewClasses: classes,
      align: attrs.match(/\balign="(start|center|end)"/)?.[1] ?? "center",
      hideCode: /\bhideCode\b/.test(attrs),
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
for (const [file, data] of [
  ["example-sections.json", articles],
  [
    "example-source.json",
    { examples, sourceSections, supportingFiles: archive.files },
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
