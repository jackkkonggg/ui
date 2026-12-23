import { createElement, type ComponentType } from "react"
import { auditVegaLayout } from "@jackkkonggg/vega-web/audit"
import {
  defaultRadiusPreset,
  isRadiusPreset,
  radiusPresets,
} from "@jackkkonggg/vega-web/radius"
import tailwind from "@tailwindcss/postcss"
import { build } from "esbuild"
import assert from "node:assert/strict"
import { resolve } from "node:path"
import test, { after } from "node:test"
import { chromium, type Locator, type Page } from "playwright"
import postcss from "postcss"
import { renderToString } from "react-dom/server"

import { Controls } from "./controls.fixture.tsx"
import { Fitting } from "./fitting.fixture.tsx"
import { Hero } from "./hero.fixture.tsx"
import { Demo, statuses } from "./layout.fixture.tsx"
import { Loading } from "./loading.fixture.tsx"
import { Motion } from "./motion.fixture.tsx"
import { Rails } from "./rails.fixture.tsx"
import { Refinements } from "./refinements.fixture.tsx"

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

const [browser, { css }] = await Promise.all([
  chromium.launch({ args: ["--mute-audio"] }),
  postcss([tailwind()]).process(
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
  ),
])
after(() => browser.close())

const bundles = new Map<ComponentType, Promise<string>>()

function fixtureScript(component: ComponentType) {
  const cached = bundles.get(component)
  if (cached) return cached
  const fixtureName =
    component === Demo ? "layout" : component.name.toLowerCase()
  const script = build({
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
  }).then((result) => result.outputFiles[0].text)
  bundles.set(component, script)
  return script
}

async function withFixture(
  component: ComponentType,
  verify: (page: Page, hydrate: () => Promise<void>) => Promise<void>,
  hasTouch = false
) {
  const script = await fixtureScript(component)
  const context = await browser.newContext({ hasTouch })
  try {
    const page = await context.newPage()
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
      await page.addScriptTag({ content: script })
      assert.deepEqual(
        await page.evaluate(auditVegaLayout, {}),
        [],
        component.name
      )
    })
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
}

test("button faces fit their current content and move the joined trigger continuously", async () => {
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
      ["48px", "0px", "0px"],
      ["48px", "0px", "0px"],
    ])
    await page.evaluate(() => {
      document.documentElement.dataset.vegaRadius = "rounded"
    })
    assert.deepEqual(await splitShape(), [
      ["48px", "6px", "0px"],
      ["48px", "0px", "6px"],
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
    const settle = async () => {
      await page.evaluate(async () => {
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        await Promise.all(
          document
            .getAnimations()
            .filter(
              (a) =>
                a instanceof CSSTransition &&
                ["width", "scale"].includes(a.transitionProperty)
            )
            .map((a) => a.finished)
        )
      })
    }
    const beforeHydration = await positions()
    await hydrate()
    assert.deepEqual(await positions(), beforeHydration)
    for (const width of [960, 360]) {
      await page.setViewportSize({ width, height: 640 })
      await settle()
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
        await page.mouse.move(1, 639)
        await settle()
        const current = await positions()
        const face = action.locator("[data-action-label]")
        const slot = action.locator("[data-action-fit]")
        assert.equal(
          (await face.boundingBox())!.width,
          (await slot.boundingBox())!.width
        )
        assert.equal(current[0][3], initial[0][3])
        if (label === "Saving changes") {
          assert.ok(current[0][2] > initial[0][2])
          assert.ok(current[2][0] > initial[2][0])
        }
        if (label === "Save") assert.equal(current[0][2], initial[0][2])
      }
      const recovery = page.locator("#recovery")
      await recovery.click()
      await settle()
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
      await recovery.click()
      const status = page.locator("#status")
      for (const text of statuses) {
        assert.equal(await status.textContent(), text)
        await settle()
        const icon = status.locator("[data-action-label] > :first-child")
        assert.equal(
          await icon.evaluate((slot) => slot.clientWidth),
          await icon.evaluate(
            (slot) => slot.firstElementChild!.getBoundingClientRect().width
          )
        )
        const fits = await status
          .locator("[data-action-label] > :last-child")
          .evaluate(
            (node) =>
              node.scrollHeight <= node.clientHeight &&
              node.scrollWidth <= node.clientWidth
          )
        assert.ok(fits, `The status must be readable: ${text}`)
        await status.click()
        await page.mouse.move(1, 639)
      }
    }
  })
})

