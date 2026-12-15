const { spawnSync } = require("node:child_process")
const { resolve } = require("node:path")
const { mkdirSync } = require("node:fs")

const [sdk, destination] = process.argv.slice(2)
const platform = { macosx: "macos", iphoneos: "ios", iphonesimulator: "ios" }[
  sdk
]
if (!platform || !destination)
  throw new Error("Expected an Apple SDK and output directory")
mkdirSync(destination, { recursive: true })
const renderer = platform === "macos" ? "react-native-macos" : "react-native"
const result = spawnSync(
  process.execPath,
  [
    resolve("node_modules", renderer, "cli.js"),
    "bundle",
    "--platform",
    platform,
    "--dev",
    "false",
    "--minify",
    "true",
    "--config",
    "metro.config.cjs",
    "--entry-file",
    "index.js",
    "--bundle-output",
    resolve(destination, "main.jsbundle"),
    "--assets-dest",
    destination,
  ],
  { stdio: "inherit", env: { ...process.env, VEGA_NATIVE_PLATFORM: platform } }
)
if (result.error) throw result.error
process.exit(result.status ?? 1)
