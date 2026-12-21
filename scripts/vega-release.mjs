import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

const registry = "https://npm.pkg.github.com"
const repo = "jackkkonggg/ui"
const packages = ["tokens", "ui", "web", "native"]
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
    throw new Error("Choose one or more of tokens, ui, web, native")
  const changes = new Map(selected.map((key) => [key, level]))
  // Native pins both workspace packages. Web bundles the shared carousel model.
  if (changes.has("tokens") || changes.has("ui")) {
    for (const key of ["web", "native"])
      if (!changes.has(key)) changes.set(key, "patch")
  }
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
    for (const key of ["ui", "tokens"]) {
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

function checkPrivate(key, tag) {
  const visibility = run(
    "gh",
    "api",
    `users/jackkkonggg/packages/npm/vega-${key}`,
    "--jq",
    ".visibility"
  )
  if (visibility !== "private")
    throw new Error(`Check visibility of ${tag}: ${visibility}`)
}

async function publish({ key, pkg, tag, previous, archive }) {
  const url = registry + "/" + pkg.name.replace("/", "%2f")
  const response = await fetch(url, {
    headers: { authorization: "Bearer " + process.env.NODE_AUTH_TOKEN },
  })
  if (!response.ok && response.status !== 404)
    throw new Error(`${pkg.name}: HTTP ${response.status}`)
  if (response.ok) checkPrivate(key, tag)
  const existing =
    response.ok && (await response.json()).versions?.[pkg.version]
  if (existing) {
    const local = readFileSync(archive)
    const { integrity, tarball } = existing.dist
    if (integrity) {
      const digest = createHash("sha512").update(local).digest("base64")
      if (integrity !== "sha512-" + digest)
        throw new Error(`${tag} exists with different contents`)
    } else {
      if (new URL(tarball).origin !== registry)
        throw new Error("Unexpected tarball registry")
      const remote = await fetch(tarball, {
        headers: { authorization: "Bearer " + process.env.NODE_AUTH_TOKEN },
      })
      if (!remote.ok || !local.equals(Buffer.from(await remote.arrayBuffer())))
        throw new Error(`Could not verify the existing archive for ${tag}`)
    }
  } else {
    execFileSync(
      "npm",
      [
        "publish",
        archive,
        "--ignore-scripts",
        "--registry",
        registry,
        "--access",
        "restricted",
      ],
      { stdio: "inherit" }
    )
  }
  checkPrivate(key, tag)
  const notes = previous
    ? run(
        "git",
        "log",
        "--no-merges",
        "--format=- %s (%h)",
        previous + "..HEAD"
      )
    : "First private GitHub Packages release."
  run(
    "gh",
    "release",
    "create",
    tag,
    "--repo",
    repo,
    "--target",
    process.env.GITHUB_SHA,
    "--title",
    tag,
    "--notes",
    `\`pnpm add --save-exact ${pkg.name}@${pkg.version}\`\n\n${notes}`,
    "--latest=false"
  )
  console.log("Released", tag)
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const [mode, level, ...selected] = process.argv.slice(2)
  if (mode === "version") prepare(level, selected)
  else if (mode === "pack") pack(plan())
  else if (mode === "publish") {
    if (
      process.env.GITHUB_REPOSITORY !== repo ||
      process.env.GITHUB_REF !== "refs/heads/main" ||
      process.env.GITHUB_EVENT_NAME !== "workflow_dispatch" ||
      !process.env.NODE_AUTH_TOKEN ||
      process.env.GITHUB_SHA !== run("git", "rev-parse", "HEAD")
    )
      throw new Error("Publish only from the UI main release workflow")
    for (const release of plan()) await publish(release)
  } else throw new Error("Choose version, pack or publish")
}
