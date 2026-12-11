import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

for (const generator of [
  "./sync-pages.mjs",
  "./sync-overlay-fixtures.mjs",
  "../src/galleries/sync-registry.mjs",
  "./sync-native-source.mjs",
  "./sync-code-samples.mjs",
  "./sync-thread-fixtures.mjs",
  "./sync-message-fixtures.mjs",
  "./sync-examples.mjs",
]) {
  execFileSync(
    process.execPath,
    [
      fileURLToPath(new URL(generator, import.meta.url)),
      ...process.argv.slice(2),
    ],
    { stdio: "inherit" }
  )
}
