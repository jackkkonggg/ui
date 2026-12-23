import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { basename, join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

import { cocoaPodsEnvironment, iPhone, simctl } from "./apple-environment.mjs"

const catalog = fileURLToPath(new URL("../", import.meta.url))
const fixture = join(catalog, "fixtures/packed-consumer")
const packages = fileURLToPath(new URL("../../../packages/", import.meta.url))
const sandbox = realpathSync(
  mkdtempSync(join(tmpdir(), "vega-native-consumer-"))
)
const requireFromConsumer = createRequire(join(sandbox, "index.js"))
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"))
const run = (bin, args, cwd = sandbox, env = process.env) =>
  execFileSync(bin, args, { cwd, env, stdio: "inherit" })

try {
  const { dependencies, devDependencies } = readJson(
    join(catalog, "package.json")
  )
  const tarballs = {}
  for (const name of ["vega-tokens", "vega-ui", "vega-native"]) {
    const directory = join(packages, name)
    const pkg = readJson(join(directory, "package.json"))
    run("pnpm", ["pack", "--pack-destination", sandbox], directory)
    tarballs[pkg.name] =
      `file:./${pkg.name.slice(1).replace("/", "-")}-${pkg.version}.tgz`
  }
  const workspace = readJson(join(packages, "../package.json"))
  const renderer = `react-native-macos@${dependencies["react-native-macos"]}`
  const patchPath = workspace.pnpm.patchedDependencies[renderer]
  assert.ok(patchPath, "Missing workspace patch for " + renderer)
  const patch = basename(patchPath)
  const archive = tarballs["@jackkkonggg/vega-native"].slice("file:".length)
  const entry = relative("packages/vega-native", patchPath)
  const patchBytes = execFileSync(
    "tar",
    ["-xOf", archive, "package/" + entry],
    { cwd: sandbox }
  )
  writeFileSync(join(sandbox, patch), patchBytes)
  writeFileSync(
    join(sandbox, "package.json"),
    JSON.stringify({
      name: "vega-native-consumer",
      version: "0.0.0",
      private: true,
      packageManager: workspace.packageManager,
      dependencies: { ...dependencies, ...devDependencies, ...tarballs },
      pnpm: {
        patchedDependencies: { [renderer]: patch },
        overrides: {
          "@jackkkonggg/vega-tokens": tarballs["@jackkkonggg/vega-tokens"],
          "@jackkkonggg/vega-ui": tarballs["@jackkkonggg/vega-ui"],
        },
      },
    })
  )
  run("pnpm", [
    "install",
    "--prefer-offline",
    "--ignore-scripts",
    "--config.node-linker=hoisted",
  ])
  for (const path of [
    "@jackkkonggg/vega-native",
    "@jackkkonggg/vega-native/provider-settings",
    "@jackkkonggg/vega-tokens",
    ...["Onest.ttf", "IBMPlexMono-500.ttf", "IBMPlexMono-600.ttf"].map(
      (name) => `@jackkkonggg/vega-native/fonts/${name}`
    ),
  ]) {
    assert.ok(
      realpathSync(requireFromConsumer.resolve(path)).startsWith(sandbox + sep),
      `External dependency resolved for ${path}`
    )
  }
  const native = join(sandbox, "node_modules/@jackkkonggg/vega-native")
  for (const file of [
    "VegaNative.podspec",
    "VegaNativeTransition.podspec",
    "transition/VegaTransitionComponentView.mm",
    "apple/VegaScrollFadeManager.m",
    "ios/VegaMessageBlurManager.m",
    "macos/VegaAccessibilityBoundaryManager.m",
    "macos/VegaChartHoverManager.m",
  ]) {
    assert.ok(
      existsSync(join(native, file)),
      `Native package is missing ${file}`
    )
  }
  copyFileSync(
    join(catalog, "babel.config.cjs"),
    join(sandbox, "babel.config.cjs")
  )
  for (const file of ["metro.config.cjs", "index.js", "tsconfig.json"]) {
    copyFileSync(join(fixture, file), join(sandbox, file))
  }
  run(process.execPath, [
    fileURLToPath(import.meta.resolve("typescript/bin/tsc")),
    "-p",
    "tsconfig.json",
  ])
  console.log("Packed Settings consumer passed strict TypeScript")
  for (const [platform, sdk] of [
    ["ios", "iphonesimulator"],
    ["macos", "macosx"],
  ]) {
    const dest = join(sandbox, "out", platform)
    mkdirSync(dest, { recursive: true })
    run(process.execPath, [join(catalog, "scripts/bundle.cjs"), sdk, dest])
    const output = readdirSync(dest, { recursive: true }).map((file) =>
      basename(file)
    )
    assert.ok(output.includes("main.jsbundle"))
    for (const icon of ["check", "caret-down"]) {
      assert.ok(
        output.includes(`${icon}.png`),
        `No ${icon} asset in ${platform} bundle`
      )
    }
    const js = readFileSync(join(dest, "main.jsbundle"), "utf8")
    assert.equal(js.includes("VegaAccessibilityBoundary"), platform === "macos")
    console.log(`Packed Settings consumer bundled for ${platform}`)
  }
  if (process.argv.includes("--test-ios")) testOnIPhone()
} finally {
  if (process.argv.includes("--keep")) {
    console.log(`Isolated consumer: ${sandbox}`)
  } else {
    rmSync(sandbox, { recursive: true, force: true })
  }
}

function testOnIPhone() {
  for (const dir of ["ios", "scripts", "tests"]) mkdirSync(join(sandbox, dir))
  cpSync(join(catalog, "apple"), join(sandbox, "apple"), { recursive: true })
  for (const file of [
    "project.yml",
    "Podfile",
    "Podfile.lock",
    ".xcode.env",
    "PrivacyInfo.xcprivacy",
  ]) {
    copyFileSync(join(catalog, "ios", file), join(sandbox, "ios", file))
  }
  for (const file of ["apple.mjs", "apple-environment.mjs", "bundle.cjs"]) {
    copyFileSync(join(catalog, "scripts", file), join(sandbox, "scripts", file))
  }
  copyFileSync(
    join(fixture, "ProviderSettingsTests.swift"),
    join(sandbox, "tests/ProviderSettingsTests.swift")
  )
  const model = iPhone()
  const device = simctl(
    "create",
    "Vega packed consumer",
    model.deviceTypeIdentifier,
    model.runtime
  )
  const logs = join(sandbox, "out/ios/Logs/Test")
  try {
    run(process.execPath, ["scripts/apple.mjs", "ios", "test"], sandbox, {
      ...cocoaPodsEnvironment(catalog),
      VEGA_SIMULATOR_UDID: device,
    })
  } finally {
    simctl("delete", device)
    if (existsSync(logs)) {
      const evidence = join(catalog, "out/consumer-evidence")
      mkdirSync(evidence, { recursive: true })
      for (const name of readdirSync(logs).filter((name) =>
        name.endsWith(".xcresult")
      )) {
        cpSync(join(logs, name), join(evidence, name), { recursive: true })
        console.log(`XCTest result: ${join(evidence, name)}`)
      }
    }
  }
}
