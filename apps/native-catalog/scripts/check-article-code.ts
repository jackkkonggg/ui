import assert from "node:assert/strict"

import {
  componentArticle,
  exampleFiles,
  foundationCode,
  installation,
} from "../src/article-source"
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

function check(snippet: HighlightedCode, name: string) {
  const spans = [...codeSpans(snippet)]
  assert.equal(spans.map((s) => s.text).join(""), snippet.code, name)
  const visible = spans.filter((s) => s.text.trim())
  if (snippet.code.startsWith("import ")) {
    const keyword = visible[0]
    const moduleName = visible.find(
      (span) => span.text.includes('"') || span.text.includes("'")
    )
    assert(keyword.text.trim() === "import", name + " has an unstyled import")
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
console.log(
  pages.length +
    " highlighted Usage snippets and " +
    checked +
    " source file references checked in both themes"
)
