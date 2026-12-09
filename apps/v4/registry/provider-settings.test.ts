import { describe, expect, it } from "vitest"

import {
  editProviderSetting,
  initialSettings,
  readProviderSettings,
} from "./bases/ui-sdk/blocks/settings-01/provider-settings"

describe("provider settings", () => {
  it("uses the same trimmed values for confirmation and storage", () => {
    expect(
      readProviderSettings({ providerName: "  Cinema  ", language: "fr" })
    ).toEqual({
      providerName: "Cinema",
      language: "fr",
    })
    expect(readProviderSettings(initialSettings)).toEqual(initialSettings)
  })

  it("accepts changes from another tab after an edit is undone", () => {
    let edits = editProviderSetting(initialSettings, {}, "providerName", "Temp")
    edits = editProviderSetting(initialSettings, edits, "language", "ja")
    edits = editProviderSetting(initialSettings, edits, "providerName", "Vega")
    const updated = { providerName: "Cinema", language: "fr" } as const
    expect({ ...updated, ...edits }).toEqual({
      providerName: "Cinema",
      language: "ja",
    })
    edits = editProviderSetting(updated, edits, "language", "fr")
    expect(edits).toEqual({})
  })

  it("rejects a blank draft, malformed saved data, and unknown languages", () => {
    for (const value of [
      null,
      "old value",
      { providerName: "   ", language: "en" },
      { providerName: "Cinema" },
      { providerName: 7, language: "en" },
      { providerName: "Cinema", language: "removed" },
    ]) {
      expect(readProviderSettings(value)).toBeNull()
    }
  })
})