test("a second label change reverses an in-flight resize and carries its neighbour", async () => {
  await withFixture(Demo, async (page, hydrate) => {
    await hydrate()
    const action = page.locator("button").first()
    const slot = action.locator("[data-action-fit]")
    const position = () =>
      slot.evaluate((node) => {
        const next = document.querySelectorAll("button")[1]
        return {
          width: node.getBoundingClientRect().width,
          left: next.getBoundingClientRect().left,
        }
      })
    const initial = await position()
    await action.dispatchEvent("click")
    const mid = await slot.evaluate(async (node) => {
      for (let frame = 0; frame < 10; frame++) {
        await new Promise(requestAnimationFrame)
        const run = node.getAnimations()[0]
        if (!run) continue
        run.pause()
        run.currentTime = 75
        return {
          width: node.getBoundingClientRect().width,
          left: document.querySelectorAll("button")[1].getBoundingClientRect()
            .left,
          target: node.firstElementChild!.getBoundingClientRect().width,
        }
      }
      throw new Error("No width transition")
    })
    assert.ok(initial.width < mid.width && mid.width < mid.target)
    assert.ok(
      Math.abs(mid.left - initial.left - (mid.width - initial.width)) < 0.1
    )
    await page.evaluate(() => window.dispatchEvent(new Event("saved")))
    await page.waitForFunction(
      () => document.querySelector("button")?.textContent === "Saved"
    )
    await slot.evaluate(async (node) => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      await Promise.all(node.getAnimations().map((run) => run.finished))
    })
    const final = await position()
    assert.ok(initial.width < final.width && final.width < mid.width)
    assert.ok(Math.abs(mid.left - final.left - (mid.width - final.width)) < 0.1)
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

test("tabs, counts and rails keep their geometry while copy actions fit their text", async () => {
  await withFixture(Controls, async (page, hydrate) => {
    const boxes = () =>
      page
        .locator(
          "[role=tab], [role=radio], #toggle, [data-slot=facts], [data-slot=chart], [data-rail-scroll]"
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
    const checkCopy = async () => {
      await page.waitForFunction(() => {
        const copy = document.querySelector("#copy")!
        const next = document.querySelector("#after")!
        return (
          Math.abs(
            next.getBoundingClientRect().left -
              copy.getBoundingClientRect().right -
              8
          ) < 0.5 &&
          Math.abs(
            copy.querySelector("[data-action-label]")!.getBoundingClientRect()
              .width -
              copy.querySelector("[data-action-fit]")!.getBoundingClientRect()
                .width
          ) < 0.1
        )
      })
    }
    for (const width of [320, 960]) {
      await page.setViewportSize({ width, height: 700 })
      const initial = await boxes()
      for (const more of [true, false]) {
        await page.locator("#toggle").click()
        await page.mouse.move(0, 0)
        await page
          .locator("#toggle")
          .evaluate((node) =>
            Promise.all(node.getAnimations().map((a) => a.finished))
          )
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
        await page.mouse.move(0, 0)
        await copy.evaluate((node) =>
          Promise.all(node.getAnimations().map((a) => a.finished))
        )
        await copy.filter({ hasText: "Retry copy" }).waitFor()
        assert.deepEqual(await boxes(), initial)
      }
      await copy.click()
      await page.mouse.move(0, 0)
      await copy.filter({ hasText: "Copying" }).waitFor()
      assert.deepEqual(await boxes(), initial)
      await page.evaluate(() => window.dispatchEvent(new Event("copied")))
      await copy.filter({ hasText: "Copied" }).waitFor()
      await checkCopy()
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

test("the timed pager stays at the end of the action row and owns the only carousel toggle", async () => {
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
      const [newRow, newSplit, newAction, newControls, newToggle] =
        await boxes()
      assert.deepEqual(newRow, row)
      assert.deepEqual(newSplit, split)
      assert.equal(newAction.x, watchlist.x)
      assert.equal(newAction.height, watchlist.height)
      assert.equal(newToggle.right, row.right)
      if (width >= 320)
        assert.ok(newControls.left > newAction.right, width + "px")
      else assert.ok(newControls.left >= newRow.left)
      if (width >= 600) assert.notEqual(newAction.width, watchlist.width)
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
    assert.equal(
      await page.getByRole("switch", { name: "Autoplay" }).count(),
      0
    )
    assert.equal(
      await style("[data-vega-motion=popup]", "border-radius"),
      "0px"
    )
    await button("Pause carousel").waitFor()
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

test("an outline split paints its adjoining edge exactly once at rest and on hover", async () => {
  await withFixture(Demo, async (page, hydrate) => {
    await hydrate()
    const trigger = page
      .locator(
        '[data-slot="split-button-trigger"] button[data-button-variant=outline]'
      )
      .first()
    const split = trigger.locator(
      'xpath=ancestor::*[@data-slot="split-button"]'
    )
    const action = split.locator('[data-slot="split-button-action"] button')
    const borders = () =>
      split.evaluate((node) => {
        const [main, caret] = Array.from(
          node.querySelectorAll("button"),
          (el) => getComputedStyle(el)
        )
        return [
          main!.borderInlineStartColor,
          main!.borderInlineEndColor,
          caret!.borderInlineStartColor,
          caret!.borderInlineEndColor,
        ]
      })
    const clear = "rgba(0, 0, 0, 0)"
    const rest = await borders()
    assert.deepEqual(rest.slice(1), [clear, rest[3], rest[3]])
    await action.hover()
    await split.evaluate((node) =>
      Promise.all(node.getAnimations({ subtree: true }).map((a) => a.finished))
    )
    const hot = await borders()
    assert.deepEqual(hot.slice(1, 3), [hot[0], clear])
    await trigger.hover()
    await trigger.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
    assert.equal((await borders())[1], clear)
    const edges = await trigger.evaluate((node) => {
      const css = getComputedStyle(node)
      return [
        css.borderInlineStartColor,
        css.borderInlineEndColor,
        css.borderInlineStartWidth,
      ]
    })
    assert.equal(edges[0], edges[1])
    assert.notEqual(edges[0], "rgba(0, 0, 0, 0)")
    assert.equal(edges[2], "1px")

    // The seam holds inside a popup too: only the split's own popup is left out of it.
    const seam = () =>
      split
        .locator('[data-slot="split-button-trigger"]')
        .evaluate((node) => getComputedStyle(node).marginInlineStart)
    assert.equal(await seam(), "-1px")
    await split.evaluate((node) =>
      node.parentElement!.setAttribute("popover", "")
    )
    assert.equal(await seam(), "-1px")
  })
})

test("a popup trigger answers while closed and keeps still while open", async () => {
  await withFixture(Motion, async (page, hydrate) => {
    await hydrate()
    const settled = (trigger: Locator) =>
      trigger.evaluate(async (node) => {
        await Promise.all(node.getAnimations().map((a) => a.finished))
        return getComputedStyle(node).scale
      })
    // A select opens on pointer down, so it is already an open trigger while pressed.
    for (const [trigger, pressed] of [
      [page.locator('[aria-haspopup="dialog"]').first(), "0.98"],
      [page.getByRole("combobox"), "none"],
    ] as const) {
      const press = async () => {
        await page.mouse.down()
        const scale = await settled(trigger)
        await page.mouse.up()
        return scale
      }
      assert.equal(await settled(trigger), "none")
      await trigger.hover()
      assert.equal(await settled(trigger), "1.02")
      assert.equal(await press(), pressed)
      await page.locator("[data-vega-motion=popup]").waitFor()
      assert.equal(await trigger.getAttribute("aria-expanded"), "true")
      assert.equal(await settled(trigger), "none")
      await page.keyboard.press("Escape")
      await page
        .locator("[data-vega-motion=popup]")
        .waitFor({ state: "hidden" })
      await page.mouse.move(0, 0)
      await page.emulateMedia({ reducedMotion: "reduce" })
      await trigger.hover()
      assert.equal(await settled(trigger), "none")
      assert.equal(await press(), "none")
      await page.keyboard.press("Escape")
      await page
        .locator("[data-vega-motion=popup]")
        .waitFor({ state: "hidden" })
      await page.mouse.move(0, 0)
      await page.emulateMedia({ reducedMotion: "no-preference" })
    }
  })
})

test("a split's halves answer one at a time from the seam, which is drawn once", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    const play = page.getByRole("button", { name: "Play", exact: true })
    const options = page.getByRole("button", { name: "Playback options" })
    const split = page.locator("[data-slot=split-button]")
    // Each half's scale, once nothing moves. The outer edges may move; the seam and the outer box do not.
    const settled = () =>
      split.evaluate(async (node) => {
        const halves = Array.from(node.children)
        await Promise.all(
          halves.flatMap((half) => half.getAnimations().map((a) => a.finished))
        )
        const [main, caret] = halves.map((half) => half.getBoundingClientRect())
        if (Math.abs(main!.right - caret!.left) > 0.01)
          throw new Error(`The halves are ${caret!.left - main!.right}px apart`)
        return halves.map((half) => getComputedStyle(half).scale)
      })
    const image = (await split.screenshot()).toString("base64")
    const seam = (await play.boundingBox())!.width
    const [plate, before, line, after, top, bottom] = await page.evaluate(
      async ({ image, seam }) => {
        const img = new Image()
        img.src = "data:image/png;base64," + image
        await img.decode()
        const canvas = document.createElement("canvas")
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext("2d")!
        ctx.drawImage(img, 0, 0)
        const x = Math.round(seam)
        return [
          [4, 24],
          [x - 1, 24],
          [x, 24],
          [x + 1, 24],
          [x, 0],
          [x, img.height - 1],
        ].map(([left, y]) => ctx.getImageData(left, y, 1, 1).data.join())
      },
      { image, seam }
    )
    assert.deepEqual([before, after], [plate, plate])
    assert.notEqual(line, plate)
    assert.deepEqual([top, bottom], [line, line])

    const still = ["none", "none"]
    assert.deepEqual(await settled(), still)
    await options.hover()
    assert.deepEqual(await settled(), ["none", "1.02"])
    await play.hover()
    assert.deepEqual(await settled(), ["1.02", "none"])
    await page.mouse.down()
    assert.deepEqual(await settled(), ["0.98", "none"])
    await page.mouse.move(0, 0)
    await page.mouse.up()
    assert.deepEqual(await settled(), still)
    await options.click()
    await page.locator("[data-vega-motion=popup]").waitFor()
    assert.deepEqual(await settled(), still)
    await page.keyboard.press("Escape")
    await page.locator("[data-vega-motion=popup]").waitFor({ state: "hidden" })
    await play.focus()
    await play.hover()
    assert.deepEqual(await settled(), still)
    await play.evaluate((node: HTMLButtonElement) => {
      node.blur()
      node.disabled = true
    })
    assert.deepEqual(await settled(), still)
    await play.evaluate((node: HTMLButtonElement) => {
      node.disabled = false
    })
    await page.mouse.move(0, 0)
    await play.hover()
    assert.deepEqual(await settled(), ["1.02", "none"])
    await page.emulateMedia({ reducedMotion: "reduce" })
    assert.deepEqual(await settled(), still)
  })
})

test("joined actions stay aligned, independent buttons and posters compress", async () => {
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
      await action.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      assert.deepEqual(await scale(), [
        name === "Watchlist" ? "1.02" : "none",
        "300ms",
        "none",
      ])
      if (name === "Play") {
        const caret = page.getByRole("button", { name: "Playback options" })
        assert.notEqual(
          await caret.evaluate(
            (node) =>
              getComputedStyle(
                node.closest("[data-slot=split-button-trigger]")!,
                "::after"
              ).backgroundColor
          ),
          "rgba(0, 0, 0, 0)"
        )
      }
      await page.mouse.down()
      await action.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      assert.deepEqual(
        await scale(),
        name === "Watchlist"
          ? ["0.98", "150ms", "none"]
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
    await poster.hover()
    await page.mouse.down()
    await poster.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
    assert.ok((await poster.boundingBox())!.width < rect!.width)
    await page.mouse.up()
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
      "opacity, scale, translate",
      "0.3s, 0.3s, 0.3s",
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
    assert.equal(initial?.width, 14)
    await page.getByRole("switch", { name: "Subtitles" }).click()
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
    assert.equal(
      (await timing(page, "[data-vega-motion=popup]"))[1],
      "0.3s, 0.3s, 0.3s"
    )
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
    assert.equal(
      (await timing(page, ".vega-option-panel"))[1],
      "0.3s, 0.3s, 0.3s"
    )
    const chosen = page.getByRole("option", { selected: true })
    await chosen.hover()
    const edge = await chosen.evaluate((node) => {
      const panel = node.closest(".vega-option-panel")!
      const style = getComputedStyle(node)
      return [
        getComputedStyle(panel).padding,
        style.borderInlineStartWidth,
        style.borderInlineStartColor === style.color,
      ]
    })
    assert.deepEqual(edge, ["0px", "2px", true])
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
    await page.mouse.move(1, 1)
    await pause.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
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

async function checkNarrowHeader(page: Page, width: number) {
  const row = page.locator("#narrow-header")
  const targets = await row
    .locator(".vega-carousel-dash")
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const { width, top } = node.getBoundingClientRect()
        return { width, top }
      })
    )
  const link = (await row.getByText("See all").boundingBox())!
  const strip = (await row.locator(".vega-carousel-pager").boundingBox())!
  assert.equal(targets.length, 6)
  assert.ok(
    targets.every((target) => target.width === width && target.top === strip.y)
  )
  assert.ok(strip.x + strip.width <= link.x)
  assert.ok(link.x + link.width <= 196)
  const rail = page.locator('[data-rail="narrow"]')
  for (const key of ["End", "Home"]) {
    await rail.press(key)
    const selected = row.getByRole("button", {
      name: key === "End" ? "Jump to 6" : "Jump to 1",
    })
    await selected.and(row.locator("[aria-current]")).waitFor()
    await page.waitForFunction(() => {
      const button = document.querySelector("#narrow-header [aria-current]")!
      const slot = button.getBoundingClientRect()
      const bounds = button.parentElement!.getBoundingClientRect()
      return slot.left >= bounds.left && slot.right <= bounds.right
    })
  }
}

async function trackLanding(rail: Locator) {
  await rail.evaluate((node) => {
    node.removeAttribute("data-settled")
    node.addEventListener(
      "scrollend",
      () => node.setAttribute("data-settled", ""),
      { once: true }
    )
  })
  return () => rail.and(rail.page().locator("[data-settled]")).waitFor()
}

test("a rail pages by all visible rows and limits a long swipe to one page", async () => {
  await withFixture(Rails, async (page, hydrate) => {
    await page.setViewportSize({ width: 900, height: 640 })
    await hydrate()
    const rail = page.locator('[data-rail="shelf"]')
    const expectPage = async (pageNumber: number, offset: number) => {
      await page.waitForFunction(
        (left) =>
          document.querySelector('[data-rail="shelf"]')?.scrollLeft === left,
        offset
      )
      await page
        .locator(
          'button[aria-current=true][aria-label="Page ' + pageNumber + '"]'
        )
        .waitFor()
    }
    const dash = page.locator(".vega-carousel-dash").first()
    await checkNarrowHeader(page, 16)
    assert.equal((await dash.boundingBox())?.width, 16)
    assert.equal((await dash.locator("span").boundingBox())?.width, 12)
    await expectPage(1, 0)
    await rail.hover()
    assert.equal(
      await rail.evaluate((node) => getComputedStyle(node).overflowX),
      "auto"
    )
    assert.equal(
      await rail.evaluate((node) => getComputedStyle(node).scrollSnapType),
      "x mandatory"
    )
    await page.mouse.wheel(16, 0)
    await page.waitForTimeout(400)
    assert.equal(await rail.evaluate((node) => node.scrollLeft), 0)
    const landed = await trackLanding(rail)
    await page.mouse.wheel(1800, 0)
    await landed()
    await expectPage(2, 912)
    assert.deepEqual(
      await rail.locator(":scope > div").evaluateAll((items) =>
        items
          .filter((item) => {
            const { left, right } = item.getBoundingClientRect()
            return left >= -1 && right <= innerWidth + 1
          })
          .map((item) => item.textContent)
      ),
      ["7", "8", "9", "10", "11", "12"]
    )
    await page.mouse.wheel(640, 0)
    await expectPage(3, 1824)
    await rail.press("Home")
    await expectPage(1, 0)
    await page.getByRole("button", { name: "Page 3" }).click()
    await expectPage(3, 1824)
    await rail.press("ArrowLeft")
    await expectPage(2, 912)
    await page.setViewportSize({ width: 1200, height: 640 })
    await expectPage(2, 1212)
    await rail.press("End")
    await expectPage(3, 1818)
    await rail.press("ArrowLeft")
    await expectPage(2, 1212)
    const still = page.locator('[data-rail="static"]')
    await still.hover()
    await page.mouse.wheel(180, 0)
    assert.equal(await still.evaluate((el) => el.scrollLeft), 0)
  })
})

test("one wide touch swipe reaches only the next pair of fixed-width posters", async () => {
  await withFixture(
    Rails,
    async (page, hydrate) => {
      await page.setViewportSize({ width: 385, height: 700 })
      await hydrate()
      const dash = page.locator(".vega-carousel-dash").first()
      await checkNarrowHeader(page, 16)
      assert.equal((await dash.boundingBox())?.width, 16)
      assert.equal((await dash.locator("span").boundingBox())?.width, 12)
      const row = page.locator("#preview")
      const cdp = await page.context().newCDPSession(page)
      async function swipe(direction: number, expected: number, span = 0.84) {
        const frame = (await row.boundingBox())!
        const point = (x: number) => ({
          x: frame.width * (0.5 + direction * x),
          y: frame.y + 40,
        })
        const landed = await trackLanding(row)
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [point(0.42)],
        })
        for (let i = 1; i <= 8; i++) {
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [point(0.42 - (i * span) / 8)],
          })
        }
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        })
        await landed()
        assert.equal(await row.evaluate((node) => node.scrollLeft), expected)
      }
      await swipe(1, 288, 0.17)
      await swipe(-1, 0, 0.17)
      await swipe(1, 288)
      await swipe(1, 499)
      await swipe(-1, 288)
      await swipe(-1, 0)
      await cdp.detach()
    },
    true
  )
})

test("a collection rail preserves its opening item and pages with keyboard direction", async () => {
  await withFixture(Rails, async (page, hydrate) => {
    await page.setViewportSize({ width: 900, height: 640 })
    await hydrate()
    const rail = page.locator('[data-rail="collection"]')
    const offset = () => rail.evaluate((node) => node.scrollLeft)
    await page.waitForFunction(
      () =>
        document.querySelector('[data-rail="collection"]')?.scrollLeft === 1216
    )
    await rail.press("ArrowLeft")
    assert.equal(await offset(), 912)
    const later = page.locator('[data-rail="later"]')
    assert.equal(await later.evaluate((node) => node.scrollLeft), 1520)
    await later.hover()
    await page.mouse.wheel(1200, 0)
    await page.waitForFunction(
      () => document.querySelector('[data-rail="later"]')?.scrollLeft === 1824
    )
    await rail.press("ArrowRight")
    assert.equal(await offset(), 1824)
    await rail.press("Home")
    assert.equal(await offset(), 0)
    await rail.evaluate((node) => {
      node.setAttribute("dir", "rtl")
    })
    await rail.press("ArrowLeft")
    assert.equal(await offset(), -912)
    await rail.press("End")
    assert.ok(Math.abs((await offset()) + 4560) <= 1)
  })
})

test("rail gestures leave zoom and vertical scroll alone and reverse before the first page settles", async () => {
  await withFixture(Rails, async (page, hydrate) => {
    await page.setViewportSize({ width: 900, height: 640 })
    await hydrate()
    const rail = page.locator('[data-rail="shelf"]')
    await page.evaluate(() => {
      document.body.style.minHeight = "2000px"
    })
    await rail.hover()
    await page.mouse.wheel(4, 120)
    await page.waitForFunction(() => window.scrollY >= 100)
    assert.equal(await rail.evaluate((node) => node.scrollLeft), 0)
    await rail.press("ArrowRight")
    const outcomes = await rail.evaluate((node) =>
      [
        { deltaY: 80, deltaX: 0 },
        { deltaY: 3, deltaX: 15 },
        { deltaX: 100, ctrlKey: true },
      ].map((input) =>
        node.dispatchEvent(
          new WheelEvent("wheel", { cancelable: true, ...input })
        )
      )
    )
    assert.deepEqual(outcomes, [true, true, true])
    await rail.hover()
    await page.mouse.wheel(80, 0)
    await page.mouse.wheel(-80, 0)
    await page.waitForFunction(
      () => document.querySelector('[data-rail="shelf"]')?.scrollLeft === 912
    )
    await page.waitForTimeout(200)
    assert.equal(await rail.evaluate((node) => node.scrollLeft), 912)
    await page.mouse.wheel(640, 0)
    await page.waitForFunction(
      () => document.querySelector('[data-rail="shelf"]')!.scrollLeft > 912
    )
    await page.getByRole("button", { name: "Page 1", exact: true }).click()
    await page.waitForFunction(
      () => document.querySelector('[data-rail="shelf"]')?.scrollLeft === 0
    )
  })
})

test("a measured skeleton gives way to interactive content without moving the next row", async () => {
  await withFixture(Loading, async (page, hydrate) => {
    const bone = page.locator('[data-slot="skeleton"]')
    const after = page.locator("#after")
    const slot = page.locator("[aria-busy]")
    const load = page.getByText("Load", { exact: true })
    const resolve = page.getByText("Resolve")
    const leaving = page.locator("[data-reveal-leaving]")
    const title = page.locator('button[data-vega-type="page-title"]')
    assert.equal(await slot.getAttribute("aria-busy"), "true")
    assert.equal(
      await bone.evaluate((e) => e.closest("[inert]") !== null),
      true
    )
    await hydrate()
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 720 })
      const before = await after.boundingBox()
      const line = await slot.boundingBox()
      assert.equal(
        await bone.evaluate(
          (e) =>
            e.getBoundingClientRect().height ===
            parseFloat(getComputedStyle(e).fontSize)
        ),
        true
      )
      await page.waitForTimeout(175)
      await resolve.click()
      const fade = await leaving.evaluate((el) => {
        const animation = el.getAnimations()[0]
        animation.pause()
        animation.currentTime = 75
        return [
          animation.effect!.getTiming().duration,
          getComputedStyle(el).opacity,
          getComputedStyle(el).pointerEvents,
        ]
      })
      assert.deepEqual(fade, [150, "0.5", "none"])
      assert.equal(await slot.getAttribute("aria-busy"), "false")
      assert.equal(await title.textContent(), "0 results")
      assert.deepEqual(await slot.boundingBox(), line)
      assert.deepEqual(await after.boundingBox(), before)
      await title.click()
      assert.equal(await title.textContent(), "1 results")
      if (width === 390) {
        await load.click()
        assert.equal(await leaving.count(), 0)
        assert.equal(await bone.count(), 1)
      } else {
        await leaving.evaluate((el) => el.getAnimations()[0].play())
        await bone.waitFor({ state: "detached" })
        assert.deepEqual(await after.boundingBox(), before)
      }
    }
    await load.click()
    await resolve.click()
    assert.equal(await bone.count(), 0)
    await page.emulateMedia({ reducedMotion: "reduce" })
    await load.click()
    await page.waitForTimeout(175)
    await resolve.click()
    assert.equal(await bone.count(), 0)
  })
})

