import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import ts from "typescript"

import { syncArtifact, syncJson } from "../../scripts/catalog-artifact.mjs"
import {
  highlight,
  highlighter,
  palette,
} from "../../scripts/code-highlighter.mjs"

const registry = new URL("../../../v4/registry/bases/ui-sdk/", import.meta.url)
const read = (path) => readFileSync(new URL(path, registry), "utf8")
const files = (path) => readdirSync(new URL(path, registry))

function literal(node) {
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node))
    return literal(node.expression)
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.flatMap((prop) =>
        ts.isPropertyAssignment(prop)
          ? [
              [
                prop.name.getText().replace(/^"|"$/g, ""),
                literal(prop.initializer),
              ],
            ]
          : []
      )
    )
  if (
    ts.isPrefixUnaryExpression(node) &&
    node.operator === ts.SyntaxKind.MinusToken
  )
    return -literal(node.operand)
  if (ts.isJsxSelfClosingElement(node))
    return node.tagName.getText().replace(/Icon$/, "")
  if (ts.isIdentifier(node) && /Icon$/.test(node.text))
    return node.text.replace(/Icon$/, "")
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  return undefined
}

function declarations(code) {
  const ast = ts.createSourceFile(
    "source.tsx",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  return Object.fromEntries(
    ast.statements
      .filter(ts.isVariableStatement)
      .flatMap((item) =>
        item.declarationList.declarations
          .filter((d) => d.initializer)
          .map((d) => [d.name.getText(), literal(d.initializer)])
      )
  )
}

function capture(code, regex) {
  const match = code.match(regex)
  return match?.[1]?.replace(/\s+/g, " ").trim()
}

const datasets = []
const charts = files("charts/")
  .filter((f) => f.endsWith(".tsx"))
  .sort()
  .map((file) => {
    const slug = file.slice(0, -4)
    const [, kind, ...variant] = slug.split("-")
    const source = read("charts/" + file)
    const vars = declarations(source)
    const rows = vars.chartData ?? vars.desktopData
    assert.ok(
      rows?.length &&
        rows.every((row) => Object.values(row).every((v) => v !== undefined)),
      slug
    )
    const data = rows.map((row, i) => {
      const combined = { ...row, ...vars.mobileData?.[i] }
      const label = combined.month ?? combined.date ?? combined.browser
      assert.equal(typeof label, "string", slug)
      return {
        label,
        values: Object.fromEntries(
          Object.entries(combined).filter(
            ([, value]) => typeof value === "number"
          )
        ),
      }
    })
    let dataIndex = datasets.findIndex(
      (existing) => JSON.stringify(existing) === JSON.stringify(data)
    )
    if (dataIndex < 0) {
      dataIndex = datasets.length
      datasets.push(data)
    }
    const keys = [
      ...new Set(
        [
          ...source.matchAll(
            /<(?:Bar|Area|Line|Radar|RadialBar|Pie)\s+[^>]*?dataKey="([^"]+)"/gs
          ),
        ].map((m) => m[1])
      ),
    ]
    if (!keys.length) keys.push(...Object.keys(data[0].values))
    assert.ok(
      keys.every((key) =>
        data.every((row) => typeof row.values[key] === "number")
      ),
      slug
    )
    const title = capture(source, /<CardTitle[^>]*>([^<]+)</)
    const description =
      capture(source, /<CardDescription[^>]*>([^<]+)</) ?? vars.description
    const footer = capture(source, /<CardFooter[^>]*>([\s\S]*?)<\/CardFooter>/)
    const footerLines = footer
      ? [...footer.matchAll(/>([^<]+)</g)]
          .map((m) => m[1].trim())
          .filter(Boolean)
      : []
    const maxPlotWidth =
      Number(capture(source, /<ChartContainer[^>]*max-w-\[(\d+)px\]/)) || null
    const legend = /<ChartLegend[\s/>]/.test(source)
    return {
      slug,
      title,
      description,
      group: kind[0].toUpperCase() + kind.slice(1),
      kind,
      variant: variant.join("-"),
      dataIndex,
      keys,
      legend,
      footer: footerLines,
      maxPlotWidth,
      headerBottomPadding: /<CardHeader[^>]*\bpb-4/.test(source) ? 16 : 0,
      centeredFooter:
        !!footer && !/<CardFooter[^>]*items-start|<CardFooter>/.test(source),
      colorIndices: keys.map(
        (key) =>
          Number(
            vars.chartConfig?.[key]?.color?.match(/--chart-(\d+)/)?.[1] ?? 1
          ) - 1
      ),
    }
  })

const publicItem = (slug) =>
  JSON.parse(
    readFileSync(
      new URL("../../../v4/public/r/vega/" + slug + ".json", import.meta.url)
    )
  )

const blocks = files("blocks/")
  .filter((f) => /^(dashboard|login|signup|settings|sidebar)-\d+$/.test(f))
  .sort()
  .map((slug) => {
    const item = publicItem(slug)
    const family = slug.split("-")[0]
    return {
      slug,
      title: item.title,
      description: item.description,
      group: family[0].toUpperCase() + family.slice(1),
    }
  })

const registryNames = new Set(
  Object.values(
    JSON.parse(
      readFileSync(new URL("../web-reference.json", import.meta.url), "utf8")
    )
  ).flatMap(({ items }) => items ?? [])
)
const galleryItems = [
  ...charts,
  ...blocks,
  ...Array.from(registryNames, (slug) => ({ slug })),
]
const runs = {}
for (const { slug } of galleryItems) {
  const item = publicItem(slug)
  assert.equal(item.name, slug)
  assert(item.files.length, slug)
  runs[slug] = item.files.map(({ path, content }) => {
    assert(content, path)
    const language = path.endsWith(".json") ? "json" : "tsx"
    return highlight(content, language).runs
  })
}
highlighter.dispose()
syncJson(new URL("gallery-syntax.json", import.meta.url), { palette, runs })

