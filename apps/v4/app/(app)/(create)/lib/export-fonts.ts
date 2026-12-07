import {
  getBodyFont,
  getHeadingFont,
  type DesignSystemConfig,
} from "@/registry/config"

export function getExportFonts(config: DesignSystemConfig) {
  const body = getBodyFont(config.font)
  if (!body) throw new Error(`Unknown font: ${config.font}`)

  const heading =
    config.fontHeading === "inherit" || config.fontHeading === config.font
      ? undefined
      : getHeadingFont(config.fontHeading)
  const mono =
    body.font.variable === "--font-mono"
      ? undefined
      : getBodyFont("ibm-plex-mono")
  const items = [body, heading, mono].filter((item) => item !== undefined)
  const fontImports = [...new Set(items.map(({ font }) => font.import))]
  const declarations = items.map(({ font }) => {
    const identifier = font.variable
      .replace(/^--/, "")
      .replace(/-(.)/g, (_, letter: string) => letter.toUpperCase())
    const options = {
      subsets: font.subsets,
      ...(font.weight && { weight: font.weight }),
      variable: font.variable,
    }
    return {
      identifier,
      code: `const ${identifier} = ${font.import}(${JSON.stringify(options)})`,
    }
  })

  return {
    items,
    bodyClass: body.font.variable.slice(2),
    imports: fontImports.join(", "),
    declarations: declarations.map(({ code }) => code).join("\n"),
    className: declarations
      .map(({ identifier }) => identifier + ".variable")
      .join(' + " " + '),
  }
}