test("a portrait rail leaves the raised frame and its outline inside both page edges", async () => {
  await withFixture(Rails, async (page, hydrate) => {
    await page.setViewportSize({ width: 900, height: 720 })
    await hydrate()
    await page.addStyleTag({
      content: '[data-rail="cast"] [data-poster] {aspect-ratio:2 / 3}',
    })
    const rail = page.locator('[data-rail="cast"]')
    const cards = rail.locator("a")
    for (const index of [0, 2, 3, 5, 6, 8, 12, 14, 17]) {
      if (index === 6 || index === 12) await rail.press("ArrowRight")
      const card = cards.nth(index)
      await page.waitForFunction(
        (index) => {
          const card = document.querySelectorAll('[data-rail="cast"] a')[index]
          const x = card.getBoundingClientRect().left
          return Math.abs(x - 20) < 0.5
        },
        Math.floor(index / 6) * 6
      )
      const checkEdges = async () => {
        const frames =
          '[data-rail="cast"] .vega-carousel-cell:nth-child(' +
          (index + 1) +
          ") [data-artwork-frame]"
        assert.deepEqual(await page.evaluate(auditVegaLayout, { frames }), [])
      }
      await checkEdges()
      await card.hover()
      await page.waitForFunction(() => {
        const link = document.querySelector('[data-rail="cast"] a:hover')
        return link && getComputedStyle(link).translate === "0px -2px"
      })
      await checkEdges()
      await page.mouse.down()
      await card.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      await checkEdges()
      const edges = await card.evaluate((node) => {
        const box = node.getBoundingClientRect()
        const rail = node.closest("[data-rail]")!.getBoundingClientRect()
        return [
          box.top - rail.top,
          box.left - rail.left,
          rail.right - box.right,
          rail.bottom - box.bottom,
        ]
      })
      assert.equal(
        await card.evaluate((node) => getComputedStyle(node).scale),
        "0.98"
      )
      await page.mouse.move(1, 1)
      await page.mouse.up()
      assert.ok(
        edges.every((space) => space >= 1),
        JSON.stringify(edges)
      )
    }
  })
})