const sidebarData = {}
for (const block of blocks.filter((b) => b.group === "Sidebar")) {
  const path = "blocks/" + block.slug + "/components/"
  const sources = files(path).filter((f) =>
    [
      "app-sidebar.tsx",
      "sidebar-left.tsx",
      "sidebar-right.tsx",
      "settings-dialog.tsx",
    ].includes(f)
  )
  const { user, ...data } = Object.assign(
    {},
    ...sources.map((f) => declarations(read(path + f)).data ?? {})
  )
  if (block.slug === "sidebar-10") {
    data.pageActions = declarations(read(path + "nav-actions.tsx")).data
    assert.ok(data.pageActions?.length, "Sidebar page actions are missing")
  }
  sidebarData[block.slug] = data
}

const iconNames = new Set([
  "Monitor",
  "DeviceTablet",
  "DeviceMobile",
  "Cursor",
  "Hexagon",
  "Broadcast",
  "ChartPie",
  "Terminal",
  "Star",
  "Globe",
  "CornersIn",
  "CornersOut",
  "Waveform",
  "SpeakerSlash",
  "Warning",
  "UserMinus",
  "ShareNetwork",
  "Trash",
  "ArrowSquareOut",
  "Bell",
  "Cloud",
  "Tray",
  "ShieldWarning",
  "ArrowCounterClockwise",
  "BookOpenText",
  "Clock",
  "Download",
  "FileCode",
  "FileMagnifyingGlass",
  "FileX",
  "GitBranch",
  "Table",
  "ThumbsDown",
  "ThumbsUp",
  "ChartLine",
  "ArrowsLeftRight",
  "Bank",
  "FileText",
  "Wallet",
  "ChartBar",
  "Target",
  "Question",
  "Chat",
  "Pulse",
  "User",
  "CreditCard",
  "Shield",
  "ArrowClockwise",
  "ChatCircleDots",
  "Plus",
  "ArrowUp",
  "WarningCircle",
  "DotsThreeOutline",
  "CaretUp",
  "Paperclip",
  "Image",
  "Binoculars",
  "MagnifyingGlass",
  "Check",
  "Rows",
  "Command",
  "Minus",
  "List",
  "House",
  "ListChecks",
  "UsersThree",
  "PlusCircle",
  "Database",
  "Robot",
  "ArrowDown",
  "SlidersHorizontal",
  "TextAlignLeft",
  "TextIndent",
  "PencilSimple",
  "DotsThreeCircle",
  "UploadSimple",
  "CircleHalf",
  "ArrowLeft",
  "ArrowRight",
  "Copy",
  "Code",
  "X",
  "Footprints",
  "Waves",
  "TrendDown",
  "TrendUp",
  "ArrowLineDown",
  "ArrowLineUp",
  "GitCommit",
  "AppleLogo",
  "GithubLogo",
  "GoogleLogo",
  "MetaLogo",
  "Folder",
  "File",
  "CaretRight",
  "CaretDown",
  "Sidebar",
  "DotsThree",
  "Notebook",
  "Envelope",
  "Gear",
  "Circle",
  "CircleDashed",
  "CheckCircle",
  "Prohibit",
  "Timer",
  "CaretLeft",
  "CaretDoubleLeft",
  "CaretDoubleRight",
])
function collectIcons(value) {
  if (Array.isArray(value)) value.forEach(collectIcons)
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "icon" && typeof child === "string") iconNames.add(child)
      else collectIcons(child)
    }
  }
}
collectIcons(sidebarData)
const glyphs = {}
for (const icon of iconNames) {
  const defs = new URL(
    "../../../v4/node_modules/@phosphor-icons/react/dist/defs/" +
      icon +
      ".es.js",
    import.meta.url
  )
  const source = readFileSync(defs, "utf8")
  const paths = source
    .split('"regular"')[1]
    .split("\n  ]")[0]
    .matchAll(/d: "([^"]+)"/g)
  glyphs[icon] = [...paths].map((m) => m[1])
  assert.ok(glyphs[icon].length, icon)
}

const result = {
  charts,
  datasets,
  blocks,
  sidebarData,
  glyphs,
  documents: JSON.parse(read("blocks/dashboard-01/data.json")),
}
const generated =
  "// Generated by sync-registry.mjs from the web registry.\n" +
  Object.entries(result)
    .map(
      ([key, value]) =>
        "export const " +
        key +
        " = " +
        (Array.isArray(value)
          ? "[\n" +
            value.map((v) => "  " + JSON.stringify(v)).join(",\n") +
            "\n]"
          : "{\n" +
            Object.entries(value)
              .map(
                ([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v)
              )
              .join(",\n") +
            "\n}") +
        " as const\n"
    )
    .join("\n")
const target = new URL("registry.generated.ts", import.meta.url)
const loaders = galleryItems.map(
  ({ slug }) =>
    `  "${slug}": () => require("../../../v4/public/r/vega/${slug}.json"),`
)
syncArtifact(
  target,
  generated +
    "\nexport const gallerySources = {\n" +
    loaders.join("\n") +
    "\n}\n"
)
console.log(
  charts.length +
    " charts, " +
    datasets.length +
    " shared datasets, " +
    blocks.length +
    " public blocks"
)
