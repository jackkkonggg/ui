import { describe, expect, it } from "vitest"

import {
  changeFeature,
  parseExtra,
  readRoleSettings,
  resolveFeatures,
} from "./vega-type-features"
import catalog from "./vega-typography.json"

const body = catalog.roles.find((role) => role.name === "body")!
const rating = catalog.roles.find((role) => role.name === "panel-title")!

describe("Vega typography", () => {
  it("keeps each role’s source figures until overridden", () => {
    expect(resolveFeatures(body, "diagonal", {}).figures).toBe("proportional")
    expect(resolveFeatures(rating, "diagonal", {}).figures).toBe("tabular")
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
    expect(resolveFeatures(rating, "diagonal", settings)).toEqual({
      letters: "diagonal",
      figures: "tabular",
      extra: '"case" 1',
    })
  })

  it("retains shared playground letterforms alongside role-specific overrides", () => {
    const settings = readRoleSettings(
      '{"all":{"letters":"ss01"},"body":{"letters":"original"}}'
    )
    expect(settings.all.letters).toBe("ss01")
    expect(resolveFeatures(body, settings.all.letters!, settings).letters).toBe(
      "original"
    )
    expect(
      resolveFeatures(rating, settings.all.letters!, settings).letters
    ).toBe("ss01")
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

  it("preserves the selected alternate index alongside shaping switches and earlier settings", () => {
    const saved = '"case" 1, "aalt" 3, "mark" 0, "locl" 1'
    const role = readRoleSettings(JSON.stringify({ body: { extra: saved } }))
    const choices = parseExtra(resolveFeatures(body, "original", role).extra)!
    expect(choices).toEqual({ case: true, aalt: 3, mark: false, locl: true })
    expect(parseExtra(changeFeature(choices, "ccmp", false))).toEqual({
      ...choices,
      ccmp: false,
    })
    expect(parseExtra(changeFeature(choices, "aalt", 0))).toEqual({
      ...choices,
      aalt: 0,
    })
  })

  it("only accepts alternate indices that the shipped font contains", () => {
    expect(parseExtra('"aalt" 4')).toBeUndefined()
    expect(parseExtra('"mark" 2')).toBeUndefined()
    expect(parseExtra('"aalt" 1, "aalt" 2')).toEqual({ aalt: 2 })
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
