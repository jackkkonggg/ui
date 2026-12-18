import assert from "node:assert/strict"
import ts from "typescript"

import { syncJson } from "./catalog-artifact.mjs"
import { foundationDocuments } from "./foundation-docs.mjs"
import {
  article,
  componentDocs,
  literal,
  readWeb as read,
  webSource,
} from "./web-catalog.mjs"
import { webReference } from "./web-reference.mjs"

const exampleRoot = "app/(app)/examples/"
const editorial = exampleRoot + "editorial/"
const playground = exampleRoot + "playground/"
const typography = "app/(app)/typography/typography-workbench.tsx"
const installable = new Set(fixture("lib/components.ts", "UI_COMPONENTS"))
const recent = new Set(
  fixture("lib/docs.ts", "PAGES_NEW").map((url) => url.split("/").pop())
)
const componentPages = JSON.parse(
  read(new URL("meta.json", componentDocs))
).pages.map((slug) => {
  const {
    mdx,
    previews: [preview],
  } = article(slug)
  const metadata = mdx.split("---")[1]
  const title = metadata.match(/^title: (.+)$/m)?.[1]
  const description = metadata.match(/^description: (.+)$/m)?.[1]
  assert.ok(title && description, "Missing component metadata for " + slug)
  return {
    slug,
    ...(installable.has(slug) ? {} : { installable: false }),
    ...(recent.has(slug) ? { isNew: true } : {}),
    title,
    description,
    previewClasses: preview?.previewClasses ?? "",
    align: preview?.align ?? "center",
    hideCode: preview?.hideCode ?? false,
  }
})

function fixture(path, name) {
  const source = webSource(path)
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
}
const targets = {
  "component-pages": componentPages,
  "web-reference": Object.fromEntries(
    componentPages.map(({ slug }) => [slug, webReference(article(slug).mdx)])
  ),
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
