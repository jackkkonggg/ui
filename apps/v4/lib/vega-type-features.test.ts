import { describe, expect, it } from "vitest"

import {
  changeFeature,
  parseExtra,
  readRoleSettings,
  resolveFeatures,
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
    expect(parseExtra('"kern" 0, "case" 1')).toEqual({
      kern: false,
      case: true,
    })
    expect(parseExtra('"ss02" 1')).toBeUndefined()
    expect(parseExtra('"case" 9')).toBeUndefined()
    expect(readRoleSettings("broken")).toEqual({})
    expect(
      readRoleSettings(
        '{"all":{"extra":"unknown"},"body":{"letters":"constructor","figures":"auto"},"stale":{"figures":"tabular"}}'
      )
    ).toEqual({})
  })
})

describe("Onest feature choices", () => {
  it("reads the last value of a repeated tag from a saved CSS list", () => {
    expect(parseExtra(' "kern" 1, "case" 1, "kern" 0 ')).toEqual({
      kern: false,
      case: true,
    })
  })

  it("changes one choice and preserves other features", () => {
    expect(changeFeature({ kern: false, case: true }, "sups", true)).toBe(
      '"kern" 0, "case" 1, "sups" 1'
    )
    expect(changeFeature({ kern: true, case: true }, "case", false)).toBe(
      '"kern" 1, "case" 0'
    )
  })

  it("honors explicit off and on even when the browser would choose a default", () => {
    expect(changeFeature({}, "calt", true)).toBe('"calt" 1')
    expect(changeFeature({}, "afrc", false)).toBe('"afrc" 0')
  })
})
