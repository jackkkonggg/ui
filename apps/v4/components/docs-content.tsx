import { readFile } from "node:fs/promises"
import { join } from "node:path"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight"
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight"
import { ComponentPreview } from "@/components/component-preview"
import { ComponentPreviewTabs } from "@/components/component-preview-tabs"
import { DocsCode } from "@/components/docs-content-code"
import api from "@/components/docs-content-api.json"
import { cli, componentGroups, registryBase, sectionId, sourceBase, type CatalogItem } from "@/lib/vega-docs"
import catalog from "@/vega/catalog.json"
import { AppearanceControl } from "@/vega/ui/appearance-control"

type Section = {
  title: string
  text: string
  code?: string
  language?: string
  links?: { title: string; href: string }[]
}

const introduction: Section[] = [
  { title: "Getting started", text: "Start with a React 19 application. The installation guide connects the shadcn CLI to Vega, and the component catalog shows what you can add.", links: [{ title: "Installation", href: "/docs/installation" }, { title: "Browse components", href: "/docs/components" }] },
  { title: "Component source", text: "Each install copies the React entry and its CSS into your UI directory. Vega supplies the dark palette, type, sizing and Phosphor icons. ui-sdk handles keyboard navigation, focus, and component state.", links: [{ title: "Explore the source", href: sourceBase }, { title: "Customize the theme", href: "/docs/theming" }] },
  { title: "Monitoring workspace", text: "Explore service health, filter logs, inspect a trace, and import a snapshot in a working application built from Vega components.", links: [{ title: "Open monitoring", href: "/monitoring" }] },
]

const installation: Section[] = [
  { title: "Initialize a project", text: "In a React 19 Next.js or Vite application with TypeScript, Tailwind v4, and a UI import alias, initialize shadcn with the Vega base. The base configures the public registry and Phosphor icons.", code: `${cli} init ${registryBase}/vega-base.json`, language: "bash" },
  { title: "Use an existing configuration", text: "If your project already has components.json, merge the settings below into that file. Keep your existing aliases. Projects using plain CSS can also configure the registry manually.", code: JSON.stringify({ iconLibrary: "phosphor", registries: { "@vega": registryBase + "/{name}.json" } }, null, 2), language: "json" },
  { title: "Add a component", text: "Run add from your project root. The CLI installs the component, the shared theme, and the dependencies it needs. Import the component from the UI directory configured in components.json.", code: `${cli} add @vega/button`, language: "bash", links: [{ title: "Use Button", href: "/docs/components/button" }] },
]

const theming: Section[] = [
  { title: "Border radius", text: "Vega starts with square corners. Set the default in your application stylesheet after the foundation import. Buttons, fields, cards and menus read the same token. Joined control edges stay flush.", code: ":root {\n  --vega-dimension-radius: 8px;\n}", language: "css" },
  { title: "Appearance control", text: "Open Appearance to try a radius in pixels. The number input updates this site immediately and remembers the value on your device. To add it to an app, install the appearance item and render its control inside RadiusProvider.", code: `${cli} add @vega/appearance`, language: "bash" },
  { title: "Colors", text: "Use semantic tokens to keep backgrounds, surfaces, borders, and text consistent. The same tokens are available inside component styles and your own CSS.", code: ".panel {\n  color: var(--vega-color-foreground);\n  background: var(--vega-color-card);\n  border: 1px solid var(--vega-color-border);\n}", language: "css" },
  { title: "Typography", text: "Set --font-sans to your application typeface. For the DM Sans used here, install the font item and import the stylesheet from your configured UI directory.", code: `${cli} add @vega/font-dm-sans`, language: "bash" },
]

function InlineCode({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith("`") ? <code key={index}>{part.slice(1, -1)}</code> : part
  )
}

function Heading({ title }: { title: string }) {
  return <h2 className="docs-section-title" id={sectionId(title)} tabIndex={-1}>{title}</h2>
}

function ResourceLink({ title, href }: { title: string; href: string }) {
  if (href.startsWith("https://")) {
    return <a className="docs-resource-link" href={href}>{title}<ArrowUpRight aria-hidden /></a>
  }
  return <Link className="docs-resource-link" href={href} prefetch={false}>{title}<ArrowRight aria-hidden /></Link>
}

const appearanceSnippet = 'import { AppearanceControl } from "@/components/ui/appearance-control"\nimport { RadiusProvider } from "@/components/ui/radius-preference"\n\nexport function App() {\n  return (\n    <RadiusProvider>\n      <AppearanceControl />\n    </RadiusProvider>\n  )\n}'

function guideSections(path: string) {
  if (path === "installation") return installation
  if (path === "theming") return theming
  return introduction
}

function Guide({ sections }: { sections: Section[] }) {
  return sections.map((section) => (
    <section className="docs-section" key={section.title}>
      <Heading title={section.title} />
      <p>{section.text}</p>
      {section.title === "Appearance control" && (
        <div className="docs-appearance-demo"><span>Appearance</span><AppearanceControl /></div>
      )}
      {section.code && <DocsCode value={section.code} language={section.language} label={section.language === "bash" ? "Terminal" : section.language === "json" ? "components.json" : "globals.css"} />}
      {section.title === "Appearance control" && <DocsCode value={appearanceSnippet} label="App.tsx" />}
      {section.title === "Typography" && <DocsCode value={'import "@/components/ui/vega/fonts.css"'} />}
      {section.links && <div className="docs-resource-links">{section.links.map((link) => <ResourceLink key={link.href} {...link} />)}</div>}
    </section>
  ))
}

