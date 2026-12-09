import assert from "node:assert/strict"
import { readFile, writeFile } from "node:fs/promises"

const app = new URL("../", import.meta.url)
const text = (path) => readFile(new URL(path, app), "utf8")
const encoded = (path) => readFile(new URL(path, app), "base64")
const origin = process.argv[2] ?? "http://localhost:3000"
const response = await fetch(new URL("/v2-plan.html", origin))
assert.ok(response.ok, `Could not load the plan from ${origin}`)

const page = await response.text()
const article = page.match(/<article class="vega-plan"[\s\S]*?<\/article>/)?.[0]
assert.ok(
  article,
  "The running docs must serve the Markdown edition of the plan"
)

const md = await text("public/roadmap/vega-v2.md")
const steps = [...md.matchAll(/^(\d+)\. \*\*/gm)].map((match) => match[1])
const renderedSteps = [...article.matchAll(/<details id="step-(\d+)"/g)].map(
  (match) => match[1]
)
assert.deepEqual(
  renderedSteps,
  steps,
  "Refresh the docs before exporting the plan"
)

const [theme, layout, onest, mono, onestLicense, monoLicense] =
  await Promise.all([
    text("registry/styles/vega-theme.css"),
    text("app/(app)/v2-plan.html/plan.css"),
    encoded("public/fonts/Onest.woff2"),
    encoded("public/fonts/IBMPlexMono-500.woff2"),
    text("public/fonts/Onest-OFL.txt"),
    text("public/fonts/IBMPlexMono-OFL.txt"),
  ])
const portable = article
  .replace(/<nav aria-label="Vega documentation">[\s\S]*?<\/nav>/, "")
  .replace(
    'href="/roadmap/vega-v2.md" download=""',
    `href="data:text/markdown;charset=utf-8;base64,${Buffer.from(md).toString("base64")}" download="vega-v2.md"`
  )

const html = `<!doctype html>
<html class="dark" lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vega design system v2 · Implementation plan</title>
<style>
/* ${onestLicense.replace(/[ \t\r]+$/gm, "")} */
/* ${monoLicense.replace(/[ \t\r]+$/gm, "")} */
@font-face { font-family: Onest; src: url(data:font/woff2;base64,${onest}) format("woff2"); font-weight: 100 900; font-display: swap; }
@font-face { font-family: "IBM Plex Mono"; src: url(data:font/woff2;base64,${mono}) format("woff2"); font-weight: 500; font-display: swap; }
${theme}
:root { --font-sans: Onest, system-ui, sans-serif; --font-mono: "IBM Plex Mono", monospace; }
*, *::before, *::after { box-sizing: border-box; }
${layout}
.plan-links [data-slot="button"] { display: inline-flex; align-items: center; gap: .375rem; border: 1px solid var(--input); border-radius: calc(var(--radius) * .8); color: var(--foreground); padding: .4rem .75rem; text-decoration: none; font-size: .8rem; font-weight: 500; }
.plan-links [data-slot="button"]:hover { background: var(--accent); border-color: var(--ring); }
</style>
<style id="document-canvas">
html { color-scheme: dark; background: var(--background); }
body { margin: 0 auto; max-width: 58rem; padding: clamp(1rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem); }
</style>
</head>
<body>${portable}</body>
</html>
`
await writeFile(new URL("public/roadmap/vega-v2.html", app), html)
console.log(`Exported ${steps.length} steps to public/roadmap/vega-v2.html`)