test("small joined actions have separate 48px touch targets", async () => {
  await withFixture(
    Refinements,
    async (page, hydrate) => {
      await hydrate()
      await page.setViewportSize({ width: 375, height: 812 })
      for (const label of ["Grid", "List"]) {
        const action = page.getByText(label, { exact: true })
        const rect = (await action.boundingBox())!
        assert.ok(rect.height >= 48 && rect.width >= 48)
        await page.touchscreen.tap(
          label === "Grid" ? rect.x + rect.width - 2 : rect.x + 2,
          rect.y + rect.height / 2
        )
        assert.equal(await action.getAttribute("aria-pressed"), "true")
      }
    },
    true
  )
})

test("joined toggles retain their seam through hover, press and keyboard selection", async () => {
  await withFixture(Refinements, async (page, hydrate) => {
    await hydrate()
    const first = page.getByText("Grid", { exact: true })
    const second = page.getByText("List", { exact: true })
    const bounds = () =>
      Promise.all([first.boundingBox(), second.boundingBox()])
    const initial = await bounds()
    assert.equal(initial[0]!.x + initial[0]!.width, initial[1]!.x)
    for (const action of [
      () => first.hover(),
      () => page.mouse.down(),
      () => page.mouse.up(),
      () => first.press("Space"),
    ]) {
      await action()
      await first.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
      assert.deepEqual(await bounds(), initial)
    }
  })
})

