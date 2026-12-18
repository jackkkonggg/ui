import assert from "node:assert/strict"

import {
  articleMarkdown,
  componentArticle,
  exampleFiles,
  foundationCode,
  installation,
} from "../src/article-source"
import {
  articleSections,
  library,
  referenceLink,
  searchRows,
} from "../src/catalog-model"
import {
  codeSpans,
  previewLines,
  type HighlightedCode,
  type SourceFile,
} from "../src/code-runs"
import pages from "../src/component-pages.json"
import examples from "../src/demos/example-sections.json"
import { tabId, examples as tabs } from "../src/demos/tab-source"
import documents from "../src/foundation-docs.json"
import { gallerySources } from "../src/galleries/registry.generated"
import { manualSetup } from "../src/manual-install"
import { installFor, referenceRows } from "../src/reference-model"
import { registryItem } from "../src/registry-source"

function check(snippet: HighlightedCode, name: string) {
  const spans = [...codeSpans(snippet)]
  assert.equal(spans.map((s) => s.text).join(""), snippet.code, name)
  const visible = spans.filter((s) => s.text.trim())
  if (snippet.code.startsWith("import ")) {
    const keyword = visible[0]
    const moduleName = visible.find(
      (span) => span.text.includes('"') || span.text.includes("'")
    )
    assert.match(
      keyword.text.trim(),
      /^import(?: type)?$/,
      name + " has an unstyled import"
    )
    assert(moduleName, name + " has no module string")
    for (const theme of [0, 1])
      assert.notEqual(keyword.colors?.[theme], moduleName.colors?.[theme], name)
  }
  for (const theme of [0, 1]) {
    const colors = new Set(visible.map((span) => span.colors?.[theme]))
    for (const color of colors)
      assert.match(color ?? "", /^#[0-9a-f]{6}$/i, name)
    assert(colors.size >= 2, name + " is monochrome")
  }
}

for (const page of [...library.Components, ...library.Foundations]) {
  const ids = articleSections(page).map((row) => row.id)
  assert.equal(
    new Set(ids).size,
    ids.length,
    page.title + " has duplicate section anchors"
  )
}
for (const page of library.Components) {
  const top = searchRows(page.title)[0]
  assert.equal(top.section, "Components", page.title)
  assert.equal(top.slug, page.slug, page.title)
}
assert.equal(searchRows("Forms")[0].slug, "forms")
assert.equal(searchRows("Form")[0].slug, "form")
assert.equal(
  searchRows("How validation works")[0].anchor,
  "How validation works"
)
assert.equal(searchRows("Date Picker")[0].installable, false)
assert.match(articleMarkdown("button"), /## Size\n/)
assert.match(articleMarkdown("tabs"), /## Vertical\n/)

assert.equal(installFor("button", "npm"), "npx shadcn@latest add @vega/button")
assert.equal(
  installFor("date-picker", "pnpm"),
  "pnpm dlx shadcn@latest add @vega/button @vega/popover @vega/calendar"
)
assert.equal(installFor("typography", "bun"), undefined)
assert.match(
  articleMarkdown("button", "yarn"),
  /yarn dlx shadcn@latest add @vega\/button/
)
assert.match(articleMarkdown("button", "pnpm"), /## API Reference/)
const result = searchRows("ButtonGroupText")[0]
assert.equal(result.slug, "button-group")
const headings = articleSections(result)
assert.equal(
  headings.find((row) => row.id === result.anchor)?.title,
  "ButtonGroupText"
)
for (const page of library.Components) {
  const links = articleSections(page).map((row) => row.id)
  for (const { id, blocks } of referenceRows(page.slug)) {
    assert(links.includes(id), page.slug + " missing " + id)
    for (const block of blocks)
      if (block.startsWith("```") && !block.startsWith("```text")) {
        const code = foundationCode(block)
        assert.equal(
          [...codeSpans(code)].map((span) => span.text).join(""),
          code.code
        )
      }
  }
}
const buttonSetup = manualSetup("button", "npm")
assert.match(buttonSetup.dependencies, /class-variance-authority@/)
assert.match(buttonSetup.dependencies, /cn@/)
assert.equal(buttonSetup.dependencies.match(/@ui-sdk\/react/g)?.length, 1)
assert.match(
  manualSetup("button-group", "pnpm").prerequisites,
  /@vega\/separator/
)
assert.equal(
  headings.find(
    (row) => row.id === referenceLink("#nested", "button-group")?.anchor
  )?.title,
  "Nested"
)
assert.equal(referenceLink("/docs/components/button")?.slug, "button")
assert.equal(referenceLink("#missing", "button-group"), undefined)
let checked = 0
function checkFile(file: SourceFile) {
  checked++
  check(file, file.path)
  const preview = previewLines(file).map((line) =>
    [...codeSpans(line)].map((s) => s.text).join("")
  )
  assert.deepEqual(preview, file.code.split("\n").slice(0, 3), file.path)
}

check(installation, "Install command")
for (const { slug } of pages) {
  const { usage, files } = componentArticle(slug)
  check(usage, slug + " usage")
  files.forEach(checkFile)
}
for (const { blocks } of Object.values(documents))
  for (const block of blocks)
    if (block.startsWith("```")) check(foundationCode(block), "Foundation code")
for (const { name } of Object.values(examples).flat())
  exampleFiles(name).forEach(checkFile)
for (const tab of tabs) exampleFiles(tabId(tab)).forEach(checkFile)
for (const slug of Object.keys(gallerySources))
  registryItem(slug).files.forEach(checkFile)
console.log(
  pages.length +
    " highlighted Usage snippets and " +
    checked +
    " source file references checked in both themes"
)
