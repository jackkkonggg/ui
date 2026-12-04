import { readFileSync } from "node:fs"
import { posix, resolve } from "node:path"
import ts from "typescript"
import { expect, it } from "vitest"

import manifest from "../vega/registry.json"
import catalog from "../vega/catalog.json"

const items = new Map(manifest.items.map((item) => [item.name, item]))
type Item = (typeof manifest.items)[number]

function closure(name: string, visiting: string[] = []): Item[] {
  const item = items.get(name)
  if (!item || visiting.includes(name)) {
    throw new Error(`Invalid registry dependency path: ${[...visiting, name].join(" → ")}`)
  }
  const children = (item.registryDependencies ?? []).flatMap((dependency) => {
    expect(dependency).toMatch(/^@vega\//)
    return closure(dependency.slice(6), [...visiting, name])
  })
  return [item, ...children]
}

it("each item installs with all relative imports and third-party dependencies it uses", () => {
  for (const { name } of manifest.items) {
    const graph = closure(name)
    const files = new Map(graph.flatMap((item) => (item.files ?? []).map((file) => [file.target, file] as const)))
    const dependencies = graph.flatMap((item) => item.dependencies ?? [])
    for (const file of files.values()) {
      const source = readFileSync(resolve("vega", file.path), "utf8")
      const imports = file.path.endsWith(".css")
        ? [...source.matchAll(/@import\s+["']([^"']+)["']/g)].map((match) => match[1])
        : /\.tsx?$/.test(file.path)
          ? ts.preProcessFile(source, true, true).importedFiles.map((ref) => ref.fileName)
          : []
      for (const specifier of imports) {
        const hint = `${name}: ${file.target} imports ${specifier}`
        if (specifier.startsWith(".")) {
          const imported = posix.join(posix.dirname(file.target), specifier)
          expect([imported, imported + ".ts", imported + ".tsx"].some((target) => files.has(target)), hint).toBe(true)
        } else {
          const parts = specifier.split("/")
          const pkg = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
          expect(pkg === "react" || dependencies.some((dep) => dep.startsWith(pkg + "@")), hint).toBe(true)
        }
      }
    }
  }
})

it("each documented component has an installable item and example", () => {
  for (const { slug } of catalog) {
    expect(items.has(slug), slug).toBe(true)
    expect(readFileSync(resolve("vega/examples", slug + ".tsx"), "utf8")).toContain("export default")
  }
})