test("intrinsic sizing carries adjacent controls while progress and selection preserve geometry", async () => {
  await withFixture(Refinements, async (page, hydrate) => {
    const slot = page.locator('[data-animated-size="both"]')
    const download = page.getByRole("button", { name: "Download" })
    const row = page.locator('[data-slot="action-group"]').first()
    const before = await row.boundingBox()
    await hydrate()
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLElement>('[data-animated-size="both"]')
          ?.style.width === "48px"
    )
    assert.deepEqual(await row.boundingBox(), before)
    assert.deepEqual(
      await row
        .locator("button")
        .evaluateAll((nodes) =>
          nodes.map((n) => n.getBoundingClientRect().height)
        ),
      [48, 48, 48]
    )
    const progress = () =>
      download.evaluate((node) => [
        parseFloat(getComputedStyle(node, "::after").width),
        node.clientWidth,
      ])
    const [fill, width] = await progress()
    assert.ok(Math.abs(fill - width / 2) < 1)
    const stripe = page.locator('[data-slot="selection-indicator"]')
    assert.equal((await stripe.boundingBox())!.width, 2)
    const x = (await download.boundingBox())!.x
    await page.getByText("Resize").click()
    await page.waitForFunction(
      () =>
        document.querySelector('[data-animated-size="both"]')!.getAnimations()
          .length > 0
    )
    await slot.evaluate((node) => {
      for (const anim of node.getAnimations()) {
        anim.pause()
        anim.currentTime = 75
      }
    })
    const box = (await slot.boundingBox())!
    assert.ok(
      box.width > 48 && box.width < 152 && box.height > 32 && box.height < 80
    )
    assert.ok(
      Math.abs((await download.boundingBox())!.x - x - (box.width - 48)) < 1
    )
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-animated-size="both"]')!
          .getBoundingClientRect().width === 152
    )
    assert.equal((await slot.boundingBox())!.height, 80)
    assert.equal(await stripe.evaluate((n) => getComputedStyle(n).opacity), "0")
    const [complete, after] = await progress()
    assert.equal(after, width)
    assert.ok(Math.abs(complete - width) < 0.5)
  })
})

