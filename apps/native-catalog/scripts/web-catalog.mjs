import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"

export const web = new URL("../../v4/", import.meta.url)
export const componentDocs = new URL("content/docs/components/ui-sdk/", web)

export function readWeb(path) {
  return readFileSync(new URL(path, web), "utf8")
}

export function article(slug) {
  const mdx = readWeb(new URL(slug + ".mdx", componentDocs))
  const previews = []
  for (const match of mdx.matchAll(/<ComponentPreview\b([\s\S]*?)\/>/g)) {
    const attrs = match[1]
    const name = attrs.match(/\bname="([^"]+)"/)?.[1]
    assert(name, `Missing preview name in ${slug}.mdx at ${match.index}`)
    const classes = attrs.match(/previewClassName="([^"]*)"/)?.[1] ?? ""
    const container = attrs.match(/(?:^|\s)className="([^"]*)"/)?.[1] ?? ""
    const overrides = [...container.matchAll(/\[&_\.preview\]:([^\s!]+)/g)].map(
      (override) => override[1]
    )
    previews.push({
      name,
      index: match.index,
      previewClasses: [classes, ...overrides].filter(Boolean).join(" "),
      align: attrs.match(/\balign="(start|center|end)"/)?.[1] ?? "center",
      hideCode: /\bhideCode\b/.test(attrs),
    })
  }
  return { mdx, previews, examples: previews.slice(1) }
}

export function exampleIds(slug) {
  const prefix = slug + "-"
  return article(slug).examples.map(({ name }) => {
    assert(name.startsWith(prefix), `Unexpected ${slug} example ${name}`)
    return name.slice(prefix.length)
  })
}

export function webSource(path) {
  return ts.createSourceFile(path, readWeb(path), ts.ScriptTarget.Latest, true)
}

export function exampleSource(name) {
  return webSource(`examples/ui-sdk/${name}.tsx`)
}

export function literal(node, values = {}) {
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node))
    return literal(node.expression, values)
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isArrayLiteralExpression(node))
    return node.elements.map((child) => literal(child, values))
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.map((property) => {
        assert(
          ts.isPropertyAssignment(property) && property.name.text !== undefined,
          `Expected a static property in ${node.getSourceFile().fileName}: ${property.getText()}`
        )
        return [property.name.text, literal(property.initializer, values)]
      })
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
    `Expected a static fixture in ${node.getSourceFile().fileName}: ${node.getText().slice(0, 100)}`
  )
}
