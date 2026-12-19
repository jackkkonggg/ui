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
import { Hero } from "./hero.fixture.tsx"
import { Demo, statuses } from "./layout.fixture.tsx"
import { Motion } from "./motion.fixture.tsx"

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
     @import "./build/dist/typography.css";
     @import "./build/dist/motion.css";
     @source "./controls.fixture.tsx";
     @source "./hero.fixture.tsx";
     @source "./motion.fixture.tsx";
     @custom-variant dark (&:is(.dark *));
     main { display: flex; flex-wrap: wrap; gap: 8px; }
     main.controls { display: grid; grid-template-columns: 1fr; padding: 8px; }`,
    { from: resolve(import.meta.dirname, "consumer.css") }
  )
  const fixtureName =
    component === Demo ? "layout" : component.name.toLowerCase()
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
          "#profile",
          "#monogram",
          "#portrait",
          '[data-slot="progress-track"]',
          ".vega-carousel-dash > span",
        ].map((selector) => document.querySelector<HTMLElement>(selector)!)
        return {
          frame: getComputedStyle(elements[7], "::after").borderTopLeftRadius,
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
    await page.locator("#portrait").waitFor()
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
        const { boxes, radii, frame } = await sample()
        assert.deepEqual(radii.slice(0, 4), expected[preset])
        const [control, , detail] = expected[preset]
        assert.equal(frame, control)
        assert.deepEqual(radii.slice(7), [
          control,
          control,
          control,
          detail,
          "0px",
        ])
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

test("the timed pager stays at the end of the action row and the menu shares its playback state", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true })
    const boxes = () =>
      page
        .locator(
          ".vega-hero-actions, [data-slot=split-button], button[aria-label=Watchlist], .vega-hero-controls, .vega-hero-toggle"
        )
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getBoundingClientRect().toJSON())
        )
    await page.emulateMedia({ reducedMotion: "reduce" })
    const server = await boxes()
    await hydrate()
    assert.deepEqual(await boxes(), server)

    for (const width of [960, 712, 510, 435, 400, 358, 320, 280]) {
      await page.setViewportSize({ width, height: 600 })
      const before = await boxes()
      const [row, split, watchlist, controls, toggle] = before
      assert.equal(toggle.right, row.right, width + "px")
      assert.ok(split.right < watchlist.left)
      if (width >= 320) {
        assert.ok(watchlist.right < controls.left, width + "px")
        assert.equal(split.y + split.height / 2, toggle.y + toggle.height / 2)
      }
      assert.ok(controls.left >= row.left)
      await button("Watchlist").click()
      await button("Fallout").click()
      await button("Severance").click()
      assert.deepEqual(await boxes(), before)
    }
    await page.setViewportSize({ width: 712, height: 600 })
    const style = (selector: string, property: string) =>
      page
        .locator(selector)
        .first()
        .evaluate(
          (node, name) => getComputedStyle(node).getPropertyValue(name),
          property
        )
    const mark = ".vega-hero-step[aria-current] .vega-hero-mark"
    for (const action of ["primary", "trigger", "secondary"]) {
      assert.equal(
        await style(`[data-hero-action=${action}]`, "background-clip"),
        "border-box"
      )
    }
    assert.equal(await style(mark, "width"), "36px")
    assert.equal(await style(mark, "height"), "6px")
    assert.ok(parseFloat(await style(mark, "border-radius")) >= 3)
    assert.equal(await style(".vega-hero-mark", "width"), "6px")
    assert.equal(await style(".vega-hero-step", "transition-duration"), "0s")
    assert.equal(await page.getByText("4K HDR").count(), 0)
    assert.ok(
      parseFloat(await style("header [data-slot=badge]", "border-radius")) >= 8
    )
    await button("Play carousel").hover()
    await page.mouse.down()
    for (const selector of [
      ".vega-hero-controls",
      ".vega-hero-steps",
      ".vega-hero-toggle",
    ]) {
      assert.equal(
        await style(selector, "background-color"),
        "rgba(0, 0, 0, 0)"
      )
      assert.equal(await style(selector, "border-width"), "0px")
    }
    await page.mouse.up()
    await button("Pause carousel").waitFor()
    await button("Playback options").click()
    const autoplay = page.getByRole("switch", { name: "Autoplay" })
    assert.equal(await autoplay.getAttribute("aria-checked"), "true")
    assert.equal(
      await style("[data-vega-motion=popup]", "border-radius"),
      "0px"
    )
    await autoplay.click()
    await button("Play carousel").waitFor()
    await button("1080p").click()
    await button("1080p").waitFor({ state: "hidden" })
    assert.equal(await page.locator("header").getByText("1080p").count(), 0)
    await button("Playback options").click()
    assert.equal(await button("1080p").getAttribute("aria-pressed"), "true")
  })
})

test("the hero clock pauses in place, advances once and cancels on slide change or unmount", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    const fill = page.locator(".vega-hero-fill")
    const state = () =>
      fill.evaluate(async (node) => {
        const [animation] = node.getAnimations()
        await animation.ready
        return {
          time: Number(animation.currentTime),
          state: animation.playState,
        }
      })
    const toggle = page.locator(".vega-hero-toggle")
    assert.equal((await state()).state, "paused")
    await toggle.click()
    await fill.evaluate((node) => {
      node.getAnimations()[0].currentTime = 4000
    })
    await toggle.click()
    const paused = await state()
    assert.equal(paused.state, "paused")
    assert.ok(paused.time >= 4000)
    await page.getByRole("button", { name: "Watchlist" }).click()
    assert.deepEqual(await state(), paused)
    await toggle.click()
    // The ready timestamp may round back a fraction of a millisecond when the
    // document timeline resumes. Compare the next actual draw on that clock.
    await fill.evaluate(async (node) => {
      await node.getAnimations()[0].ready
      await new Promise(requestAnimationFrame)
    })
    const resumed = await state()
    assert.equal(resumed.state, "running")
    assert.ok(
      resumed.time >= paused.time,
      `Paused at ${paused.time}ms, resumed at ${resumed.time}ms`
    )
    await page.getByRole("button", { name: "Playback options" }).click()
    assert.equal((await state()).state, "paused")
    assert.equal(await toggle.getAttribute("aria-label"), "Pause carousel")
    await page.keyboard.press("Escape")
    await page.locator("[aria-expanded=false]").first().waitFor()
    assert.equal((await state()).state, "running")
    const old = await fill.evaluateHandle((node) => node.getAnimations()[0])
    await page.getByRole("button", { name: "Fallout" }).click()
    assert.equal(await old.evaluate((animation) => animation.playState), "idle")
    assert.ok((await state()).time < paused.time)
    await fill.evaluate((node) => node.getAnimations()[0].finish())
    await page.locator("h1").filter({ hasText: "Shōgun" }).waitFor()
    assert.equal(await page.locator("output").textContent(), "1")
    const last = await fill.evaluateHandle((node) => node.getAnimations()[0])
    await page.getByRole("button", { name: "Single slide" }).click()
    assert.equal(await page.locator(".vega-hero-controls").count(), 0)
    assert.equal(
      await last.evaluate((animation) => animation.playState),
      "idle"
    )
  })
})

test("hero navigation wraps, respects direction and preserves indices across skipped slides", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    await page.getByRole("button", { name: "Skip Andor" }).click()
    const steps = page.locator(".vega-hero-step")
    assert.equal(await steps.count(), 6)
    await page.locator(".vega-hero-step[aria-current]").focus()
    for (const [key, title] of [
      ["ArrowRight", "Fallout"],
      ["End", "Maverick"],
      ["ArrowRight", "Oppenheimer"],
      ["ArrowLeft", "Maverick"],
      ["Home", "Oppenheimer"],
    ]) {
      await page.keyboard.press(key)
      assert.equal(await page.locator("h1").textContent(), title)
      assert.equal(
        await page
          .locator(".vega-hero-step:focus[aria-current]")
          .getAttribute("aria-label"),
        title
      )
    }
    await page.evaluate(() => {
      document.documentElement.dir = "rtl"
    })
    await page.keyboard.press("ArrowLeft")
    assert.equal(await page.locator("h1").textContent(), "Dune")
    assert.equal(await page.locator('.vega-hero-step[tabindex="0"]').count(), 1)
    await page.keyboard.press("Tab")
    assert.ok(await page.locator(".vega-hero-toggle:focus").count())
  })
})

test("a skipped current slide leaves navigation usable until the host selects a replacement", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    await page.getByRole("button", { name: "Andor", exact: true }).click()
    await page.getByRole("button", { name: "Play carousel" }).click()
    const clock = await page
      .locator(".vega-hero-fill")
      .evaluateHandle((node) => node.getAnimations()[0])
    await page.getByRole("button", { name: "Skip Andor" }).click()
    assert.equal(
      await clock.evaluate((animation) => animation.playState),
      "idle"
    )
    assert.equal(await page.locator(".vega-hero-fill").count(), 0)
    assert.equal(await page.locator(".vega-hero-step").count(), 6)
    await page.getByRole("button", { name: "Pause carousel" }).click()
    await page.keyboard.press("Shift+Tab")
    assert.equal(
      await page.locator(".vega-hero-step:focus").getAttribute("aria-label"),
      "Oppenheimer"
    )
    await page.keyboard.press("ArrowRight")
    assert.equal(await page.locator("h1").textContent(), "Dune")
    assert.equal(await page.locator(".vega-hero-fill").count(), 1)
  })
})

test("long hero pagers reveal the active track after resize and autoplay without moving focus", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    const last = page.getByRole("button", { name: "Show last of 20" })
    const toggle = page.locator(".vega-hero-toggle")
    const visible = (title: string) =>
      page.waitForFunction((title) => {
        const step = document.querySelector(".vega-hero-step[aria-current]")
        if (!step || step.getAttribute("aria-label") !== title) return false
        const frame = step.parentElement!.getBoundingClientRect()
        const item = step.getBoundingClientRect()
        return (
          item.left >= frame.left - 1 &&
          item.right <= frame.right + 1 &&
          !step.getAnimations().length
        )
      }, title)
    for (const dir of ["ltr", "rtl"]) {
      await page.setViewportSize({ width: 960, height: 600 })
      await page.evaluate((value) => {
        document.documentElement.dir = value
      }, dir)
      await last.click()
      await page.setViewportSize({ width: 320, height: 600 })
      await visible("Title 20")
      assert.ok(await last.evaluate((node) => node === document.activeElement))
      await toggle.click()
      await page
        .locator(".vega-hero-fill")
        .evaluate((node) => node.getAnimations()[0].finish())
      await visible("Oppenheimer")
      assert.ok(
        await toggle.evaluate((node) => node === document.activeElement)
      )
      await toggle.click()
      await last.click()
      await visible("Title 20")
    }
  })
})

test("standalone actions press and release, joined edges and posters stay still", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    for (const name of ["Play", "Playback options", "Watchlist"]) {
      const action = page.getByRole("button", { name, exact: true })
      const scale = () =>
        action.evaluate((node) => {
          const css = getComputedStyle(node)
          return [
            css.scale,
            css.getPropertyValue("--vega-press-response").trim(),
            getComputedStyle(node.querySelector("svg")!).scale,
          ]
        })
      await action.hover()
      assert.deepEqual(await scale(), ["none", "300ms", "none"])
      await page.mouse.down()
      await action.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      assert.deepEqual(
        await scale(),
        name === "Watchlist"
          ? ["0.98", "70ms", "none"]
          : ["none", "300ms", "none"]
      )
      await page.mouse.move(1, 1)
      await page.mouse.up()
      await action.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      assert.deepEqual(await scale(), ["none", "300ms", "none"])
    }
  })
  await withFixture(Controls, async (page, hydrate) => {
    await hydrate()
    const poster = page.locator("[data-poster]").first()
    const rect = await poster.boundingBox()
    const edge = () =>
      poster.evaluate((node) => getComputedStyle(node, "::after").boxShadow)
    const before = await edge()
    assert.match(before, /inset/)
    await poster.hover()
    await poster.evaluate((node) =>
      Promise.all(node.getAnimations({ subtree: true }).map((a) => a.finished))
    )
    assert.notEqual(await edge(), before)
    assert.deepEqual(await poster.boundingBox(), rect)
    assert.equal(
      await page
        .locator("#artwork")
        .evaluate((node) => getComputedStyle(node).animationName),
      "none"
    )
    const rail = page.locator("[data-rail-scroll]")
    await rail.focus()
    await page.keyboard.press("Shift+ArrowRight")
    assert.equal(await rail.evaluate((node) => node.scrollLeft), 0)
    await page.keyboard.press("End")
    assert.ok(
      await rail.evaluate(
        (node) => node.scrollLeft === node.scrollWidth - node.clientWidth
      )
    )
  })
})

test("pausing on the last frame defers one advance until playback resumes", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    const toggle = page.locator(".vega-hero-toggle")
    const fill = page.locator(".vega-hero-fill")
    await toggle.click()
    await fill.evaluate(async (node) => {
      const [animation] = node.getAnimations()
      await animation.ready
      animation.finish()
      document.querySelector<HTMLButtonElement>(".vega-hero-toggle")!.click()
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
    })
    const output = page.locator("output")
    assert.equal(await output.textContent(), "0")
    assert.equal(await toggle.getAttribute("aria-label"), "Play carousel")
    await toggle.click()
    await page.locator("h1").filter({ hasText: "Andor" }).waitFor()
    await toggle.click()
    assert.equal(await output.textContent(), "1")
  })
})

test("the same icon morphs from its current shape and settles immediately for keyboard and Reduce Motion", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    const action = page.getByRole("button", { name: "Watchlist", exact: true })
    const icon = action.locator("svg path")
    const path = () => icon.getAttribute("d")
    const saved = await path()
    await hydrate()
    await page.emulateMedia({ reducedMotion: "reduce" })
    await action.click()
    const plus = await path()
    assert.notEqual(plus, saved)
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.addStyleTag({
      content: "[data-morph] { --vega-motion-snap: 2000ms; }",
    })
    const first = await icon.elementHandle()
    await action.click()
    await page.waitForFunction(
      ([start, end]) => {
        const current = document
          .querySelector('[data-morph="plus-check"] path')!
          .getAttribute("d")
        return current !== start && current !== end
      },
      [plus, saved]
    )
    assert.equal(await first!.evaluate((node) => node.isConnected), true)
    const reverse = await icon.evaluate((node) => {
      const before = node.getAttribute("d")
      node.closest("button")!.click()
      return Promise.resolve().then(() => [before, node.getAttribute("d")])
    })
    assert.equal(reverse[0], reverse[1])
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.waitForFunction(
      (goal) =>
        document
          .querySelector('[data-morph="plus-check"] path')
          ?.getAttribute("d") === goal,
      plus
    )
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await action.focus()
    await page.keyboard.press("Enter")
    assert.equal(await path(), saved)
    assert.equal(await action.getAttribute("aria-pressed"), "true")
    assert.equal(
      await action.locator("svg").getAttribute("aria-hidden"),
      "true"
    )
    assert.equal(
      await action
        .locator(".vega-action-text:not([aria-hidden])")
        .textContent(),
      "In watchlist"
    )
  })
})

test("anchors, switches, frequent menus, dialogs and sheets use their own timings", async () => {
  const timing = (page: Page, selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((node) => {
        const style = getComputedStyle(node)
        return [
          style.transitionProperty,
          style.transitionDuration,
          style.transitionTimingFunction.split(",")[0],
        ]
      })
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    const options = page.getByRole("button", { name: "Playback options" })
    await options.click()
    assert.deepEqual(await timing(page, "[data-vega-motion=popup]"), [
      "opacity, scale",
      "0.15s, 0.15s",
      "linear",
    ])
    const thumb = page.locator(".vega-switch-thumb").first()
    assert.deepEqual((await timing(page, ".vega-switch-thumb")).slice(0, 2), [
      "translate, background-color",
      "0.3s, 0.15s",
    ])
    await page
      .locator("[data-vega-motion=popup]:not([data-starting-style])")
      .evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
    const initial = await thumb.boundingBox()
    await page.getByRole("switch", { name: "Autoplay" }).click()
    await thumb.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
    assert.equal((await thumb.boundingBox())!.x - initial!.x, 14)
    await page.keyboard.press("Space")
    assert.equal(await thumb.evaluate((node) => node.getAnimations().length), 0)
    await page.keyboard.press("Escape")
    await options.focus()
    await page.keyboard.press("Enter")
    assert.equal((await timing(page, "[data-vega-motion=popup]"))[1], "0s")
  })
  await withFixture(Motion, async (page, hydrate) => {
    await hydrate()
    const search = page.getByRole("button", { name: "Search", exact: true })
    const lens = await search.locator("path").getAttribute("d")
    await search.click()
    assert.equal((await timing(page, "[data-vega-motion=popup]"))[1], "0s")
    const close = page.getByRole("button", { name: "Close search" })
    await page.waitForFunction(() => {
      const path = document.querySelector<SVGPathElement>(
        '[data-morph="search-close"] path'
      )
      if (!path) return false
      const { x, y, width, height } = path.getBBox()
      return x === 5 && y === 5 && width === 14 && height === 14
    })
    assert.notEqual(await close.locator("path").getAttribute("d"), lens)
    await page.keyboard.press("Escape")
    await search.waitFor()
    await page.getByRole("combobox").click()
    assert.equal((await timing(page, ".vega-option-panel"))[1], "0s")
    await page.keyboard.press("Escape")
    for (const [name, selector, expected] of [
      [
        "Details",
        "[data-vega-motion=dialog]",
        ["opacity, scale", "0.15s, 0.3s", "linear"],
      ],
      [
        "Settings",
        "[data-vega-motion=sheet]",
        ["opacity, translate", "0.15s, 0.5s", "linear"],
      ],
    ] as const) {
      await page.getByRole("button", { name }).click()
      await page.locator(selector).waitFor()
      assert.equal(
        await page
          .locator(selector)
          .evaluate((node) => getComputedStyle(node).position),
        "fixed"
      )
      if (name === "Details")
        await page.locator('[aria-label="Notes"]:focus').waitFor()
      assert.deepEqual(await timing(page, selector), expected)
      await page.keyboard.press("Escape")
      await page.locator(selector).waitFor({ state: "detached" })
      await page.getByRole("button", { name }).focus()
      await page.keyboard.press("Enter")
      await page.locator(selector).waitFor()
      assert.equal((await timing(page, selector))[1], "0s")
      await page.keyboard.press("Escape")
      await page.locator(selector).waitFor({ state: "detached" })
    }
    await page.emulateMedia({ reducedMotion: "reduce" })
    const checkbox = page.getByRole("checkbox")
    const previous = await checkbox.locator("path").getAttribute("d")
    await checkbox.click()
    assert.notEqual(await checkbox.locator("path").getAttribute("d"), previous)
    const accordion = page.getByRole("button", { name: "Synopsis" })
    const down = await accordion.locator("path").getAttribute("d")
    await accordion.click()
    assert.notEqual(await accordion.locator("path").getAttribute("d"), down)
    await page.getByText("More about this title").waitFor()
    assert.equal((await timing(page, "[data-vega-motion=accordion]"))[1], "0s")
  })
})

test("the default carousel toggle keeps one named control and morphs in place", async () => {
  await withFixture(Motion, async (page, hydrate) => {
    const play = page.getByRole("button", { name: "Play slides" })
    const pause = page.getByRole("button", { name: "Pause rotation" })
    const slot = await play.boundingBox()
    const path = await play.locator("path").elementHandle()
    const triangle = await path!.getAttribute("d")
    await hydrate()
    await play.click()
    assert.deepEqual(await pause.boundingBox(), slot)
    await page.waitForFunction(
      ([node, start]) => node.isConnected && node.getAttribute("d") !== start,
      [path!, triangle] as const
    )
    await pause.focus()
    await page.keyboard.press("Space")
    assert.deepEqual(await play.boundingBox(), slot)
    assert.equal(await path!.getAttribute("d"), triangle)
    for (const name of ["Previous slide", "Next slide"]) {
      const arrow = page.getByRole("button", { name })
      await arrow.hover()
      await page.mouse.down()
      await arrow.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      assert.equal(
        await arrow.evaluate((node) => getComputedStyle(node).scale),
        "none"
      )
      await page.mouse.move(1, 1)
      await page.mouse.up()
    }
  })
})

test("dragging across a compact hero selects the released title and keyboard navigation is instant", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await page.setViewportSize({ width: 320, height: 600 })
    await hydrate()
    const steps = page.locator(".vega-hero-step")
    await steps.first().dragTo(steps.last())
    assert.equal(await steps.last().getAttribute("aria-current"), "true")
    await steps.last().focus()
    await page.keyboard.press("Home")
    assert.equal(await steps.first().getAttribute("aria-current"), "true")
    assert.equal(
      await steps.first().evaluate((node) => node.getAnimations().length),
      0
    )
  })
})
