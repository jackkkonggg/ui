import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { expect, it } from "vitest"

it("keeps bullet and middle dot separators out of Vega UI and examples", () => {
  const root = resolve(import.meta.dirname, "../../..")
  const files = [
    "apps/v4/app",
    "apps/v4/components",
    "apps/v4/examples",
    "apps/v4/registry/bases/ui-sdk",
    "apps/v4/public/r/vega",
    "apps/v4/content/docs/components/ui-sdk",
    "packages/vega-controls/src",
    "packages/vega-web/src",
    "packages/vega-native/src",
    "packages/vega-ui/src",
  ].flatMap((directory) =>
    readdirSync(resolve(root, directory), {
      recursive: true,
      withFileTypes: true,
    })
      .filter(
        (file) =>
          file.isFile() &&
          (directory === "apps/v4/public/r/vega"
            ? file.name.endsWith(".json")
            : /\.(tsx?|css|swift|mdx)$/.test(file.name))
      )
      .map((file) => resolve(file.parentPath, file.name))
  )
  const separator =
    /[ \t\u00a0](?:[•·]|\\u(?:2022|00b7)|&(?:bull|bullet|middot|#8226|#183|#x2022|#xb7);)[ \t\u00a0]/i
  expect(
    files.filter((path) => separator.test(readFileSync(path, "utf8")))
  ).toEqual([])
})
