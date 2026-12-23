import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

const registry = "https://npm.pkg.github.com"
const repo = "jackkkonggg/ui"
const packages = ["tokens", "ui", "web", "native", "controls"]
const output = ".codex-artifacts/vega-release"
const run = (cmd, ...args) =>
  execFileSync(cmd, args, { encoding: "utf8" }).trim()

function parts(version) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version))
    throw new Error(`Expected a stable semantic version, got ${version}`)
  return version.split(".").map(Number)
}

export function bump(version, level) {
  const index = ["major", "minor", "patch"].indexOf(level)
  if (index < 0) throw new Error("Choose patch, minor or major")
  const next = parts(version)
  next[index]++
  return next.fill(0, index + 1).join(".")
}

export function bumps(level, selected) {
  if (!selected.length || selected.some((key) => !packages.includes(key)))
    throw new Error("Choose one or more of tokens, ui, web, native, controls")
  const changes = new Map(selected.map((key) => [key, level]))
  // Native pins both workspace packages. Web bundles the shared carousel model.
  if (changes.has("tokens") || changes.has("ui")) {
    for (const key of ["web", "native"])
      if (!changes.has(key)) changes.set(key, "patch")
  }
  // The controls pin the tokens and both renderers they are built on.
  if (changes.size && !changes.has("controls")) changes.set("controls", "patch")
  return changes
}

function manifest(key) {
  const file = `packages/vega-${key}/package.json`
  const pkg = JSON.parse(readFileSync(file, "utf8"))
  if (
    pkg.name !== `@jackkkonggg/vega-${key}` ||
    pkg.repository.url !== `https://github.com/${repo}.git` ||
    pkg.publishConfig.registry !== registry ||
    pkg.publishConfig.access !== "restricted"
  )
    throw new Error(`Unexpected package or registry in ${file}`)
  parts(pkg.version)
  return { file, pkg }
}

function prepare(level, selected) {
  for (const [key, change] of bumps(level, selected)) {
    const { file, pkg } = manifest(key)
    pkg.version = bump(pkg.version, change)
    writeFileSync(file, JSON.stringify(pkg, null, 2) + "\n")
    console.log(pkg.name, pkg.version)
  }
}

export function releaseTag(key, version, previous) {
  parts(version)
  const tag = `vega-${key}@${version}`
  if (!previous) return tag
  if (previous === tag) return null
  const last = previous.split("@")[1]
  if (
    !["patch", "minor", "major"].some((level) => bump(last, level) === version)
  )
    throw new Error(`Expected one version bump from ${previous}, got ${tag}`)
  return tag
}

function plan() {
  const releases = []
  for (const key of packages) {
    const { pkg } = manifest(key)
    const previous = run(
      "git",
      "tag",
      "--sort=-version:refname",
      "-l",
      `vega-${key}@*`
    ).split("\n")[0]
    const tag = releaseTag(key, pkg.version, previous)
    if (!tag) continue
    const archive = join(output, `jackkkonggg-${tag.replace("@", "-")}.tgz`)
    releases.push({ key, pkg, tag, previous, archive })
  }
  const keys = releases.map(({ key }) => key)
  if (keys.length)
    for (const required of bumps("patch", keys).keys())
      if (!keys.includes(required))
        throw new Error(`Also bump vega-${required}`)
  return releases
}

function pack(releases) {
  mkdirSync(output, { recursive: true })
  for (const { pkg, archive, tag } of releases) {
    run(
      "pnpm",
      "--filter",
      pkg.name,
      "pack",
      "--pack-destination",
      join(process.cwd(), output)
    )
    const packed = JSON.parse(
      run("tar", "-xOf", archive, "package/package.json")
    )
    if (packed.name !== pkg.name || packed.version !== pkg.version)
      throw new Error(`Wrong archive: ${archive}`)
    for (const key of packages) {
      const dependency = manifest(key).pkg
      if (
        pkg.dependencies?.[dependency.name] &&
        packed.dependencies[dependency.name] !== dependency.version
      )
        throw new Error(`Unresolved dependency ${dependency.name} in ${tag}`)
    }
    console.log(tag, archive)
  }
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const [mode, level, ...selected] = process.argv.slice(2)
  if (mode === "version") prepare(level, selected)
  else if (mode === "pack") pack(plan())
  else throw new Error("Choose version or pack")
}
