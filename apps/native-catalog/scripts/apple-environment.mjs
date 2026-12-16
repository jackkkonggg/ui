import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

export const simctl = (...args) =>
  execFileSync("xcrun", ["simctl", ...args], { encoding: "utf8" }).trim()

export function iPhone(preferred = process.env.VEGA_SIMULATOR_UDID) {
  const { devices } = JSON.parse(
    simctl("list", "devices", "available", "--json")
  )
  const phones = Object.entries(devices)
    .filter(([runtime]) => runtime.includes(".iOS-"))
    .flatMap(([runtime, devices]) =>
      devices
        .filter(
          (device) =>
            device.isAvailable &&
            device.deviceTypeIdentifier.includes(".iPhone-")
        )
        .map((device) => ({ ...device, runtime }))
    )
  const phone = preferred
    ? phones.find((device) => device.udid === preferred)
    : (phones.find((device) => device.state === "Booted") ?? phones[0])
  if (!phone)
    throw new Error(
      preferred
        ? "No available iPhone simulator matches VEGA_SIMULATOR_UDID=" +
            preferred
        : "Install an iPhone simulator runtime before running the native catalog."
    )
  return phone
}

export function cocoaPodsEnvironment(root) {
  const gems = join(root, "out", "cocoapods")
  const bin = join(gems, "bin")
  if (!existsSync(join(bin, "pod"))) return process.env
  return {
    ...process.env,
    GEM_HOME: gems,
    GEM_PATH: gems,
    PATH: bin + ":" + process.env.PATH,
  }
}

export function buildCatalog({ phone, action, jobs = 4, onlyTesting }) {
  const platform = phone ? "ios" : "macos"
  const root = join(import.meta.dirname, "..")
  // The macOS UI test runner loads its bundle from DerivedData. Inside a protected folder such as ~/Documents, macOS
  // asks for access on every rebuild, because each ad hoc signature counts as a new app. Keep it under ~/Library.
  const derivedData =
    platform === "macos"
      ? (process.env.VEGA_MACOS_DERIVED_DATA ??
        join(
          homedir(),
          "Library/Developer/Xcode/DerivedData/VegaCatalog-macos"
        ))
      : join(root, "out", platform)
  execFileSync(
    "xcodebuild",
    [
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
      String(jobs),
      "-parallel-testing-enabled",
      "NO",
      ...(onlyTesting ? [`-only-testing:${onlyTesting}`] : []),
      action,
    ],
    { cwd: join(root, platform), stdio: "inherit" }
  )
  return derivedData
}
