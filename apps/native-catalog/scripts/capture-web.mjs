import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { resolve } from "node:path"

const { chromium } = createRequire(
  new URL("../../../packages/react/package.json", import.meta.url)
)("playwright")
const pages = JSON.parse(
  await readFile(new URL("../src/component-pages.json", import.meta.url))
)
const [output, origin, mobileWidth = "418"] = process.argv.slice(2)
if (!output || !origin)
  throw new Error(
    "Expected output directory, docs origin and optional mobile web viewport width in CSS pixels"
  )
const browser = await chromium.launch({ channel: "chrome" })
async function capture(platform, width, scale) {
  const dir = resolve(output, `web-${platform}`)
  await mkdir(dir, { recursive: true })
  const page = await browser.newPage({
    viewport: {
      width,
      height: platform === "ios" ? 874 : 1290,
    },
    deviceScaleFactor: scale,
    colorScheme: "dark",
    reducedMotion: "reduce",
    hasTouch: platform === "ios",
    isMobile: platform === "ios",
  })
  page.setDefaultTimeout(8000)
  const results = {}
  for (const { slug } of pages) {
    const path = resolve(dir, `${slug}.png`)
    await rm(path, { force: true })
    try {
      const response = await page.goto(
        new URL(`/docs/components/${slug}`, origin).href,
        { waitUntil: "domcontentloaded", timeout: 20000 }
      )
      if (!response.ok()) throw new Error(`HTTP ${response.status()}`)
      const stage =
        slug === "sidebar"
          ? page.locator('iframe[title="sidebar-demo"]')
          : page
              .locator(
                '[data-slot="component-preview"] [data-slot="preview"] > .preview:visible'
              )
              .first()
      await stage.waitFor()
      await stage.scrollIntoViewIfNeeded()
      if (slug === "sidebar")
        await stage
          .contentFrame()
          .locator('[data-slot="sidebar-wrapper"]')
          .waitFor()
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.allSettled(
          Array.from(document.images)
            .filter((i) => i.complete)
            .map((i) => i.decode())
        )
      })
      await page.waitForTimeout(350)
      if (!(await page.locator("html.dark").count()))
        throw new Error("Expected dark theme")
      results[slug] = await stage.evaluate((e) => ({
        width: e.clientWidth,
        height: e.clientHeight,
        padding: getComputedStyle(e).padding,
        text: e.innerText.slice(0, 250),
      }))
      await stage.screenshot({ path, animations: "disabled", caret: "hide" })
    } catch (error) {
      console.error(platform, slug, error.message.split("\n")[0])
      results[slug] = { error: error.message.split("\n")[0] }
      process.exitCode = 1
    }
  }
  await writeFile(
    resolve(dir, "manifest.json"),
    JSON.stringify({ width, scale, origin, results }, null, 2)
  )
  await page.close()
}
try {
  await Promise.all([
    capture("macos", 1440, 2),
    capture("ios", Number(mobileWidth), 3),
  ])
} finally {
  await browser.close()
}