function ComponentIndex() {
  return componentGroups.map((group) => (
    <section className="docs-section" key={group}>
      <Heading title={group} />
      <div className="docs-component-index">{catalog.filter((item) => item.group === group).map((item) => (
        <ResourceLink title={item.title} key={item.slug} href={`/docs/components/${item.slug}`} />
      ))}</div>
    </section>
  ))
}

function publicEntry(slug: string) {
  return `${sourceBase}/ui/${slug}.${slug === "dialog" || slug === "slider" ? "tsx" : "ts"}`
}

type ApiTable = { columns: string[]; rows: string[][] }
const apiTables: Record<string, ApiTable | undefined> = api

function ComponentApi({ item }: { item: CatalogItem }) {
  const table = apiTables[item.slug]
  return (
    <section className="docs-section">
      <Heading title="API reference" />
      {table && <div className="docs-api-scroll" tabIndex={0} aria-label={`${item.title} API`}>
        <table><thead><tr>{table.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>{table.rows.map((row, i) => <tr key={i}>{row.map((cell, col) => <td key={col}><InlineCode text={cell || "—"} /></td>)}</tr>)}</tbody>
        </table>
      </div>}
      <div className="docs-resource-links">
        <ResourceLink title="Component source" href={publicEntry(item.slug)} />
        <ResourceLink title="Registry item" href={`${registryBase}/${item.slug}.json`} />
      </div>
    </section>
  )
}

function installedSource(source: string) {
  return source.replaceAll("../ui/", "@/components/ui/").replaceAll("@/vega/ui/", "@/components/ui/").trimEnd()
}

function markdownSection(title: string, body: string) {
  return `## ${title}\n\n${body}`
}
function fence(code: string, language = "tsx") {
  return `\`\`\`${language}\n${code}\n\`\`\``
}

export async function getDocsContent(path: string, item?: CatalogItem): Promise<{ content: ReactNode; markdown: string }> {
  if (item) {
    const { title, slug } = item
    const source = installedSource(await readFile(join(process.cwd(), "vega/examples", `${slug}.tsx`), "utf8"))
    const isButton = slug === "button"
    const previewSource = isButton
      ? installedSource(await readFile(join(process.cwd(), "components/docs-content-button-example.tsx"), "utf8"))
      : source
    const add = `${cli} add @vega/${item.slug}`
    function example(simple: boolean, code: string) {
      return <ComponentPreviewTabs
        title={title}
        component={<ComponentPreview name={slug} simple={simple} />}
        source={<DocsCode value={code} label={`${slug}-demo.tsx`} />}
      />
    }
    const content = <>
      <section className="docs-preview-section" id="preview" aria-label="Preview" tabIndex={-1}>{example(isButton, previewSource)}</section>
      <section className="docs-section"><Heading title="Installation" />
        <p>Configure the <Link href="/docs/installation">Vega registry</Link> in your project, then run this command.</p>
        <DocsCode value={add} language="bash" label="pnpm" />
      </section>
      <section className="docs-section"><Heading title="Usage" />
        <DocsCode value={item.usage} />
        {!isButton && item.extraCommands && <><p>The full preview uses these additional dependencies.</p><DocsCode value={item.extraCommands} language="bash" label="pnpm" /></>}
      </section>
      {isButton && <section className="docs-section"><Heading title="Examples" />
        <h3>Variants and sizes</h3>
        {example(false, source)}
        {item.extraCommands && <><p>Install the icon swap used by the download button in this example.</p><DocsCode value={item.extraCommands} language="bash" label="pnpm" /></>}
      </section>}
      <ComponentApi item={item} />
    </>
    const table = apiTables[item.slug]
    const apiMarkdown = table ? ["| " + table.columns.join(" | ") + " |", "| " + table.columns.map(() => "---").join(" | ") + " |", ...table.rows.map((row) => "| " + row.join(" | ") + " |")].join("\n") + "\n\n" : ""
    const markdown = [
      markdownSection("Installation", fence(add, "sh")),
      markdownSection("Usage", fence(item.usage)),
      markdownSection("Example", [item.extraCommands && fence(item.extraCommands, "sh"), fence(source)].filter(Boolean).join("\n\n")),
      markdownSection("API reference", apiMarkdown + publicEntry(item.slug)),
    ].join("\n\n")
    return { content, markdown }
  }
  if (path === "components") {
    const markdown = componentGroups.map((group) => markdownSection(group, catalog.filter((item) => item.group === group).map((item) => `- [${item.title}](/docs/components/${item.slug})`).join("\n"))).join("\n\n")
    return { content: <ComponentIndex />, markdown }
  }
  const sections = guideSections(path)
  const markdown = sections.map((section) => markdownSection(section.title, [
    section.text, section.code && fence(section.code, section.language),
    section.title === "Appearance control" && fence(appearanceSnippet),
    section.title === "Typography" && fence('import "@/components/ui/vega/fonts.css"'),
    section.links?.map(({ title, href }) => `[${title}](${href})`).join("\n"),
  ].filter(Boolean).join("\n\n"))).join("\n\n")
  return { content: <Guide sections={sections} />, markdown }
}
