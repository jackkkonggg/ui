import assert from "node:assert/strict"
import test from "node:test"

import { bump, bumps, releaseTag } from "./vega-release.mjs"

test("stable releases reset lower version fields", () => {
  assert.equal(bump("0.7.11", "patch"), "0.7.12")
  assert.equal(bump("0.7.11", "minor"), "0.8.0")
  assert.equal(bump("0.7.11", "major"), "1.0.0")
  assert.throws(() => bump("0.7.11-rc.1", "patch"))
  assert.throws(() => bump("0.7.11", "latest"))
})

test("a shared release updates both renderers once, preserving explicit bumps", () => {
  assert.deepEqual(Object.fromEntries(bumps("minor", ["web", "ui"])), {
    web: "minor",
    ui: "minor",
    native: "patch",
    controls: "patch",
  })
  assert.deepEqual(Object.fromEntries(bumps("minor", ["native"])), {
    native: "minor",
    controls: "patch",
  })
  assert.deepEqual([...bumps("patch", ["controls"])], [["controls", "patch"]])
  assert.throws(() => bumps("patch", ["shadcn"]))
})

test("tags follow the package version, skip released packages and reject regressions", () => {
  assert.equal(releaseTag("web", "0.7.12"), "vega-web@0.7.12")
  assert.equal(releaseTag("web", "0.7.12", "vega-web@0.7.12"), null)
  assert.equal(releaseTag("web", "0.8.0", "vega-web@0.7.12"), "vega-web@0.8.0")
  assert.throws(() => releaseTag("web", "0.7.9", "vega-web@0.7.12"))
  assert.throws(() => releaseTag("web", "0.7.15", "vega-web@0.7.12"))
})
