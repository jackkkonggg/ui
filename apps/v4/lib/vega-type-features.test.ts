import { describe, expect, it } from "vitest"

import {
  readRoleSettings,
  resolveFeatures,
  validExtra,
} from "./vega-type-features"
import catalog from "./vega-typography.json"

const body = catalog.roles.find((role) => role.name === "body")!
const stat = catalog.roles.find((role) => role.name === "stat")!

describe("Vega typography", () => {
  it("keeps each role’s source figures until overridden", () => {
    expect(resolveFeatures(body, "diagonal", {}).figures).toBe("proportional")
    expect(resolveFeatures(stat, "diagonal", {}).figures).toBe("tabular")
  })

  it("gives a role override precedence over shared settings, including an empty feature list", () => {
    const settings = readRoleSettings(
      JSON.stringify({
        all: { figures: "tabular", extra: '"case" 1' },
        body: { letters: "original", figures: "proportional", extra: "" },
      })
    )
    expect(resolveFeatures(body, "diagonal", settings)).toEqual({
      letters: "original",
      figures: "proportional",
      extra: "",
    })
    expect(resolveFeatures(stat, "diagonal", settings)).toEqual({
      letters: "diagonal",
      figures: "tabular",
      extra: '"case" 1',
    })
  })

  it("accepts supported tags and ignores unsupported or damaged saved settings", () => {
    expect(validExtra('"kern" 0, "case" 1')).toBe(true)
    expect(validExtra('"ss02" 1')).toBe(false)
    expect(validExtra('"case" 9')).toBe(false)
    expect(readRoleSettings("broken")).toEqual({})
    expect(
      readRoleSettings(
        '{"all":{"extra":"unknown"},"body":{"letters":"constructor","figures":"auto"},"stale":{"figures":"tabular"}}'
      )
    ).toEqual({})
  })
})
