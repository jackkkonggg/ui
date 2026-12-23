import { execFileSync } from "node:child_process"
import {
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  watch,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { basename, dirname, join, relative, resolve } from "node:path"

/**
 * Puts these packages into an app that installs them from archives (`file:…/vendor/<archive>.tgz`):
 *
 *   node scripts/vega-consumer.mjs link <app> [--watch]   this checkout's files over the installed ones
 *   node scripts/vega-consumer.mjs restore <app>          the installed archives' own files again
 *   node scripts/vega-consumer.mjs install <app>          pack every package, point the app at the archives, install
 *
 * `link` copies instead of linking. A symlink would leave the app's root, which Turbopack refuses, and would resolve
 * React and react-strict-dom from this checkout, a second copy of each.
 */
const scope = "@jackkkonggg"
const keys = ["tokens", "ui", "web", "native", "controls"]
const root = resolve(import.meta.dirname, "..")
const source = (key) => join(root, "packages", `vega-${key}`)
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"))
const run = (cwd, cmd, ...args) =>
  execFileSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 2 ** 26 })

/** Every installed copy the app's workspace packages reach, by package key. pnpm keeps one for each set of peers. */
function installed(app) {
  const copies = new Map(keys.map((key) => [key, new Set()]))
  const visit = (modules) => {
    const directory = join(modules, scope)
    if (!existsSync(directory)) return
    for (const name of readdirSync(directory)) {
      const copy = realpathSync(join(directory, name))
      const seen = copies.get(name.replace("vega-", ""))
      if (!seen || seen.has(copy)) continue
      if (!relative(app, copy).startsWith("node_modules"))
        throw new Error(`${copy} is not an installed archive`)
      seen.add(copy)
      visit(dirname(dirname(copy)))
    }
  }
  for (const modules of globSync("{.,apps/*,packages/*}/node_modules", {
    cwd: app,
  }))
    visit(join(app, modules))
  return copies
}

/** Replaces a file whole: pnpm may have hard-linked it to its store, which an in-place write would change. */
function replace(file, bytes) {
  if (existsSync(file) && readFileSync(file).equals(bytes)) return 0
  mkdirSync(dirname(file), { recursive: true })
  const pending = `${file}.pending-${process.pid}`
  writeFileSync(pending, bytes)
  renameSync(pending, file)
  return 1
}

/** Makes `copy` hold exactly `files` (path to bytes), beside its own `node_modules`. */
function mirror(copy, files) {
  let changed = 0
  for (const [path, bytes] of files) changed += replace(join(copy, path), bytes)
  for (const entry of readdirSync(copy, {
    recursive: true,
    withFileTypes: true,
  })) {
    const path = relative(copy, join(entry.parentPath, entry.name))
    if (entry.isDirectory() || path.startsWith("node_modules")) continue
    if (files.has(path)) continue
    rmSync(join(copy, path))
    changed++
  }
  return changed
}

function link(app) {
  for (const [key, copies] of installed(app)) {
    if (!copies.size) continue
    const from = source(key)
    // npm lists the packages in an array, and from version 12 in an object by name.
    const [{ files }] = Object.values(
      JSON.parse(
        run(from, "npm", "pack", "--dry-run", "--json", "--ignore-scripts")
      )
    )
    const contents = new Map(
      files.map(({ path }) => [path, readFileSync(join(from, path))])
    )
    if (key === "web" && !contents.has("build/dist/button.js"))
      throw new Error("Build vega-web first")
    const manifest = readJson(join(from, "package.json"))
    for (const copy of copies) {
      // The install resolved these to versions; the checkout says `workspace:*`.
      const { dependencies = {} } = readJson(join(copy, "package.json"))
      for (const name of Object.keys(manifest.dependencies ?? {}))
        if (!dependencies[name])
          throw new Error(
            `${manifest.name} now needs ${name}: run install instead`
          )
      contents.set(
        "package.json",
        Buffer.from(JSON.stringify({ ...manifest, dependencies }, null, 2))
      )
      const changed = mirror(copy, contents)
      if (changed) console.log(`${manifest.name}: ${changed} files`)
    }
  }
}

function restore(app) {
  for (const [key, copies] of installed(app)) {
    for (const copy of copies) {
      const { version } = readJson(join(copy, "package.json"))
      const store = basename(dirname(dirname(dirname(copy))))
      const [name] =
        store.match(new RegExp(`jackkkonggg-vega-${key}-[\\d.]+\\.tgz`)) ?? []
      const [archive] = globSync(`**/vendor/${name}`, {
        cwd: app,
        exclude: (path) => basename(path) === "node_modules",
      })
      if (!name || !archive)
        throw new Error(`No archive for vega-${key} ${version}`)
      const unpacked = mkdtempSync(join(tmpdir(), "vega-archive-"))
      try {
        run(app, "tar", "-xzf", join(app, archive), "-C", unpacked)
        const from = join(unpacked, "package")
        const files = readdirSync(from, {
          recursive: true,
          withFileTypes: true,
        })
          .filter((entry) => entry.isFile())
          .map((entry) => join(entry.parentPath, entry.name))
        mirror(
          copy,
          new Map(
            files.map((file) => [relative(from, file), readFileSync(file)])
          )
        )
      } finally {
        rmSync(unpacked, { recursive: true, force: true })
      }
    }
  }
}

function install(app) {
  const manifests = globSync("{apps,packages}/*/package.json", { cwd: app })
    .concat("pnpm-workspace.yaml")
    .map((file) => join(app, file))
  const [vendor] = globSync("packages/*/vendor", { cwd: app })
  if (!vendor) throw new Error(`No vendor directory in ${app}`)
  for (const key of keys) {
    run(source(key), "pnpm", "pack", "--pack-destination", join(app, vendor))
    const { version } = readJson(join(source(key), "package.json"))
    const archive = `jackkkonggg-vega-${key}-${version}.tgz`
    const older = new RegExp(`jackkkonggg-vega-${key}-[\\d.]+\\.tgz`, "g")
    for (const file of manifests) {
      const text = readFileSync(file, "utf8")
      const next = text.replace(older, archive)
      if (next !== text) writeFileSync(file, next)
    }
    console.log(join(vendor, archive))
  }
  // pnpm reads a patch before it installs anything, so the app keeps a copy of the renderer's.
  const patch = "react-strict-dom@0.0.55.patch"
  writeFileSync(
    join(app, "patches", patch),
    readFileSync(join(source("native"), "patches", patch))
  )
  console.log("Now run pnpm install in the app")
}

const [mode, target, flag] = process.argv.slice(2)
if (!target || !["link", "restore", "install"].includes(mode))
  throw new Error("Usage: vega-consumer.mjs link|restore|install <app>")
const app = realpathSync(resolve(target))
if (mode === "install") install(app)
else if (mode === "restore") restore(app)
else {
  link(app)
  if (flag === "--watch") {
    let pending
    for (const key of keys)
      watch(source(key), { recursive: true }, (_event, file) => {
        if (/(^|\/)(node_modules|build\/src)(\/|$)/.test(file ?? "")) return
        clearTimeout(pending)
        pending = setTimeout(() => {
          try {
            link(app)
          } catch (error) {
            // A build replaces its files one by one; the next event tries again.
            console.error(error.message)
          }
        }, 200)
      })
    console.log("Watching")
  }
}
