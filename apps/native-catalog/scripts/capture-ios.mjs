import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

import source from "../src/native-source.json" with { type: "json" }
import { buildCatalog, iPhone } from "./apple-environment.mjs"

const [directory, ...requested] = process.argv.slice(2)
if (!directory)
  throw new Error("Usage: node scripts/capture-ios.mjs <output> [slug...]")
const root = resolve(import.meta.dirname, "..")
const pages = JSON.parse(
  readFileSync(resolve(root, "src/component-pages.json"), "utf8")
)
const slugs = requested.length ? requested : pages.map(({ slug }) => slug)
for (const slug of slugs) {
  if (!pages.some((page) => page.slug === slug))
    throw new Error(`Unknown component: ${slug}`)
}
const phone = iPhone()
if (phone.state !== "Booted")
  throw new Error("Boot an iPhone simulator before capturing")
const output = resolve(directory)
const derivedData = resolve(root, "out/ios")
const request = resolve(derivedData, "preview-request.json")
mkdirSync(output, { recursive: true })
mkdirSync(derivedData, { recursive: true })
writeFileSync(
  request,
  JSON.stringify({
    output: pathToFileURL(output),
    slugs,
    usage: Object.fromEntries(
      slugs.map((slug) => [slug, source.components[slug].usage.code])
    ),
  }),
  { flag: "wx" }
)
let started
try {
  started = statSync(request).mtimeMs
  buildCatalog({
    phone,
    action: "test",
    jobs: 3,
    onlyTesting: "CatalogUITests/CatalogUITests/testCaptureComponentPreviews",
  })
} finally {
  unlinkSync(request)
}
const missing = slugs.filter((slug) => {
  const path = resolve(output, slug + ".png")
  return !existsSync(path) || statSync(path).mtimeMs < started
})
if (missing.length)
  throw new Error(`Missing or clipped previews: ${missing.join(", ")}`)
