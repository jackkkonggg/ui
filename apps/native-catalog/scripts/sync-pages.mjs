import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"

import { syncJson } from "./catalog-artifact.mjs"
import { foundationDocuments } from "./foundation-docs.mjs"

const web = new URL("../../v4/", import.meta.url)
const read = (path) => readFileSync(new URL(path, web), "utf8")
const componentRoot = "content/docs/components/ui-sdk/"
const exampleRoot = "app/(app)/examples/"
const editorial = exampleRoot + "editorial/"
const playground = exampleRoot + "playground/"
const typography = "app/(app)/typography/typography-workbench.tsx"
const componentPages = JSON.parse(read(componentRoot + "meta.json")).pages.map(
  (slug) => {
    const mdx = read(componentRoot + slug + ".mdx")
    const metadata = mdx.split("---")[1]
    const title = metadata.match(/^title: (.+)$/m)?.[1]
    const description = metadata.match(/^description: (.+)$/m)?.[1]
    assert.ok(title && description, "Missing component metadata for " + slug)
    const tag = mdx.match(/<ComponentPreview\b([\s\S]*?)\/>/)?.[1] ?? ""
    const classes = tag.match(/previewClassName="([^"]*)"/)?.[1] ?? ""
    const container = tag.match(/(?:^|\s)className="([^"]*)"/)?.[1] ?? ""
    const overrides = [...container.matchAll(/\[&_\.preview\]:([^\s!]+)/g)].map(
      (match) => match[1]
    )
    return {
      slug,
      title,
      description,
      previewClasses: [classes, ...overrides].filter(Boolean).join(" "),
      align: tag.match(/\balign="(start|center|end)"/)?.[1] ?? "center",
      hideCode: /\bhideCode\b/.test(tag),
    }
  }
)

function literal(node) {
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node))
    return literal(node.expression)
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.map((property) => {
        assert.ok(
          ts.isPropertyAssignment(property),
          "Expected a static property in a shared fixture"
        )
        return [property.name.text, literal(property.initializer)]
      })
    )
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  throw Error("Expected a static web fixture, received " + node.getText())
}

function fixture(path, name) {
  const source = ts.createSourceFile(
    path,
    read(path),
    ts.ScriptTarget.Latest,
    true
  )
  const declaration = source.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .find((item) => item.name.getText() === name)
  assert.ok(declaration?.initializer, name + " missing from " + path)
  return literal(declaration.initializer)
}

const audience = editorial + "audience-analytics/components/"
const workspace = editorial + "edit-article/components/editor-workspace.tsx"
const design = JSON.parse(read("lib/vega-typography.json"))
const examples = {
  articles: fixture(
    editorial + "article-directory/components/article-directory.tsx",
    "ARTICLE_ROWS"
  ),
  assets: fixture(editorial + "media-library/data.ts", "ASSETS"),
  metrics: fixture(audience + "metrics-grid.tsx", "METRIC_CARDS"),
  traffic: fixture(audience + "traffic-overview.tsx", "TRAFFIC_OVERVIEW_DATA"),
  demographics: fixture(audience + "demographics.tsx", "DEMOGRAPHIC_DATA"),
  topEditorials: fixture(
    editorial + "audience-analytics/editorials.ts",
    "editorials"
  ),
  milestones: fixture(workspace, "MILESTONES"),
  issues: fixture(workspace, "ISSUES"),
  presets: fixture(playground + "data/presets.ts", "presets"),
  models: fixture(playground + "data/models.ts", "models").map(
    ({ id, name, type }) => ({ id, name, type })
  ),
}
const typeFeatures = "lib/vega-type-features.ts"
const picker = "app/(app)/typography/opentype-feature-picker.tsx"
const foundations = {
  textFeatures: fixture(typeFeatures, "textFeatures"),
  shapingFeatures: fixture(typeFeatures, "shapingFeatures"),
  letterExamples: fixture(picker, "letterExamples"),
  samples: fixture(typography, "samples"),
  roleNames: Object.fromEntries(
    design.roles.map(({ name, webName }) => [name, webName])
  ),
  brand: Object.fromEntries(
    ["mark", "icon", "icon-light", "wordmark"].map((name) => [
      name,
      read("public/brand/vega-" + name + ".svg").trim(),
    ])
  ),
}
const targets = {
  "component-pages": componentPages,
  "block-navigation": {
    featured: fixture("app/(app)/blocks/page.tsx", "FEATURED_BLOCKS"),
    categories: fixture("lib/categories.ts", "registryCategories")
      .filter((category) => !category.hidden)
      .map((category) => category.name),
  },
  "chart-order": fixture("app/(app)/charts/charts.tsx", "charts"),
  tasks: JSON.parse(read(exampleRoot + "tasks/data/tasks.json")),
  "example-fixtures": examples,
  "foundation-fixtures": foundations,
  "foundation-docs": foundationDocuments(read),
}
for (const [name, document] of Object.entries(targets)) {
  const target = new URL("../src/" + name + ".json", import.meta.url)
  syncJson(target, document)
}