test("outlined groups share both seams and adaptive controls use the platform surface", async () => {
  await withFixture(Refinements, async (page, hydrate) => {
    await hydrate()
    const group = page.locator('[data-slot="button-group"]')
    const edges = () =>
      group.locator("button").evaluateAll((nodes) =>
        nodes.map((node) => {
          const style = getComputedStyle(node)
          const { left, right } = node.getBoundingClientRect()
          return {
            left,
            right,
            start: style.borderInlineStartColor,
            end: style.borderInlineEndColor,
            scale: style.scale,
          }
        })
      )
    const clear = "rgba(0, 0, 0, 0)"
    const [first, second, third] = await edges()
    const pixels = (await group.screenshot()).toString("base64")
    const strokes = await page.evaluate(
      async ({ pixels, x, seam, end }) => {
        const image = new Image()
        image.src = "data:image/png;base64," + pixels
        await image.decode()
        const canvas = document.createElement("canvas")
        canvas.width = image.width
        canvas.height = image.height
        const ctx = canvas.getContext("2d")!
        ctx.drawImage(image, 0, 0)
        return [x, seam, end].map((position) =>
          Array.from(ctx.getImageData(Math.round(position), 10, 1, 1).data)
        )
      },
      {
        pixels,
        x: 0,
        seam: second.left - first.left,
        end: third.left - first.left,
      }
    )
    // Chromium dithers translucent borders by one channel level.
    for (const seam of strokes.slice(1)) {
      assert.ok(
        seam.every((channel, i) => Math.abs(channel - strokes[0][i]) <= 1),
        JSON.stringify(strokes)
      )
    }
    assert.equal(first.right - second.left, 1)
    assert.equal(second.right - third.left, 1)
    assert.deepEqual(
      [first.end, second.start, second.end, third.start],
      [clear, first.start, clear, first.start]
    )
    await page.getByText("Second").hover()
    await group.evaluate((n) =>
      Promise.all(n.getAnimations({ subtree: true }).map((a) => a.finished))
    )
    const hot = await edges()
    assert.equal(hot[1].scale, "none")
    assert.equal(hot[1].end, hot[1].start)
    assert.equal(hot[2].start, clear)
    await page.getByText("Details").click()
    await page.getByText("Available offline").waitFor()
    for (const [name, kind] of [
      ["Desktop", "popup"],
      ["Compact", "sheet"],
    ]) {
      await page.getByText(name).click()
      const surface = page.locator(`[data-vega-motion="${kind}"]`)
      await surface.waitFor()
      assert.match(await surface.innerText(), /Original language/)
      await page.keyboard.press("Escape")
      await surface.waitFor({ state: "hidden" })
    }
  })
})

test("a popup visibly enters from its anchor and survives an interrupted close", async () => {
  await withFixture(Motion, async (page, hydrate) => {
    await hydrate()
    const trigger = page.getByRole("button", { name: "Search", exact: true })
    await trigger.click()
    const panel = page.locator('[data-vega-motion="popup"]')
    await page.waitForFunction(
      () =>
        document.querySelector('[data-vega-motion="popup"]')?.getAnimations()
          .length
    )
    const frame = await panel.evaluate((node) => {
      for (const motion of node.getAnimations()) {
        motion.pause()
        motion.currentTime = 75
      }
      const style = getComputedStyle(node)
      return [
        Number(style.opacity),
        Number(style.scale),
        parseFloat(style.translate.split(" ")[1]),
      ]
    })
    assert.ok(
      frame[0] > 0 &&
        frame[0] < 1 &&
        frame[1] > 0.96 &&
        frame[1] < 1 &&
        Math.abs(frame[2]) > 0 &&
        Math.abs(frame[2]) < 6,
      JSON.stringify(frame)
    )
    await panel.evaluate((node) =>
      node.getAnimations().forEach((a) => a.play())
    )
    const close = page.getByRole("button", { name: "Close search" })
    await close.click()
    await trigger.click()
    await panel.waitFor()
    await page.waitForFunction(() => {
      const node = document.querySelector('[data-vega-motion="popup"]')
      return (
        node &&
        getComputedStyle(node).opacity === "1" &&
        !node.getAnimations().length
      )
    })
  })
})

