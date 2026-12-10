import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fontFamilies } from "@jackkkonggg/vega-tokens"
import postcss from "postcss"
import {
  registryItemSchema,
  type RegistryItem,
  type RegistryItemFile,
} from "shadcn/schema"
import {
  createStyleMap,
  transformDirection,
  transformStyle,
} from "shadcn/utils"
import ts from "typescript"

import { dependencies as appDependencies } from "../package.json"
import { pinPrimitiveVersion } from "../registry/bases"
import { registry } from "../registry/bases/ui-sdk/registry"
import { PRESETS, VEGA_BASE_ITEMS, VEGA_REGISTRIES } from "../registry/config"
import { readVegaRecipes } from "./vega/recipes"

const style = "ui-sdk-vega"
const sourceRoot = "registry/bases/ui-sdk"
const styleRoot = `styles/${style}`
const publicRoot = "public/r/vega"
const sourceAlias = `@/${sourceRoot}/`
const styledAlias = `@/${styleRoot}/`
const url = "https://github.com/jackkkonggg/ui"
const itemSchema = "https://ui.shadcn.com/schema/registry-item.json"
const registrySchema = "https://ui.shadcn.com/schema/registry.json"

async function write(file: string, contents: string) {
  await mkdir(path.dirname(file), { recursive: true })
  if ((await readFile(file, "utf8").catch(() => null)) !== contents) {
    await writeFile(file, contents)
  }
}

function json(value: unknown) {
  return JSON.stringify(value, null, 2) + "\n"
}

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((entry) => {
      const file = path.join(dir, entry.name)
      return entry.isDirectory() ? walk(file) : [file]
    })
  )
  return files.flat().sort()
}

function target(file: RegistryItemFile) {
  if (file.target) return file.target
  const [folder, ...segments] = file.path.split("/")
  const rest = segments.join("/")
  if (["ui", "hooks", "lib"].includes(folder)) return `@${folder}/${rest}`
  if (folder === "components") return `@components/${rest}`
  return `@components/${file.path}`
}

