import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises"
import { randomUUID } from "node:crypto"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const source = fileURLToPath(new URL("./", import.meta.url))
const manifest = JSON.parse(await readFile(join(source, "registry.json"), "utf8"))
const { values } = parseArgs({ options: { output: { type: "string" } } })
const output = resolve(values.output ?? join(source, "../public/r/vega"))
const names = new Set()
const targets = new Set()

for (const { name } of manifest.items) {
  if (!/^[a-z0-9-]+$/.test(name) || names.has(name) || name === "registry") {
    throw new Error(`Invalid or duplicate item name: ${name}`)
  }
  names.add(name)
}

if (process.env.VEGA_REGISTRY_ORIGIN) {
  const origin = new URL(process.env.VEGA_REGISTRY_ORIGIN)
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)
  if (
    origin.href !== origin.origin + "/" ||
    !(origin.protocol === "https:" || (origin.protocol === "http:" && local))
  ) {
    throw new Error("Use an HTTPS origin or a loopback HTTP origin for VEGA_REGISTRY_ORIGIN.")
  }
  const base = manifest.items.find(({ name }) => name === "vega-base")
  base.config.registries["@vega"] = `${origin.origin}/r/vega/{name}.json`
}

const payloads = new Map()
for (const item of manifest.items) {
  for (const dependency of item.registryDependencies ?? []) {
    if (!dependency.startsWith("@vega/") || !names.has(dependency.slice(6))) {
      throw new Error(`Unknown dependency ${dependency} in ${item.name}`)
    }
  }
  const payload = { $schema: "https://ui.shadcn.com/schema/registry-item.json", ...item }
  if (item.files) {
    payload.files = []
    for (const file of item.files) {
      if (!file.path.startsWith("ui/") || file.path.split("/").some((part) => !part || part === "." || part === "..")) {
        throw new Error(`Invalid source path in ${item.name}: ${file.path}`)
      }
      if (file.target !== "@" + file.path || targets.has(file.target)) {
        throw new Error(`Invalid or duplicate install target in ${item.name}: ${file.target}`)
      }
      targets.add(file.target)
      payload.files.push({ ...file, content: await readFile(join(source, file.path), "utf8") })
    }
  }
  payloads.set(item.name + ".json", payload)
}
payloads.set("registry.json", manifest)

// Only prune files listed by a previous Vega build in this directory.
let previousItems = []
try {
  const previous = JSON.parse(await readFile(join(output, "registry.json"), "utf8"))
  if (previous.name === manifest.name) previousItems = previous.items ?? []
} catch (error) {
  if (error.code !== "ENOENT") throw error
}

await mkdir(output, { recursive: true })
for (const [filename, payload] of payloads) {
  const path = join(output, filename)
  const temporary = path + "." + randomUUID() + ".tmp"
  try {
    await writeFile(temporary, JSON.stringify(payload, null, 2) + "\n")
    await rename(temporary, path)
  } finally {
    await rm(temporary, { force: true })
  }
}

for (const { name } of previousItems) {
  if (/^[a-z0-9-]+$/.test(name) && name !== "registry" && !names.has(name)) {
    await rm(join(output, name + ".json"), { force: true })
  }
}
console.log(`Built ${names.size} Vega items with ${targets.size} source files in ${output}`)