test("pressing an absolutely positioned media card preserves its center and neighboring layout", async () => {
  await withFixture(Rails, async (page, hydrate) => {
    await hydrate()
    await page.addStyleTag({
      content: `
      [data-rail="cast"] .vega-carousel-cell {position:relative;height:96px}
      [data-rail="cast"] a {position:absolute;inset:8px;}
    `,
    })
    const card = page.locator('[data-rail="cast"] a').first()
    await card.evaluate((node) => node.after(document.createElement("span")))
    const geometry = () =>
      card.evaluate((node) => {
        const box = node.getBoundingClientRect()
        return [
          getComputedStyle(node).position,
          box.x + box.width / 2,
          box.y + box.height / 2,
          node.nextElementSibling!.getBoundingClientRect().y,
        ]
      })
    await card.hover()
    await card.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
    const resting = await geometry()
    await page.mouse.down()
    await card.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
    const pressed = await geometry()
    await page.mouse.up()
    assert.equal(pressed[0], "absolute")
    for (const index of [1, 2, 3])
      assert.ok(Math.abs(Number(resting[index]) - Number(pressed[index])) < 0.1)
  })
})

for (const touch of [false, true]) {
  test(`mixed controls align before and after wrapping on ${touch ? "touch" : "desktop"}`, async () => {
    await withFixture(
      Refinements,
      async (page, hydrate) => {
        await hydrate()
        for (const width of [1280, 640, 390, 360, 320]) {
          await page.setViewportSize({ width, height: 900 })
          await page.getByText("Resize", { exact: true }).click()
          assert.deepEqual(
            await page.evaluate(auditVegaLayout, { rows: "#peers" }),
            []
          )
          const boxes = await page
            .locator("#peers > [data-slot]:visible")
            .evaluateAll((elements) =>
              elements
                .filter((el) => getComputedStyle(el).position !== "absolute")
                .map((el) => el.getBoundingClientRect().toJSON())
            )
          assert.equal(boxes.length, 7, JSON.stringify(boxes))
          const painted = await page
            .locator("#peers > button[data-button-variant]")
            .evaluateAll((buttons) =>
              buttons.map((button) => getComputedStyle(button).backgroundClip)
            )
          assert.deepEqual(painted, ["border-box", "border-box"])
          const top = boxes[0].top
          const height = touch ? 48 : 40
          for (const box of boxes) {
            assert.equal(box.height, height, JSON.stringify(boxes))
            assert.equal((box.top - top) % (height + 8), 0)
            assert.ok(box.right <= width)
          }
          assert.equal(boxes.at(-1).top > top, width < 1280)
          for (const [index, box] of boxes.entries()) {
            const previous = boxes[index - 1]
            const nextX = previous?.top === box.top ? previous.right + 8 : 24
            assert.ok(Math.abs(box.left - nextX) < 1, JSON.stringify(boxes))
          }
        }
      },
      touch
    )
  })
}

// Check the paint itself. An invisible border or a clipped SVG can leave
// getBoundingClientRect() unchanged even when a control looks wrong.
test("hero actions paint full-height plates and centered, visible glyphs", async () => {
  await withFixture(Hero, async (page, hydrate) => {
    await hydrate()
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.addStyleTag({
      content: ".vega-hero-actions { background: black }",
    })
    const watchlist = page.getByRole("button", {
      name: "Watchlist",
      exact: true,
    })
    for (const width of [960, 390, 320]) {
      await page.setViewportSize({ width, height: 600 })
      for (let state = 0; state < 2; state++) {
        await page.mouse.move(0, 0)
        const row = page.locator(".vega-hero-actions")
        const controls = await row
          .locator("button:not(.vega-hero-controls *)")
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const box = node.getBoundingClientRect()
              const parent = node
                .closest(".vega-hero-actions")!
                .getBoundingClientRect()
              const svg = node.querySelector("svg")!.getBoundingClientRect()
              return {
                left: box.left - parent.left,
                height: box.height,
                iconX: svg.left + svg.width / 2 - parent.left,
                iconY: svg.top + svg.height / 2 - parent.top,
                iconWidth: svg.width,
              }
            })
          )
        assert.equal(controls.length, 3)
        const image = await row.screenshot({ animations: "disabled" })
        const results = await page.evaluate(
          async ({ png, controls }) => {
            const img = new Image()
            img.src = "data:image/png;base64," + png
            await img.decode()
            const canvas = document.createElement("canvas")
            canvas.width = img.width
            canvas.height = img.height
            const ctx = canvas.getContext("2d")!
            ctx.drawImage(img, 0, 0)
            const pixels = ctx.getImageData(0, 0, img.width, img.height).data
            return controls.map(({ left, iconX, iconWidth }) => {
              const edge = Math.round(left + 5)
              const fill = pixels[(24 * img.width + edge) * 4]
              const ink: number[] = []
              const plate: number[] = []
              for (let y = 0; y < img.height; y++) {
                if (pixels[(y * img.width + edge) * 4] !== fill) continue
                plate.push(y)
                for (
                  let x = Math.floor(iconX - iconWidth / 2);
                  x < iconX + iconWidth / 2;
                  x++
                ) {
                  if (Math.abs(pixels[(y * img.width + x) * 4] - fill) > 60)
                    ink.push(y)
                }
              }
              return {
                height: plate.length,
                fill,
                center:
                  (Math.min(...ink) + Math.max(...ink) + 1) / 2 - plate[0],
              }
            })
          },
          { png: image.toString("base64"), controls }
        )
        for (const [index, result] of results.entries()) {
          const detail = JSON.stringify({ width, state, index, result })
          assert.equal(controls[index].height, 48, detail)
          assert.ok(Math.abs(controls[index].iconY - 24) <= 1, detail)
          assert.ok(result.fill > 0, detail)
          assert.equal(result.height, 48, detail)
          assert.ok(Math.abs(result.center - 24) <= 1, detail)
        }
        await watchlist.click()
      }
    }
  })
})

