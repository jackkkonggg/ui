import { build } from "esbuild"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { chromium, webkit, firefox } from "playwright"
const root = path.resolve(process.argv[2])
const dir = path.join(root, "consumer")
fs.mkdirSync(dir)
const deps = {}
for (const side of ["before", "after"]) {
  const ui = path.join(dir, side, "components/ui")
  fs.mkdirSync(ui, { recursive: true })
  for (const name of ["carousel", "button", "field", "label", "separator"]) {
    const item = JSON.parse(
      fs.readFileSync(
        path.join(root, side, "apps/v4/public/r/vega", name + ".json")
      )
    )
    for (const str of item.dependencies) {
      const split = str.lastIndexOf("@")
      deps[str.slice(0, split)] = str.slice(split + 1)
    }
    for (const file of item.files)
      fs.writeFileSync(path.join(ui, path.basename(file.path)), file.content)
  }
}
fs.writeFileSync(
  path.join(dir, "package.json"),
  JSON.stringify({
    private: true,
    dependencies: { ...deps, react: "19.2.3", "react-dom": "19.2.3" },
  })
)
const { execFileSync } = await import("node:child_process")
execFileSync(
  "npm",
  ["install", "--ignore-scripts", "--no-fund", "--no-audit"],
  { cwd: dir, stdio: "inherit" }
)
for (const side of ["before", "after"]) {
  const cwd = path.join(dir, side)
  await build({
    absWorkingDir: cwd,
    alias: { "@": cwd },
    bundle: true,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    outfile: "app.js",
    stdin: {
      resolveDir: cwd,
      loader: "tsx",
      contents: `
 import {createRoot} from "react-dom/client"
 import {Carousel,CarouselContent,CarouselItem} from "@/components/ui/carousel"
 import {Field,FieldLabel} from "@/components/ui/field"
 function App(){
 return <>{[false,true,"false","true"].map((v,i)=><Field key={i} data-invalid={v}><FieldLabel htmlFor={"i"+i}>Email</FieldLabel><input id={"i"+i}/></Field>)}
 {[undefined,1,2,3].map((n,i)=><Carousel key={i} slidesPerView={n} aria-label={"Slides "+i}>
 <CarouselContent>{[0,1,2,3,4,5].map(j=><CarouselItem key={j} style={j===4?{flexBasis:"75%"}:j===5?()=>({flexBasis:"80%"}):undefined}>{j}</CarouselItem>)}</CarouselContent>
 </Carousel>)}</>
 }
 createRoot(document.querySelector("main")).render(<App/>)
 `,
    },
  })
}
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch()
  try {
    const results = []
    for (const side of ["before", "after"]) {
      const page = await browser.newPage()
      await page.setContent(
        "<style>main{width:600px}.flex{display:flex}.basis-full{flex-basis:100%}.shrink-0{flex-shrink:0}</style><main></main>"
      )
      await page.addScriptTag({ path: path.join(dir, side, "app.js") })
      await page.locator("label").first().click({ timeout: 4000 })
      const result = await page.evaluate(() => ({
        fields: [...document.querySelectorAll("[data-slot=field]")].map(
          (el) => el.dataset.invalid
        ),
        focus: document.activeElement.id,
        widths: [...document.querySelectorAll(".basis-full")].map(
          (el) => el.getBoundingClientRect().width
        ),
      }))
      results.push(result)
      console.log(engine.name(), side, JSON.stringify(result))
      assert.equal(result.focus, "i0")
      assert.deepEqual(result.fields, ["false", "true", "false", "true"])
      assert.equal(result.widths.length, 24)
      for (const [i, n] of [1, 1, 2, 3].entries()) {
        const size = side === "after" ? 600 / n : 600
        assert.deepEqual(result.widths.slice(6 * i, 6 * i + 6), [
          size,
          size,
          size,
          size,
          450,
          480,
        ])
      }
    }
    assert.deepEqual(
      results[0].widths.slice(0, 12),
      results[1].widths.slice(0, 12)
    )
  } finally {
    await browser.close()
  }
}
