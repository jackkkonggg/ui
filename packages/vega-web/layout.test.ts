import { createElement, type ComponentType } from "react"
import {
  defaultRadiusPreset,
  isRadiusPreset,
  radiusPresets,
} from "@jackkkonggg/vega-web/radius"
import tailwind from "@tailwindcss/postcss"
import { build } from "esbuild"
import assert from "node:assert/strict"
import { resolve } from "node:path"
import test from "node:test"
import { chromium, type Page } from "playwright"
import postcss from "postcss"
import { renderToString } from "react-dom/server"

import { Controls } from "./controls.fixture.tsx"
import { Demo, statuses } from "./layout.fixture.tsx"

test("the layout entry point does not load the SDK event handlers", async () => {
  const result = await build({
    entryPoints: [resolve(import.meta.dirname, "build/dist/button-layout.js")],
    bundle: true,
    metafile: true,
    write: false,
  })
  assert.deepEqual(
    Object.keys(result.metafile.inputs).filter((file) =>
      file.includes("@ui-sdk/")
    ),
    []
  )
})

async function withFixture(
  component: ComponentType,
  verify: (page: Page, hydrate: () => Promise<void>) => Promise<void>
) {
  const { css } = await postcss([tailwind()]).process(
    `@import "./build/dist/layer.css";
     @import "tailwindcss" source(none);
     @import "./build/dist/theme.css";
     @import "./build/dist/rail.css";
     @source "./controls.fixture.tsx";
     @custom-variant dark (&:is(.dark *));
     main { display: flex; flex-wrap: wrap; gap: 8px; }
     main.controls { display: grid; grid-template-columns: 1fr; padding: 8px; }`,
    { from: resolve(import.meta.dirname, "consumer.css") }
  )
  const fixtureName = component === Demo ? "layout" : "controls"
  const fixture = await build({
    stdin: {
      contents: `
        import { hydrateRoot } from "react-dom/client"
        import { ${component.name} as Fixture } from "./${fixtureName}.fixture.tsx"
        hydrateRoot(document.body, <Fixture />)
      `,
      loader: "tsx",
      resolveDir: import.meta.dirname,
    },
    jsx: "automatic",
    bundle: true,
    write: false,
  })
  const browser = await chromium.launch({ args: ["--mute-audio"] })
  try {
    const page = await browser.newPage()
    await page.setContent(
      `<!doctype html><html class="dark" data-vega-theme="dark"><head><style>${css}</style></head><body>${renderToString(createElement(component))}</body></html>`
    )
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.setDefaultTimeout(4000)
    await verify(page, async () => {
      await page.addScriptTag({ content: fixture.outputFiles[0].text })
    })
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

test("label and pending changes keep the split, adjacent action and following row fixed", async () => {
  await withFixture(Demo, async (page, hydrate) => {
    const action = page.locator("button").first()
    await action.waitFor()
    const splitShape = () =>
      page.locator("button").evaluateAll((buttons) =>
        buttons.slice(0, 2).map((button) => {
          const style = getComputedStyle(button)
          return [
            style.height,
            style.borderTopLeftRadius,
            style.borderTopRightRadius,
          ]
        })
      )
    assert.deepEqual(await splitShape(), [
      ["44px", "0px", "0px"],
      ["44px", "0px", "0px"],
    ])
    await page.evaluate(() => {
      document.documentElement.dataset.vegaRadius = "rounded"
    })
    assert.deepEqual(await splitShape(), [
      ["44px", "6px", "0px"],
      ["44px", "0px", "6px"],
    ])
    await page.evaluate(() => {
      delete document.documentElement.dataset.vegaRadius
    })
    const positions = () =>
      page.evaluate(async () => {
        await new Promise(requestAnimationFrame)
        return [
          ...document.querySelectorAll<HTMLElement>(
            "button, [data-slot=split-button]"
          ),
        ].map((node) => {
          const { x, y, width, height } = node.getBoundingClientRect()
          return [x, y, width, height]
        })
      })
    const beforeHydration = await positions()
    await hydrate()
    assert.deepEqual(await positions(), beforeHydration)
    for (const width of [960, 360]) {
      await page.setViewportSize({ width, height: 640 })
      const initial = await positions()
      for (const label of ["Saving changes", "Saved", "Try again", "Save"]) {
        if (label === "Saved") {
          assert.equal(await action.getAttribute("aria-busy"), "true")
          await page.evaluate(() => window.dispatchEvent(new Event("saved")))
        } else {
          await action.click()
        }
        await page.waitForFunction(
          (value) => document.querySelector("button")?.textContent === value,
          label
        )
        assert.deepEqual(await positions(), initial, `${width}px: ${label}`)
      }
      const recovery = page.locator("#recovery")
      await recovery.click()
      const rows = recovery.locator("[data-action-label] > :last-child > span")
      assert.deepEqual(await rows.allTextContents(), [
        "Section needs attention",
        "Download again",
      ])
      assert.ok(
        await recovery.evaluate((node) => {
          const box = node.getBoundingClientRect()
          return [
            ...node.querySelectorAll(
              "[data-action-label] > :last-child > span"
            ),
          ].every((item) => {
            const row = item.getBoundingClientRect()
            return (
              row.left >= box.left &&
              row.right <= box.right &&
              row.bottom <= box.bottom &&
              row.top >= box.top
            )
          })
        })
      )
      assert.deepEqual(await positions(), initial)
      await recovery.click()
      const status = page.locator("#status")
      for (const text of statuses) {
        assert.equal(await status.textContent(), text)
        assert.deepEqual(await positions(), initial, text)
        const fits = await status
          .locator("[data-action-label] > :last-child")
          .evaluate(
            (node) =>
              node.scrollHeight <= node.clientHeight &&
              node.scrollWidth <= node.clientWidth
          )
        assert.ok(fits, `The status must be readable: ${text}`)
        await status.click()
      }
    }
  })
})

test("corner presets keep the same layout, circular counts and switch shape", async () => {
  assert.equal(defaultRadiusPreset, "sharp")
  assert.equal(isRadiusPreset("unknown"), false)
  const expected = {
    sharp: ["0px", "0px", "0px", "0px"],
    subtle: ["3px", "4px", "2px", "0px"],
    rounded: ["6px", "8px", "4px", "8px"],
  }
  await withFixture(Controls, async (page, hydrate) => {
    const sample = () =>
      page.evaluate(() => {
        const elements = [
          "#copy",
          '[role="tablist"]',
          ".vega-tab-fill",
          "#artwork",
          '[data-slot="badge"]',
          '[role="switch"]',
          ".vega-switch-thumb",
        ].map((selector) => document.querySelector<HTMLElement>(selector)!)
        return {
          radii: elements.map(
            (node) => getComputedStyle(node).borderTopLeftRadius
          ),
          boxes: elements.map((node) => {
            const { x, y, width, height } = node.getBoundingClientRect()
            return [x, y, width, height]
          }),
        }
      })
    await hydrate()
    await page.locator(".vega-tab-fill[data-visible]").waitFor()
    for (const width of [320, 960]) {
      await page.setViewportSize({ width, height: 700 })
      await page.evaluate(() => new Promise(requestAnimationFrame))
      const before = await sample()
      assert.deepEqual(before.radii.slice(0, 4), expected.sharp)
      for (const preset of radiusPresets) {
        assert.ok(isRadiusPreset(preset))
        await page.evaluate((value) => {
          document.documentElement.dataset.vegaRadius = value
        }, preset)
        const { boxes, radii } = await sample()
        assert.deepEqual(radii.slice(0, 4), expected[preset])
        assert.deepEqual(boxes, before.boxes)
        for (const index of [4, 5, 6]) {
          assert.ok(parseFloat(radii[index]) >= boxes[index][3] / 2)
        }
      }
      await page.evaluate(() => {
        delete document.documentElement.dataset.vegaRadius
      })
      assert.deepEqual(await sample(), before)
    }
    await page.evaluate(() => {
      document.documentElement.dataset.vegaTheme = "light"
      document.documentElement.dataset.vegaRadius = "sharp"
      document.querySelector("main")!.dataset.vegaRadius = "subtle"
    })
    assert.deepEqual((await sample()).radii.slice(0, 4), expected.subtle)
  })
})

test("tabs, counts, cards, copying and paged rails keep their neighbours fixed", async () => {
  await withFixture(Controls, async (page, hydrate) => {
    const boxes = () =>
      page
        .locator(
          "[role=tab], [role=radio], #toggle, #copy, #after, [data-slot=facts], [data-slot=chart], [data-rail-scroll]"
        )
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const { x, y, width, height } = node.getBoundingClientRect()
            return [x, y, width, height]
          })
        )
    const serverBoxes = await boxes()
    await hydrate()
    await page.waitForSelector("[data-slot=tabs-indicator][data-visible]")
    assert.deepEqual(await boxes(), serverBoxes)
    assert.equal(await page.locator("#time").textContent(), "0")
    assert.equal(
      await page
        .locator("[data-slot=chart]")
        .evaluate((node) => node.clientHeight),
      160
    )
    const tabs = page.getByRole("tab")
    await tabs.first().focus()
    await page.keyboard.press("ArrowRight")
    assert.equal(await tabs.first().getAttribute("aria-selected"), "true")
    await page.keyboard.press("Enter")
    assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true")
    const radios = page.getByRole("radio")
    await radios.first().focus()
    await page.keyboard.press("ArrowRight")
    await page
      .locator("[role=radio][aria-checked=true]")
      .filter({ hasText: "Large" })
      .waitFor()
    assert.equal(
      await page.locator("[data-slot=facts] > span > span").count(),
      4
    )
    const copy = page.locator("#copy")
    for (const width of [320, 960]) {
      await page.setViewportSize({ width, height: 700 })
      const initial = await boxes()
      for (const more of [true, false]) {
        await page.locator("#toggle").click()
        await page.locator(`#name[data-overflow="${more}"]`).waitFor()
        assert.equal(await tabs.first().getAttribute("aria-selected"), "true")
        const badge = page.locator("[data-slot=badge]")
        assert.equal(await badge.textContent(), more ? "99+" : "1")
        const badgeBox = await badge.boundingBox()
        assert.ok(badgeBox)
        assert.equal(badgeBox.height, 16)
        if (more) assert.ok(badgeBox.width > badgeBox.height)
        else assert.equal(badgeBox.width, badgeBox.height)
        assert.ok(
          await badge.evaluate(
            (node) =>
              parseFloat(getComputedStyle(node).borderRadius) >=
              node.clientHeight / 2
          )
        )
        assert.deepEqual(await boxes(), initial)
      }
      if (width === 320) {
        await copy.click()
        await copy.filter({ hasText: "Retry copy" }).waitFor()
        assert.deepEqual(await boxes(), initial)
      }
      await copy.click()
      await copy.filter({ hasText: "Copying" }).waitFor()
      assert.deepEqual(await boxes(), initial)
      await page.evaluate(() => window.dispatchEvent(new Event("copied")))
      await copy.filter({ hasText: "Copied" }).waitFor()
      assert.deepEqual(await boxes(), initial)
      await copy.filter({ hasText: "Retry copy" }).waitFor()
      const rail = page.locator("[data-rail-scroll]")
      await rail.focus()
      await page.keyboard.press("ArrowRight")
      await page
        .locator('button[aria-label="Page 2"][aria-current=true]')
        .waitFor()
      await page.getByRole("button", { name: "Page 1" }).click()
      await page.waitForFunction(
        () => document.querySelector("[data-rail-scroll]")?.scrollLeft === 0
      )
      assert.deepEqual(await boxes(), initial)
    }
  })
})
