import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { resolve } from "node:path"

import { cocoaPodsEnvironment, iPhone } from "./apple-environment.mjs"

const [platform, action = "run"] = process.argv.slice(2)
if (
  !["ios", "macos"].includes(platform) ||
  !["run", "test", "build"].includes(action)
) {
  throw new Error("Usage: node scripts/apple.mjs <ios|macos> [run|test|build]")
}

const root = resolve(import.meta.dirname, "..")
const cwd = resolve(root, platform)
const derivedData = resolve(root, "out", platform)
const run = (command, args, env = process.env) =>
  execFileSync(command, args, { cwd, env, stdio: "inherit" })

const phone = platform === "ios" ? iPhone() : undefined
run("xcodegen", ["generate"])
// ReactCodegen and Hermes include the checkout path in their generated podspecs.
const podArgs = existsSync(resolve(cwd, "Pods", "Manifest.lock"))
  ? ["install", "--deployment"]
  : ["install"]
run("pod", podArgs, cocoaPodsEnvironment(root))
if (phone && action !== "build") {
  run("xcrun", ["simctl", "bootstatus", phone.udid, "-b"])
}

run("xcodebuild", [
  "-workspace",
  "VegaCatalog.xcworkspace",
  "-scheme",
  "VegaCatalog",
  "-configuration",
  "Debug",
  "-derivedDataPath",
  derivedData,
  "-destination",
  phone ? `platform=iOS Simulator,id=${phone.udid}` : "platform=macOS",
  "-jobs",
  "4",
  "-parallel-testing-enabled",
  "NO",
  action === "test" ? "test" : "build",
])

if (action === "run") {
  const app = resolve(
    derivedData,
    "Build/Products",
    phone ? "Debug-iphonesimulator" : "Debug",
    "VegaCatalog.app"
  )
  if (phone) {
    run("xcrun", ["simctl", "install", phone.udid, app])
    run("xcrun", [
      "simctl",
      "launch",
      "--terminate-running-process",
      phone.udid,
      "design.vega.nativecatalog",
    ])
    run("open", ["-a", "Simulator"])
  } else {
    run("xcrun", ["swift", resolve(root, "scripts/launch-macos.swift"), app])
  }
}
