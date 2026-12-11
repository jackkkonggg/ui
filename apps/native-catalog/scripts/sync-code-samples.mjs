import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
import ts from "typescript"

import { syncJson } from "./catalog-artifact.mjs"

const web = new URL("../../v4/", import.meta.url)
const requireWeb = createRequire(new URL("package.json", web))
const { createHighlighter } = await import(
  pathToFileURL(requireWeb.resolve("shiki"))
)
const highlighter = await createHighlighter({
  themes: ["github-light", "github-dark"],
  langs: ["typescript", "tsx", "css", "python", "json", "shellscript"],
})
const file = new URL("content/docs/components/ui-sdk/code-block.mdx", web)
const ids = [
  ...readFileSync(file, "utf8").matchAll(
    /<ComponentPreview\b[\s\S]*?name="code-block-([^"]+)"[\s\S]*?\/>/g
  ),
]
  .map((match) => match[1])
  .slice(1)
function literal(node, values) {
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isArrayLiteralExpression(node))
    return node.elements.map((child) => literal(child, values))
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.map((prop) => [
        prop.name.text,
        literal(prop.initializer, values),
      ])
    )
  if (ts.isIdentifier(node) && Object.hasOwn(values, node.text))
    return values[node.text]
  if (ts.isTemplateExpression(node))
    return (
      node.head.text +
      node.templateSpans
        .map((span) => literal(span.expression, values) + span.literal.text)
        .join("")
    )
  throw new Error(
    "Unexpected fixture expression: " + node.getText().slice(0, 70)
  )
}
function tokens(input, language) {
  return highlighter
    .codeToTokens(input, {
      lang: language,
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    })
    .tokens.map((line) =>
      line.map((token) => [
        token.content,
        token.htmlStyle?.["--shiki-light"],
        token.htmlStyle?.["--shiki-dark"],
      ])
    )
}
const samples = {}
for (const id of ids) {
  const raw = readFileSync(
    new URL("examples/ui-sdk/code-block-" + id + ".tsx", web),
    "utf8"
  )
  const ast = ts.createSourceFile(
    id,
    raw,
    ts.ScriptTarget.ESNext,
    true,
    ts.ScriptKind.TSX
  )
  const values = {}
  for (const statement of ast.statements.filter(ts.isVariableStatement))
    for (const declaration of statement.declarationList.declarations)
      if (
        [
          "code",
          "output",
          "patch",
          "error",
          "command",
          "samples",
          "files",
          "blocks",
          "highlighted",
          "response",
        ].includes(declaration.name.text)
      )
        values[declaration.name.text] = literal(declaration.initializer, values)
  const lang = raw.match(/useHighlightedCode\(\w+, "(\w+)"\)/)?.[1]
  const title = raw
    .match(/<CodeBlockTitle>([\s\S]*?)<\/CodeBlockTitle>/)?.[1]
    ?.replace(/<[^>]+>/g, "")
    .trim()
  const source = values.code ?? values.output ?? values.patch ?? values.error
  const base = {
    code: source,
    title,
    language: lang,
    lineNumbers: /<CodeBlockContent\s[^>]*lineNumbers/.test(raw),
    copy: /<CodeBlockCopyButton/.test(raw),
    highlights: values.highlighted,
    wrap: /<CodeBlockContent wrap/.test(raw),
  }
  let list = [base]
  if (id === "height")
    base.code = Array.from(
      { length: 40 },
      (_, i) =>
        "[" +
        String(i + 1).padStart(2, "0") +
        "] GET /api/chat 200 in " +
        (12 + ((i * 7) % 40)) +
        "ms"
    ).join("\n")
  if (id === "header") base.copyText = values.command
  if (id === "trace")
    list = [
      {
        code: values.output,
        title: "Ran node --version",
        wrap: true,
        small: true,
      },
      {
        code: values.error,
        title: "Failed to run pnpm dev",
        wrap: true,
        small: true,
        destructive: true,
      },
    ]
  if (id === "size" || id === "wrap")
    list = [
      { ...base, wrap: id === "size" },
      { ...base, wrap: true, small: id === "size" },
    ]
  if (id === "languages" || id === "tabs" || id === "streaming")
    list = (values.samples ?? values.files ?? values.blocks).map((item) => ({
      ...item,
      copy: id !== "languages" && Boolean(item.title),
      lineNumbers: id === "tabs" || item.lineNumbers,
      highlights: item.highlight,
    }))
  if (id === "markdown") {
    const [intro, , code, after] = values.response
      .split(/`{3}([^\n]*)\n?/)
      .filter((_, i) => i !== 3)
    list = [
      {
        code: code.trimEnd(),
        language: "tsx",
        title: "tsx",
        before: intro.trim(),
        after: after.trim(),
        copy: true,
      },
    ]
  }
  if (id === "start-line")
    base.startLine = Number(raw.match(/startLine=\{(\d+)\}/)[1])
  for (const sample of list) {
    assert.equal(typeof sample.code, "string", id)
    if (sample.language && sample.language !== "text") {
      const input = sample.diff
        ? sample.code
            .split("\n")
            .map((line) => line.slice(1))
            .join("\n")
        : sample.code
      sample.tokens = tokens(input, sample.language)
    }
  }
  samples[id] = list
}
const gallery = ts.createSourceFile(
  "gallery-data-examples.tsx",
  readFileSync(
    new URL("../src/demos/gallery-data-examples.tsx", import.meta.url),
    "utf8"
  ),
  ts.ScriptTarget.ESNext,
  true,
  ts.ScriptKind.TSX
)
function declaration(name) {
  const statement = gallery.statements.find(
    (s) =>
      ts.isVariableStatement(s) &&
      s.declarationList.declarations.some(
        (d) => d.name.getText(gallery) === name
      )
  )
  assert(statement, "Chart tutorial is missing " + name)
  return statement.getText(gallery)
}
function chartSample(code, options = {}) {
  return { code, tokens: tokens(code, "tsx"), copy: true, ...options }
}
const named = { title: "example-chart.tsx", lineNumbers: true }
const tutorial = {
  data: chartSample(declaration("monthly"), named),
  series: chartSample(declaration("series"), named),
  import: chartSample('import { Chart } from "@jackkkonggg/vega-native"'),
}
const options = ["showGrid", "showXAxis", "showTooltip", "legend"]
for (const [stage, option] of options.entries()) {
  const lines = [
    "<Chart",
    '  kind="bar"',
    '  variant="grouped"',
    '  label="Desktop and mobile visitors, January through June"',
    "  data={monthly}",
    "  series={series}",
    "  valueMax={320}",
    "  barRadius={4}",
    ...options.flatMap((key, i) =>
      i <= stage
        ? ["  " + key]
        : key !== "legend"
          ? ["  " + key + "={false}"]
          : []
    ),
    "/>",
  ]
  tutorial[option] = chartSample(lines.join("\n"), {
    lineNumbers: true,
    highlights: [lines.indexOf("  " + option)],
  })
}
highlighter.dispose()
for (const [filename, content] of [
  ["code-fixtures.json", samples],
  ["chart-tutorial-snippets.json", tutorial],
]) {
  syncJson(new URL("../src/demos/" + filename, import.meta.url), content, 0)
}
console.log(
  ids.length + " code samples and seven chart tutorial snippets synchronized"
)