function installedImport(file: RegistryItemFile) {
  const name = target(file).replace(/\.(tsx?|jsx?)$/, "")
  return name
    .replace(/^@ui\//, "@/components/ui/")
    .replace(/^@(lib|hooks|components)\//, "@/$1/")
}

// Use the versions exercised by the catalog. Framework dependencies and published
// workspace packages resolve through the consumer’s package manager.
function installDependency(specifier: string) {
  if (specifier === "next") return specifier
  const versions: Record<string, string> = appDependencies
  const version = versions[specifier]
  return version && !version.startsWith("workspace:")
    ? `${specifier}@${version}`
    : specifier
}

const items = registry.items.map((item) => ({
  ...item,
  files: [...(item.files ?? [])],
}))
for (const item of items) {
  // Upstream's three panorama blocks declare just their entry module. Include
  // the cards they import when installing the panorama outside the docs app.
  if (/^preview(-0[23])?$/.test(item.name)) {
    const folder = `blocks/${item.name}`
    const included = new Set(item.files.map((file) => file.path))
    for (const absolute of await walk(`${sourceRoot}/${folder}`)) {
      const file = path.relative(sourceRoot, absolute)
      if (!included.has(file))
        item.files.push({ path: file, type: "registry:component" })
    }
  }
  if (item.name === "form-next-demo" || item.name === "form-next-complex") {
    for (const suffix of ["action", "schema"]) {
      item.files.push({
        path: `examples/${item.name}-${suffix}.ts`,
        type: "registry:component",
      })
    }
  }
}

const files = new Map<string, RegistryItemFile>()
const owners = new Map<string, string>()
for (const item of items) {
  for (const file of item.files) {
    files.set(file.path, file)
    owners.set(file.path, item.name)
  }
}

function resolveSource(specifier: string, from: string) {
  if (!specifier.startsWith(sourceAlias) && !specifier.startsWith(".")) return
  const id = specifier.startsWith(sourceAlias)
    ? specifier.slice(sourceAlias.length)
    : path.join(path.dirname(from), specifier)
  for (const candidate of [id, id + ".ts", id + ".tsx", id + "/index.tsx"]) {
    if (files.has(candidate)) return files.get(candidate)!
  }
  throw new Error(`Unregistered import ${specifier} in ${from}`)
}

const css = postcss.parse(
  await readFile("registry/styles/vega-theme.css", "utf8")
)
const cssVars: NonNullable<RegistryItem["cssVars"]> = {
  light: {},
  dark: {},
  theme: {},
}
css.walkRules((rule) => {
  const values =
    rule.selector === ":root"
      ? cssVars.light
      : rule.selector === ".dark"
        ? cssVars.dark
        : null
  if (!values) return
  rule.walkDecls(/^--/, (declaration) => {
    values[declaration.prop.slice(2)] = declaration.value
  })
})
css.walkAtRules("theme", (rule) => {
  rule.walkDecls(/^--radius-/, ({ prop, value }) => {
    cssVars.theme![prop.slice(2)] = value
  })
})
await write(
  "registry/vega-theme.json",
  json({ light: cssVars.light, dark: cssVars.dark, radii: cssVars.theme })
)
for (const name of Object.keys(cssVars.light!)) {
  if (name !== "radius") cssVars.theme![`color-${name}`] = `var(--${name})`
}
cssVars.theme!["font-sans"] =
  `"${fontFamilies.sans} Variable", ui-sans-serif, system-ui, sans-serif`
cssVars.theme!["font-mono"] = `"${fontFamilies.mono}", ui-monospace, monospace`
// The CLI installs flat selectors and grouped media/keyframe rules through the
// registry CSS field. Read the actual stylesheets so docs and installs agree.
function registryCssRules(container: postcss.Container) {
  const rules: NonNullable<RegistryItem["css"]> = {}
  for (const node of container.nodes ?? []) {
    if (node.type === "comment") continue
    const key =
      node.type === "rule"
        ? node.selector
        : node.type === "atrule"
          ? `@${node.name} ${node.params}`
          : node.prop
    if (Object.hasOwn(rules, key)) {
      throw node.error(`Duplicate registry CSS key: ${key}`)
    }
    if (node.type === "decl") {
      rules[key] = node.value + (node.important ? " !important" : "")
    } else {
      rules[key] = registryCssRules(node)
    }
  }
  return rules
}

const motionLayers: NonNullable<RegistryItem["css"]> = {}
for (const family of ["controls", "overlays", "feedback"]) {
  const file = `registry/styles/vega-motion-${family}.css`
  motionLayers[`@layer vega-motion.${family}`] = registryCssRules(
    postcss.parse(await readFile(file, "utf8"), { from: file })
  )
}

const theme = registryItemSchema.parse({
  name: "theme",
  type: "registry:theme",
  cssVars,
  dependencies: [
    "@fontsource-variable/onest",
    "@fontsource/ibm-plex-mono",
    "tw-animate-css",
    "shadcn",
  ],
  css: {
    "@layer ui-sdk": {},
    '@import "@fontsource-variable/onest"': {},
    '@import "@fontsource/ibm-plex-mono/500.css"': {},
    '@import "@fontsource/ibm-plex-mono/600.css"': {},
    '@import "tw-animate-css"': {},
    '@import "shadcn/tailwind.css"': {},
    "@layer base": registryCssRules(
      postcss.parse(await readFile("registry/styles/vega-base.css", "utf8"))
    ),
    "@layer components": registryCssRules(
      postcss.parse(
        await readFile("registry/styles/vega-typography.css", "utf8")
      )
    ),
    ...motionLayers,
  },
})

const styleMap = createStyleMap(await readVegaRecipes())
const modules = new Map<
  string,
  { install: string; packages: Set<string>; items: Set<string> }
>()
for (const [id] of files) {
  const original = await readFile(
    id.startsWith("public/") ? id : path.join(sourceRoot, id),
    "utf8"
  )
  const code =
    original.includes("cn-") && /\.tsx?$/.test(id)
      ? await transformStyle(original, { styleMap })
      : original
  const dependencies = new Set<string>()
  const registryItems = new Set<string>()
  let install = code
  if (/\.tsx?$/.test(id)) {
    const statements = ts.preProcessFile(code, true, true).importedFiles
    for (const ref of statements.slice().reverse()) {
      const specifier = ref.fileName
      const dependency = resolveSource(specifier, id)
      if (dependency) {
        registryItems.add(owners.get(dependency.path)!)
        if (specifier.startsWith(sourceAlias)) {
          install =
            install.slice(0, ref.pos + 1) +
            installedImport(dependency) +
            install.slice(ref.end + 1)
        }
      } else if (specifier.startsWith("@/")) {
        throw new Error(`App-only import in ${id}: ${specifier}`)
      } else if (!specifier.startsWith(".") && !specifier.startsWith("node:")) {
        const name = specifier
          .split("/")
          .slice(0, specifier.startsWith("@") ? 2 : 1)
          .join("/")
        if (!["react", "react-dom"].includes(name)) dependencies.add(name)
      }
    }
  }
  modules.set(id, { install, packages: dependencies, items: registryItems })
  const styled = code.replaceAll(sourceAlias, styledAlias)
  await write(path.join(styleRoot, id), styled)
  if (id.startsWith("ui/")) {
    const rtl = await transformDirection(styled, true, { style })
    await write(
      path.join(styleRoot, id.replace(/^ui\//, "ui-rtl/")),
      rtl.replaceAll(styledAlias + "ui/", styledAlias + "ui-rtl/")
    )
  }
}

// TypeScript also checks generated modules that the registry no longer imports.
for (const folder of ["ui", "ui-rtl", "examples"]) {
  const sourceFolder = folder === "ui-rtl" ? "ui" : folder
  const directory = path.join(styleRoot, folder)
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      entry.name.endsWith(".tsx") &&
      !files.has(`${sourceFolder}/${entry.name}`)
    ) {
      await rm(path.join(directory, entry.name))
    }
  }
}

const diskItems = []
const generated = []
const pickerNames = new Set(items.map((item) => item.name))
for (const item of items) {
  const components = new Set(
    (item.registryDependencies ?? []).filter((name) => name !== item.name)
  )
  const packages = new Set(
    (item.dependencies ?? []).filter(
      (name) => !/lucide-react|tabler\/icons|hugeicons|remixicon/.test(name)
    )
  )
  if (item.files.length || item.type === "registry:style")
    components.add("theme")
  const payloadFiles = item.files.map((file) => {
    const source = modules.get(file.path)!
    for (const dependency of source.items)
      if (dependency !== item.name) components.add(dependency)
    for (const dependency of source.packages) packages.add(dependency)
    return { ...file, target: target(file), content: source.install }
  })
  for (const name of components) {
    if (name !== "theme" && !pickerNames.has(name))
      throw new Error(`${item.name}: missing ${name}`)
  }
  const entry = registryItemSchema.parse({
    ...item,
    ...(components.size && {
      registryDependencies: [...components].map((name) => "@vega/" + name),
    }),
    ...(packages.size && {
      dependencies: [...new Set([...packages].map(installDependency))],
    }),
    files: payloadFiles,
  })
  generated.push(entry)
  diskItems.push({
    ...entry,
    files: payloadFiles.map(({ content: _, ...file }) => ({
      ...file,
      path: `${styleRoot}/${file.path}`,
    })),
  })
}
const base = registryItemSchema.parse({
  name: "vega-base",
  type: "registry:base",
  extends: "none",
  description: "Vega with ui-sdk and Phosphor icons.",
  config: {
    style,
    iconLibrary: "phosphor",
    registries: VEGA_REGISTRIES,
  },
  dependencies: ["@ui-sdk/core", "@ui-sdk/react", "@phosphor-icons/react"].map(
    pinPrimitiveVersion
  ),
  registryDependencies: VEGA_BASE_ITEMS,
})
generated.push(theme, base)
for (const item of generated)
  await write(
    `${publicRoot}/${item.name}.json`,
    json({ $schema: itemSchema, ...item })
  )
const publicManifest = {
  $schema: registrySchema,
  name: "@vega",
  homepage: url,
  items: [...diskItems, theme, base],
}
await write(`${publicRoot}/registry.json`, json(publicManifest))
await write("registry.json", json(publicManifest))
await write(
  "public/r/index.json",
  json(generated.map(({ files: _, ...item }) => item))
)
await write("public/r/config.json", json({ presets: PRESETS }))
await write(
  "public/r/styles/index.json",
  json([{ name: style, title: "Vega" }])
)
await write(
  "registry/__blocks__.json",
  json(
    diskItems
      .filter(
        (i) => i.type === "registry:block" && !i.name.startsWith("chart-")
      )
      .map(({ name, description, categories }) => ({
        name,
        description,
        categories,
      }))
  )
)
const metadata = Object.fromEntries(
  diskItems.filter((i) => i.files.length).map((i) => [i.name, i])
)
await write(
  "registry/__index__.tsx",
  'import "server-only"\nimport type { RegistryItem } from "shadcn/schema"\n\nexport const Index: Record<string, Record<string, RegistryItem>> = ' +
    json({ [style]: metadata })
)
await write(
  "registry/bases/__index__.tsx",
  'import { Index as styled } from "../__index__"\nexport const Index = { "ui-sdk": styled["ui-sdk-vega"] }\n'
)
await write(
  "registry/bases/__components__/index.tsx",
  'import { getComponent as styled } from "../../__components__"\nexport function getComponent(base: string, name: string) { return base === "ui-sdk" ? styled("ui-sdk-vega",name) : undefined }\n'
)
let loaders = ""
for (const item of diskItems) {
  if (!/registry:(ui|component|block|internal|example)$/.test(item.type))
    continue
  const component = item.files.find((file) => /\.tsx$/.test(file.path))
  if (!component) continue
  loaders += `  ${JSON.stringify(item.name)}: () => import("@/${component.path.slice(0, -4)}"),\n`
}
await write(
  "registry/__components__/ui-sdk-vega.tsx",
  'import "server-only"\nexport const loaders: Record<string, () => Promise<Record<string, unknown>>> = {\n' +
    loaders +
    "}\n"
)
await write(
  "registry/__components__/index.tsx",
  `import "server-only"
import { lazy, type ComponentType } from "react"
import { loaders } from "./ui-sdk-vega"
const components = new Map<string, ReturnType<typeof lazy>>()
export function getComponent(styleName: string, name: string) {
  const load = loaders[name]
  if (styleName !== "ui-sdk-vega" || !load) return
  if (!components.has(name)) {
    components.set(name, lazy(async () => {
      const mod = await load()
      const component = mod.default ?? Object.values(mod).find(value => typeof value === "function" || (value && typeof value === "object" && "$$typeof" in value))
      if (!component) throw new Error(\`Missing preview export for \${name}\`)
      return { default: component as ComponentType }
    }))
  }
  return components.get(name)
}
`
)
const outputs = new Set([
  ...generated.map((i) => i.name + ".json"),
  "registry.json",
])
for (const file of await readdir(publicRoot))
  if (!outputs.has(file)) await rm(path.join(publicRoot, file))
console.log(
  `Built ${generated.length} Vega registry items from ${files.size} files.`
)
