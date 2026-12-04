import dedent from "dedent"
import {
  registryItemFileSchema,
  registryItemSchema,
  type RegistryItem,
} from "shadcn/schema"

import { readFileFromRoot } from "@/lib/read-file"
import { Index } from "@/registry/__index__"
import {
  buildRegistryBase,
  getBodyFont,
  getCssLayerStatements,
  getHeadingFont,
  getInheritedHeadingFontValue,
  VEGA_REGISTRIES,
  type DesignSystemConfig,
} from "@/registry/config"
import { getItemsForBase } from "@/app/(app)/(create)/lib/api"

function buildThemeInline(fontHeadingValue: string) {
  return `--font-sans: var(--font-sans);
  --font-heading: ${fontHeadingValue};
  --font-mono: var(--font-mono);
  --font-serif: var(--font-serif);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
  --radius-xs: calc(var(--radius) * 0.4);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);`
}

// Static file — parsed once at module level.
const themeProviderFile = registryItemFileSchema.parse({
  path: "components/theme-provider.tsx",
  type: "registry:component",
  target: "components/theme-provider.tsx",
  content: dedent`
    "use client"

    import * as React from "react"
    import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

    function ThemeProvider({
      children,
      ...props
    }: React.ComponentProps<typeof NextThemesProvider>) {
      return (
        <NextThemesProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
          {...props}
        >
          <ThemeHotkey />
          {children}
        </NextThemesProvider>
      )
    }

    function isTypingTarget(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) {
        return false
      }

      return (
        target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
      )
    }

    function ThemeHotkey() {
      const { resolvedTheme, setTheme } = useTheme()

      React.useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
          if (event.defaultPrevented || event.repeat) {
            return
          }

          if (event.metaKey || event.ctrlKey || event.altKey) {
            return
          }

          if (event.key.toLowerCase() !== "d") {
            return
          }

          if (isTypingTarget(event.target)) {
            return
          }

          setTheme(resolvedTheme === "dark" ? "light" : "dark")
        }

        window.addEventListener("keydown", onKeyDown)

        return () => {
          window.removeEventListener("keydown", onKeyDown)
        }
      }, [resolvedTheme, setTheme])

      return null
    }

    export { ThemeProvider }
  `,
})

const ALIASES = {
  components: "@/components",
  utils: "@/lib/utils",
  ui: "@/components/ui",
  lib: "@/lib",
  hooks: "@/hooks",
} as const

function getStyle(designSystemConfig: DesignSystemConfig) {
  return `${designSystemConfig.base}-${designSystemConfig.style}`
}

export async function buildV0Payload(designSystemConfig: DesignSystemConfig) {
  if (designSystemConfig.item) {
    const allowedItems = await getItemsForBase(designSystemConfig.base)
    const isAllowed = allowedItems.some(
      (allowed) => allowed?.name === designSystemConfig.item
    )
    if (!isAllowed) {
      throw new Error(`Unknown item: "${designSystemConfig.item}".`)
    }
  }

  const registryBase = buildRegistryBase(designSystemConfig)
  const normalizedFontHeading =
    designSystemConfig.fontHeading === designSystemConfig.font
      ? "inherit"
      : designSystemConfig.fontHeading

  const globalsCss = buildGlobalsCss(
    registryBase,
    designSystemConfig.font,
    normalizedFontHeading
  )
  const layoutFile = buildLayoutFile(designSystemConfig, normalizedFontHeading)
  const catalog = await buildComponentFiles(
    designSystemConfig,
    registryBase.registryDependencies
  )

  const versions: Record<string, string> = {}
  for (const dependency of [
    ...(registryBase.dependencies ?? []),
    ...catalog.dependencies,
    "next-themes",
  ]) {
    const split = dependency.lastIndexOf("@")
    const name = split > 0 ? dependency.slice(0, split) : dependency
    const version = split > 0 ? dependency.slice(split + 1) : ""
    if (!versions[name] || versions[name] === "latest") versions[name] = version
  }
  const dependencies = Object.entries(versions).map(([name, version]) =>
    version ? `${name}@${version}` : name
  )
  const componentsJson = buildComponentsJson(designSystemConfig)
  const packageJson = buildPackageJson(dependencies)

  return registryItemSchema.parse({
    name: designSystemConfig.item ?? "open-in-v0",
    type: "registry:item",
    dependencies,
    files: [
      globalsCss,
      layoutFile,
      themeProviderFile,
      componentsJson,
      packageJson,
      ...catalog.files,
    ],
  })
}

