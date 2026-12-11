import { readFileSync } from "node:fs"
import { relative } from "node:path"

import { excerpt } from "./demo-source.mjs"

export function createSourceArchive(directory, formatJson) {
  const files = {}
  const cache = new Map()

  async function collect(requests, entry) {
    const ids = new Map()
    const pending = [...requests.keys()]
    while (pending.length) {
      const path = pending.shift()
      const names = [...requests.get(path)].sort()
      const file = relative(directory, path)
      const slug = entry?.path === path ? entry.slug : undefined
      const id = slug ?? file + "#" + names.join(",")
      let result = cache.get(id)
      if (!result) {
        result = path.endsWith(".json")
          ? { code: formatJson(readFileSync(path, "utf8")), dependencies: [] }
          : await excerpt(path, names, slug, Boolean(slug))
        cache.set(id, result)
        files[id] = { path: file, code: result.code }
      }
      ids.set(path, id)
      for (const [child, required] of result.dependencies) {
        const previous = requests.get(child)
        const merged = new Set([...(previous ?? []), ...required])
        if (previous?.size === merged.size) continue
        requests.set(child, merged)
        pending.push(child)
      }
    }
    return [...ids.values()]
  }

  return { collect, files }
}
