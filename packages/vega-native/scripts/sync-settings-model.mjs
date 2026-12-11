import { readFile, writeFile } from "node:fs/promises"

// The web registry ships this standalone model as source in settings-01.
const source = new URL(
  "../../../apps/v4/registry/bases/ui-sdk/blocks/settings-01/provider-settings.ts",
  import.meta.url
)
const target = new URL("../src/provider-settings-model.ts", import.meta.url)
const expected =
  "// Generated from the settings-01 registry block. Run pnpm generate:model.\n" +
  (await readFile(source, "utf8"))

if (process.argv.includes("--check")) {
  if ((await readFile(target, "utf8")) !== expected) {
    throw new Error(
      "Run pnpm --filter @jackkkonggg/vega-native generate:model after changing the web settings model."
    )
  }
} else {
  await writeFile(target, expected)
}