function buildGlobalsCss(
  registryBase: RegistryItem,
  font: DesignSystemConfig["font"],
  fontHeading: DesignSystemConfig["fontHeading"]
) {
  const lightVars = Object.entries(registryBase.cssVars?.light ?? {})
    .map(([key, value]) => `  --${key}: ${value};`)
    .join("\n")

  const darkVars = Object.entries(registryBase.cssVars?.dark ?? {})
    .map(([key, value]) => `  --${key}: ${value};`)
    .join("\n")

  const content = dedent`@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

  @custom-variant dark (&:is(.dark *));

  @theme inline {
  ${buildThemeInline(
    fontHeading === "inherit"
      ? getInheritedHeadingFontValue(font)
      : "var(--font-heading)"
  )}
  }

:root {
  ${lightVars}
}

.dark {
  ${darkVars}
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
  `

  const layerStatements = getCssLayerStatements(registryBase.css)

  return registryItemFileSchema.parse({
    path: "app/globals.css",
    type: "registry:file",
    target: "app/globals.css",
    content: layerStatements.length
      ? `${layerStatements.join("\n")}\n\n${content}`
      : content,
  })
}

function buildComponentsJson(designSystemConfig: DesignSystemConfig) {
  const content = JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema.json",
      style: getStyle(designSystemConfig),
      rsc: true,
      tsx: true,
      tailwind: {
        config: "",
        css: "app/globals.css",
        baseColor: designSystemConfig.baseColor,
        cssVariables: true,
        prefix: "",
      },
      aliases: ALIASES,
      iconLibrary: designSystemConfig.iconLibrary,
      registries: VEGA_REGISTRIES,
    },
    null,
    2
  )

  return registryItemFileSchema.parse({
    path: "components.json",
    type: "registry:file",
    target: "components.json",
    content,
  })
}

function buildPackageJson(dependencies: string[]) {
  // Base package.json matching templates/next-app/package.json + component peer deps.
  const baseDependencies: Record<string, string> = {
    next: "16.1.6",
    "next-themes": "^0.4.6",
    react: "^19.2.4",
    "react-dom": "^19.2.4",
    // Utility deps.
    "class-variance-authority": "^0.7.1",
    cn: "^0.2.4",
    // The registry items supply their own dependencies.
  }

  // Merge dynamic dependencies.
  for (const dep of dependencies) {
    const atIndex = dep.lastIndexOf("@")
    if (atIndex > 0) {
      // Has version: e.g. "shadcn@latest".
      baseDependencies[dep.slice(0, atIndex)] = dep.slice(atIndex + 1)
    } else {
      baseDependencies[dep] ??= "latest"
    }
  }

  const content = JSON.stringify(
    {
      name: "next-app",
      version: "0.0.1",
      type: "module",
      private: true,
      scripts: {
        dev: "next dev --turbopack",
        build: "next build",
        start: "next start",
        lint: "eslint",
        format: 'prettier --write "**/*.{ts,tsx}"',
        typecheck: "tsc --noEmit",
      },
      dependencies: baseDependencies,
      devDependencies: {
        "@eslint/eslintrc": "^3",
        "@tailwindcss/postcss": "^4.1.18",
        "@types/node": "^25.1.0",
        "@types/react": "^19.2.10",
        "@types/react-dom": "^19.2.3",
        eslint: "^9.39.2",
        "eslint-config-next": "16.1.6",
        prettier: "^3.8.1",
        "prettier-plugin-tailwindcss": "^0.7.2",
        postcss: "^8",
        tailwindcss: "^4.1.18",
        "tw-animate-css": "^1.3.4",
        typescript: "^5.9.3",
      },
    },
    null,
    2
  )

  return registryItemFileSchema.parse({
    path: "package.json",
    type: "registry:file",
    target: "package.json",
    content,
  })
}

