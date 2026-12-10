import { decodePreset } from "shadcn/preset"
import { describe, expect, it } from "vitest"

import { DEFAULT_CONFIG } from "@/registry/config"

import {
  buildPresetUrlUpdate,
  DEFAULT_PRESET_CODE,
  loadDesignSystemSearchParams,
  resolvePresetParams,
} from "./search-params"

describe("DEFAULT_PRESET_CODE", () => {
  it("decodes to the default config", () => {
    const decoded = decodePreset(DEFAULT_PRESET_CODE)

    expect(decoded?.style).toBe(DEFAULT_CONFIG.style)
    expect(decoded?.iconLibrary).toBe("phosphor")
    expect(decoded?.theme).toBe(DEFAULT_CONFIG.theme)
    expect(decoded?.font).toBe(DEFAULT_CONFIG.font)
  })
})

describe("buildPresetUrlUpdate", () => {
  it("encodes design system params into preset and clears individual keys", () => {
    const update = buildPresetUrlUpdate({
      ...DEFAULT_CONFIG,
      siteFont: false,
      preset: "b0",
      template: "next",
      item: "preview-02",
      size: 100,
      custom: false,
    })

    expect(update.preset).toBeTypeOf("string")
    expect(update.style).toBeNull()
    expect(update.theme).toBeNull()
    expect(update.baseColor).toBeNull()
  })

  it("preserves template when syncing preset from ?template=start", () => {
    const update = buildPresetUrlUpdate({
      ...DEFAULT_CONFIG,
      siteFont: false,
      preset: "b0",
      template: "start",
      item: "preview-02",
      size: 100,
      custom: false,
    })

    expect(update.template).toBe("start")
    expect(update.preset).toBeTypeOf("string")
  })

  it("applies non-design-system updates from resolvedUpdates", () => {
    const update = buildPresetUrlUpdate(
      {
        ...DEFAULT_CONFIG,
        siteFont: false,
        preset: "b0",
        template: "next",
        item: "preview-02",
        size: 100,
        custom: false,
      },
      { template: "vite" }
    )

    expect(update.template).toBe("vite")
  })
})

describe("Create font preferences", () => {
  it("starts with Onest and shares it in the preset", () => {
    const url = new URLSearchParams()
    const config = resolvePresetParams(loadDesignSystemSearchParams(url), url)
    expect(config.font).toBe("onest")
    expect(decodePreset(config.preset)?.font).toBe("onest")
  })

  it("honors explicit editor and shared preset fonts", () => {
    const explicit = new URLSearchParams({ font: "lato" })
    const edited = resolvePresetParams(
      loadDesignSystemSearchParams(explicit),
      explicit
    )
    expect(edited.font).toBe("lato")
    const shared = new URLSearchParams({ preset: edited.preset })
    expect(
      resolvePresetParams(loadDesignSystemSearchParams(shared), shared).font
    ).toBe("lato")
  })
})

it("keeps a radius-only edit following the site font across loads", () => {
  const initialUrl = new URLSearchParams()
  const initial = resolvePresetParams(
    loadDesignSystemSearchParams(initialUrl),
    initialUrl
  )
  const update = buildPresetUrlUpdate(
    { ...initial, radius: "large" },
    { radius: "large" }
  )
  const nextUrl = new URLSearchParams({
    preset: String(update.preset),
    siteFont: String(update.siteFont),
  })
  const next = resolvePresetParams(
    loadDesignSystemSearchParams(nextUrl),
    nextUrl
  )
  expect(next.font).toBe("onest")
  expect(next.radius).toBe("large")
})
