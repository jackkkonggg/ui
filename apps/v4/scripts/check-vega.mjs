import assert from "node:assert/strict"
import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"

const app = new URL("../", import.meta.url)
const registry = new URL("public/r/vega/", app)
const items = new Map()
for (const name of await readdir(registry)) {
  if (!name.endsWith(".json")) continue
  const item = JSON.parse(await readFile(new URL(name, registry), "utf8"))
  if (typeof item.name === "string" && item.type) items.set(item.name, item)
}

function requireItem(name) {
  assert.ok(items.has(name), `Missing registry item: ${name}`)
  return items.get(name)
}

const upstreamCounts = {
  area: 10,
  bar: 10,
  line: 10,
  pie: 11,
  radar: 14,
  radial: 6,
  tooltip: 9,
}
const gallery = await readFile(
  new URL("app/(app)/charts/charts.tsx", app),
  "utf8"
)
for (const [family, count] of Object.entries(upstreamCounts)) {
  const charts = [...items.values()].filter(
    (item) =>
      item.name.startsWith(`chart-${family}-`) &&
      item.files?.some((file) => file.path.startsWith("charts/"))
  )
  assert.equal(charts.length, count, `Unexpected ${family} chart count`)
  for (const { name } of charts) {
    assert.ok(gallery.includes(`"${name}"`), `Missing gallery chart: ${name}`)
  }
}

for (const [prefix, count] of [
  ["sidebar", 16],
  ["login", 5],
  ["signup", 5],
  ["dashboard", 1],
]) {
  for (let n = 1; n <= count; n++) {
    const name = `${prefix}-${String(n).padStart(2, "0")}`
    const item = requireItem(name)
    assert.ok(
      item.files?.some((file) => file.type === "registry:page" && file.target),
      `${name} lacks an installable page`
    )
  }
}

const nativeSelect =
  /<select(?=[\s/>])|\bcreateElement\(\s*["']select["']|\bNativeSelect\b|["'][^"']*\/native-select["']/
const alternateIcon =
  /(?:lucide-react|@tabler\/icons-react|@hugeicons\/|@remixicon\/react|@radix-ui\/react-icons)/
for (const item of items.values()) {
  assert.doesNotMatch(item.name, /^native-select(?:-|$)/)
  assert.doesNotMatch(
    (item.dependencies ?? []).join(" "),
    alternateIcon,
    item.name
  )
  for (const dep of item.registryDependencies ?? []) {
    if (dep.startsWith("@vega/")) requireItem(dep.slice(6))
  }
  for (const file of item.files ?? []) {
    if (!file.content) continue
    assert.doesNotMatch(file.content, nativeSelect, file.path)
    if (file.type === "registry:ui") {
      assert.doesNotMatch(
        file.content.replace("duration-1000 vega-otp-caret", "vega-otp-caret"),
        /\b(?:animate-pulse|animate-in|animate-out|shimmer|transition-all|duration-\d+)\b(?!-)/,
        file.path
      )
    }
    assert.doesNotMatch(
      file.content,
      /from ["'](?:lucide-react|@tabler\/icons-react|@hugeicons\/|@remixicon\/react|@radix-ui\/react-icons)/,
      `${item.name}: ${file.path}`
    )
  }
}

for (const folder of [
  "app",
  "components",
  "content",
  "examples/ui-sdk",
  "hooks",
  "lib",
  "public/roadmap",
  "registry/bases/ui-sdk",
]) {
  const directory = new URL(folder + "/", app)
  for (const entry of await readdir(directory, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile() || !/\.(?:[jt]sx?|mdx?|html)$/.test(entry.name))
      continue
    const path = join(entry.parentPath, entry.name)
    assert.doesNotMatch(await readFile(path, "utf8"), nativeSelect, path)
  }
}

const comboboxDemo = requireItem("combobox-demo")
assert.ok(comboboxDemo.registryDependencies.includes("@vega/combobox"))
assert.ok(!comboboxDemo.registryDependencies.includes("@vega/command"))

for (const name of ["calendar", "carousel", "combobox"]) {
  assert.ok(
    requireItem(name).files.some((file) =>
      file.content?.includes(`from "@ui-sdk/react/${name}"`)
    ),
    `${name} must ship the ui-sdk component`
  )
}
for (const item of items.values()) {
  const dependencies = [
    ...(item.dependencies ?? []),
    ...(item.registryDependencies ?? []),
  ]
  for (const dependency of dependencies) {
    assert.doesNotMatch(
      dependency,
      /embla-carousel|@vega\/carousel-embla/,
      item.name
    )
    if (item.name !== "calendar-hijri") {
      assert.doesNotMatch(
        dependency,
        /react-day-picker|@vega\/calendar-day-picker/,
        item.name
      )
    }
  }
}

assert.ok(
  requireItem("vega-base").registryDependencies.includes("@vega/button"),
  "Registry initialization must install the Vega button and its dependencies"
)
const button = requireItem("button")
assert.ok(
  button.files.some((file) => file.content?.includes("@ui-sdk/react/button")),
  "Button must retain the upstream ui-sdk implementation"
)
const demos = (await readdir(new URL("examples/ui-sdk/", app))).filter((name) =>
  name.endsWith(".tsx")
)
assert.ok(demos.length >= 599, "Incomplete upstream documentation demos")
console.log(
  `Verified ${items.size} registry items and ${demos.length} documentation demos.`
)

// Check the registry before publication as well as the rendered consumer tests.
const { controlHeights, controlPadding, spacing } =
  await import("../../../packages/vega-tokens/index.js")
const recipes = await readFile(
  new URL("registry/styles/vega-overrides.css", app),
  "utf8"
)
for (const [size, height] of Object.entries(controlHeights)) {
  for (const kind of ["button", "icon", "toggle"]) {
    if (kind === "toggle" && size === "xs") continue
    const icon = kind === "icon"
    const selector = icon
      ? ".cn-button-size-icon" + (size === "default" ? "" : "-" + size)
      : ".cn-" + kind + "-size-" + size
    const rule = recipes
      .split(selector + " {")[1]
      ?.split("}")[0]
      ?.trim()
      .split(/[;\s]+/)
    assert.ok(
      rule?.includes((icon ? "size-" : "h-") + height / 4),
      selector + " height does not match the shared scale"
    )
    if (!icon)
      assert.ok(
        rule.includes("px-" + controlPadding[size] / 4),
        selector + " padding does not match the shared scale"
      )
  }
}
for (const value of [
  ...Object.values(spacing),
  ...Object.values(controlHeights),
  ...Object.values(controlPadding),
]) {
  assert.equal(
    value % (value > 16 ? 8 : 2),
    0,
    `Off-grid geometry token ${value}`
  )
}

const nativeControls = new URL("../../packages/vega-native/src/", app)
for (const file of await readdir(nativeControls)) {
  if (!file.endsWith(".tsx")) continue
  const source = await readFile(new URL(file, nativeControls), "utf8")
  // Only direct layout literals. Derived offsets, hairlines, glyphs and data graphics have their own geometry.
  for (const [, property, raw] of source.matchAll(
    /\b(gap|rowGap|columnGap|padding\w*|margin\w*|minHeight|minWidth): (\d+)(?=[, }\n])/g
  )) {
    const value = Number(raw)
    if (value > 1)
      assert.equal(
        value % 2,
        0,
        `${file} ${property}=${raw} needs an even spacing step or a derived offset`
      )
  }
}
