import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

export const checkOnly = process.argv.includes("--check")

export function syncArtifact(target, contents) {
  if (!checkOnly) {
    writeFileSync(target, contents)
    return
  }
  if (readFileSync(target, "utf8") !== contents) {
    const path = target instanceof URL ? fileURLToPath(target) : target
    throw new Error(
      path + " is stale. Run pnpm --filter @vega/native-catalog sync:catalog"
    )
  }
}

export function syncJson(target, value, indent = 2) {
  syncArtifact(target, JSON.stringify(value, null, indent) + "\n")
}
