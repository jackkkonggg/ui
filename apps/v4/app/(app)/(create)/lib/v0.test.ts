import { dependencies } from "@/package.json"
import { describe, expect, it, vi } from "vitest"

import { DEFAULT_CONFIG } from "@/registry/config"
import { buildInstructions } from "@/app/(app)/(create)/lib/build-instructions"
import { buildV0Payload } from "@/app/(app)/(create)/lib/v0"

vi.mock("@/lib/read-file", async () => {
  const { readFile } = await import("node:fs/promises")
  return {
    readFileFromRoot: (relativePath: string) =>
      readFile(
        new URL(`../../../../${relativePath}`, import.meta.url),
        "utf-8"
      ),
  }
})

vi.mock("@/registry/__index__", () => ({
  Index: { "ui-sdk-vega": { card: { name: "card", type: "registry:ui" } } },
}))

vi.mock("@/app/(app)/(create)/lib/api", () => ({
  getItemsForBase: vi.fn(async () => [
    { name: "preview-02", type: "registry:block" },
  ]),
}))

describe("buildV0Payload", () => {
  it("exports the selected body font and the default mono face with its weights", async () => {
    const config = { ...DEFAULT_CONFIG, item: undefined }
    const payload = await buildV0Payload(config)
    const layout = payload.files?.find(
      (file) => file.target === "app/layout.tsx"
    )
    const instructions = buildInstructions(config)
    for (const output of [layout?.content, instructions]) {
      expect(output).toContain("Onest, IBM_Plex_Mono")
      expect(output).toContain('["400","500","600","700"]')
      expect(output).toContain('fontSans.variable + " " + fontMono.variable')
    }

    expect(instructions).toContain(
      '@import "@fontsource/ibm-plex-mono/600.css"'
    )
    const custom = buildInstructions({ ...config, font: "jetbrains-mono" })
    expect(custom).toContain("JetBrains_Mono")
    expect(custom).not.toContain("IBM_Plex_Mono")
  })

  it("rewrites cn-font-heading to font-heading when heading inherits the body font", async () => {
    const payload = await buildV0Payload({
      ...DEFAULT_CONFIG,
      item: undefined,
      fontHeading: "inherit",
    })

    const cardFile = payload.files?.find(
      (file) => file.target === "components/ui/card.tsx"
    )

    expect(cardFile?.content).toContain("font-heading")
    expect(cardFile?.content).not.toContain("cn-font-heading")
  })

  it("rewrites cn-font-heading to font-heading when a distinct heading font is selected", async () => {
    const payload = await buildV0Payload({
      ...DEFAULT_CONFIG,
      item: undefined,
      fontHeading: "playfair-display",
    })

    const cardFile = payload.files?.find(
      (file) => file.target === "components/ui/card.tsx"
    )

    expect(cardFile?.content).toContain("font-heading")
    expect(cardFile?.content).not.toContain("cn-font-heading")
  })

  it("rejects an item that is not in the base's allowed set", async () => {
    await expect(
      buildV0Payload({
        ...DEFAULT_CONFIG,
        item: "../../evil",
      })
    ).rejects.toThrow(/Unknown item/)
  })

  it("includes the files and dependencies of a multi-file block", async () => {
    const payload = await buildV0Payload({
      ...DEFAULT_CONFIG,
      item: "preview-02",
    })
    expect(
      payload.files?.some((file) => file.target?.includes("preview-02/cards/"))
    ).toBe(true)
    expect(payload.dependencies).toContainEqual(
      expect.stringMatching(/^react-qr-code@/)
    )
    const version = dependencies["@ui-sdk/react"]
    expect(payload.dependencies).toContain(`@ui-sdk/react@${version}`)
    const manifest = payload.files?.find(
      (file) => file.target === "package.json"
    )
    const project = JSON.parse(manifest!.content!)
    expect(project.dependencies["@ui-sdk/react"]).toBe(version)
    expect(project.scripts.lint).toBe("oxlint")
    expect(project.scripts.format).toMatch(/^oxfmt --write /)
    expect(project.devDependencies).toMatchObject({
      oxlint: expect.any(String),
      oxfmt: expect.any(String),
    })
  })
})