test("layout audit catches mismatched rows, doubled gutters, clipped rings and angled progress", async () => {
  await withFixture(Refinements, async (page, hydrate) => {
    await hydrate()
    await page.evaluate(() => {
      document.body.insertAdjacentHTML(
        "beforeend",
        `
        <section class="audit-peer" id="clip" style="overflow:hidden">
          <div id="frame" style="height:32px"></div>
        </section>
        <section class="audit-peer" style="margin-inline:16px">
          <div id="mixed" style="display:flex;gap:13px">
            <button id="empty-icon" style="display:flex;gap:6px;height:40px"><span style="width:12px"></span>One</button>
            <button style="height:44px">Two</button>
          </div>
          <div id="track" style="margin-inline:8px;height:4px;border-radius:4px;transform:skewX(-14deg)"></div>
        </section>`
      )
    })
    const problems = await page.evaluate(auditVegaLayout, {
      rows: "#mixed",
      centeredLabels: "#empty-icon",
      gutters: [".audit-peer"],
      frames: "#frame",
      tracks: "#track",
      flushTo: ".audit-peer",
    })
    for (const issue of [
      "label insets",
      "off-grid gap",
      "heights",
      "left edges",
      "right edges",
      "clips",
      "rounded ends",
      "angled",
      "track edges",
    ])
      assert.ok(
        problems.some((p) => p.includes(issue)),
        JSON.stringify(problems)
      )
  })
})

test("a pointer dismissal paints an intermediate frame before a dialog or sheet detaches", async () => {
  await withFixture(Motion, async (page, hydrate) => {
    await hydrate()
    for (const [name, kind] of [
      ["Details", "dialog"],
      ["Settings", "sheet"],
    ]) {
      await page.getByRole("button", { name, exact: true }).click()
      const panel = page.locator('[data-vega-motion="' + kind + '"]')
      await panel.waitFor()
      await page.waitForFunction((kind) => {
        const node = document.querySelector('[data-vega-motion="' + kind + '"]')
        return (
          node &&
          getComputedStyle(node).opacity === "1" &&
          !node.getAnimations().length
        )
      }, kind)
      const sample = await panel.evaluateHandle((node) => {
        const frame = { opacity: 1, connected: false }
        node.addEventListener("transitionrun", (event) => {
          if (
            event.target !== node ||
            !(event instanceof TransitionEvent) ||
            event.propertyName !== "opacity"
          )
            return
          const fade = node
            .getAnimations()
            .find(
              (a) =>
                a instanceof CSSTransition && a.transitionProperty === "opacity"
            )
          if (!fade?.effect) return
          fade.currentTime = Number(fade.effect.getTiming().duration) / 2
          frame.opacity = Number(getComputedStyle(node).opacity)
          frame.connected = node.isConnected
        })
        return frame
      })
      await panel.getByRole("button", { name: "Close", exact: true }).click()
      await panel.waitFor({ state: "detached" })
      const frame = await sample.jsonValue()
      assert.ok(
        frame.connected && frame.opacity > 0 && frame.opacity < 1,
        kind + JSON.stringify(frame)
      )
      await sample.dispose()
    }
  })
})

test("pointer tab changes move the same indicator both ways", async () => {
  await withFixture(Controls, async (page, hydrate) => {
    await hydrate()
    const line = page.locator("[data-slot=tabs-indicator][data-visible]")
    const original = await line.elementHandle()
    assert.ok(original)
    await original.evaluate((node) => {
      node.addEventListener("transitionrun", (event) => {
        if (
          event instanceof TransitionEvent &&
          event.propertyName === "translate"
        )
          node.dataset.moved = "true"
      })
    })
    for (const index of [1, 2, 0]) {
      await original.evaluate((node) => node.removeAttribute("data-moved"))
      await page.getByRole("tab").nth(index).click()
      await page.waitForFunction(
        (node) => !node.isConnected || node.dataset.moved === "true",
        original
      )
      assert.equal(await original.evaluate((node) => node.isConnected), true)
      await line.evaluate((node) =>
        Promise.all(node.getAnimations().map((a) => a.finished))
      )
    }
  })
})

test("fitted filters resize with their neighbours and settled panels release clipping", async () => {
  await withFixture(Fitting, async (page, hydrate) => {
    await hydrate()
    const filter = page.locator("#filter")
    const season = page.locator("#season")
    const width = () => filter.evaluate((el: HTMLElement) => el.offsetWidth)
    const initial = await width()
    assert.equal(
      await page
        .locator("#field")
        .evaluate((el: HTMLElement) => el.offsetWidth),
      368
    )
    const caps = await page
      .locator("[data-action-label=status]")
      .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).maxWidth))
    assert.deepEqual(caps, ["148px", "148px"])
    await filter.click()
    await page.waitForFunction(
      () => document.getElementById("season")?.offsetWidth === 256
    )
    assert.ok((await width()) > initial)
    assert.ok(
      await season.evaluate(
        (el) =>
          el.querySelector("svg")!.getBoundingClientRect().right <
          el.getBoundingClientRect().right
      )
    )
    await filter.click()
    await page.waitForFunction(
      (w) => document.getElementById("filter")?.offsetWidth === w,
      initial
    )
    const trigger = page.getByRole("button", { name: "Details" })
    await trigger.click()
    const panel = page.locator("[data-vega-motion=accordion]")
    await panel.waitFor()
    await page.waitForFunction(
      () =>
        getComputedStyle(
          document.querySelector("[data-vega-motion=accordion]")!
        ).overflow === "visible"
    )
    await trigger.click()
    await page.waitForFunction(() =>
      document
        .querySelector("[data-vega-motion=accordion]")
        ?.hasAttribute("data-ending-style")
    )
    assert.equal(
      await panel.evaluate((el) => getComputedStyle(el).overflow),
      "clip"
    )
    await trigger.click()
    await page.waitForFunction(() => {
      const el = document.querySelector("[data-vega-motion=accordion]")
      return (
        el &&
        getComputedStyle(el).overflow === "visible" &&
        el.clientHeight >= 96
      )
    })
  })
})