function buildLayoutFile(
  designSystemConfig: DesignSystemConfig,
  fontHeading: DesignSystemConfig["fontHeading"]
) {
  const font = getBodyFont(designSystemConfig.font)
  if (!font) {
    throw new Error(`Font "${designSystemConfig.font}" not found`)
  }

  const headingFont =
    fontHeading === "inherit" ? undefined : getHeadingFont(fontHeading)

  // Derive const name from the font's CSS variable (e.g. --font-sans → fontSans).
  const constName = font.font.variable
    .replace(/^--/, "")
    .replace(/-./g, (m) => m[1].toUpperCase())
  const headingConstName = "fontHeading"

  // Add font-serif or font-mono class to body when needed. Sans is the default.
  const fontClass =
    font.font.variable === "--font-serif"
      ? "font-serif"
      : font.font.variable === "--font-mono"
        ? "font-mono"
        : ""

  const bodyClassName = `antialiased ${fontClass || "font-sans"}`
  const imports = headingFont
    ? Array.from(new Set([font.font.import, headingFont.font.import])).join(
        ", "
      )
    : font.font.import
  const headingDeclaration = headingFont
    ? `\nconst ${headingConstName} = ${headingFont.font.import}({subsets:['latin'],variable:'${headingFont.font.variable}'});\n`
    : ""
  const htmlClassName = headingFont
    ? `{${constName}.variable + " " + ${headingConstName}.variable}`
    : `{${constName}.variable}`

  const content = dedent`
    import type { Metadata } from "next";
    import { ${imports} } from "next/font/google";
    import "./globals.css";
    import { ThemeProvider } from "@/components/theme-provider";

    const ${constName} = ${font.font.import}({subsets:['latin'],variable:'${font.font.variable}'});
    ${headingDeclaration}

    export const metadata: Metadata = {
      title: "Create Next App",
      description: "Generated by create next app",
    };

    export default function RootLayout({
      children,
    }: Readonly<{
      children: React.ReactNode;
    }>) {
      return (
        <html lang="en" suppressHydrationWarning className=${htmlClassName}>
          <body
            className="${bodyClassName}"
          >
            <ThemeProvider>{children}</ThemeProvider>
          </body>
        </html>
      );
    }
  `

  return registryItemFileSchema.parse({
    path: "app/layout.tsx",
    type: "registry:page",
    target: "app/layout.tsx",
    content,
  })
}

async function buildComponentFiles(
  config: DesignSystemConfig,
  registryDependencies: string[]
) {
  const index = Index[getStyle(config)]
  const selected = config.item ?? "demo"
  const names = new Set(
    Object.values(index)
      .filter((item) => item.type === "registry:ui")
      .map((item) => item.name)
  )
  const dependencies = new Set<string>()
  const files = new Map<string, NonNullable<RegistryItem["files"]>[number]>()
  for (const dependency of registryDependencies) {
    names.add(dependency.replace(/^@vega\//, ""))
  }
  names.add(selected)
  let pageImport: string | undefined

  for (const name of names) {
    const item = registryItemSchema.parse(
      JSON.parse(await readFileFromRoot(`public/r/vega/${name}.json`))
    )
    for (const dependency of item.registryDependencies ?? []) {
      if (dependency.startsWith("@vega/")) names.add(dependency.slice(6))
    }
    for (const dependency of item.dependencies ?? [])
      dependencies.add(dependency)
    for (const [i, file] of (item.files ?? []).entries()) {
      if (!file.content || !file.target) continue
      const target = file.target.replace(
        /^@(ui|components|hooks|lib)\//,
        (_, alias: keyof typeof ALIASES) => ALIASES[alias].slice(2) + "/"
      )
      const content = file.content.replaceAll("cn-font-heading", "font-heading")
      files.set(target, { ...file, target, content })
      if (name === selected && i === 0) {
        const module = `@/${target.replace(/\.tsx?$/, "")}`
        if (/export default /.test(content))
          pageImport = `import Preview from "${module}"`
        else {
          const component = content.match(
            /export (?:async )?function ([A-Z]\w*)/
          )?.[1]
          if (component)
            pageImport = `import { ${component} as Preview } from "${module}"`
        }
      }
    }
  }
  if (pageImport && !files.has("app/page.tsx")) {
    files.set("app/page.tsx", {
      type: "registry:page",
      path: "app/page.tsx",
      target: "app/page.tsx",
      content: `${pageImport}\n\nexport default function Page() {\n  return <Preview />\n}\n`,
    })
  }
  return { files: [...files.values()], dependencies: [...dependencies] }
}
