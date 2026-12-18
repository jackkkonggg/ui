const button = "button"
export const actions = {
  "button-demo": button,
  "accordion-demo": "button[aria-expanded=false]",
  "collapsible-demo": button,
  "switch-demo": "#airplane-mode",
  "checkbox-demo": "#terms",
  "tabs-demo": "[role=tab]:nth-of-type(2)",
  "dialog-demo": button,
  "popover-demo": button,
  "select-demo": "[role=combobox]",
  "sheet-demo": button,
  "drawer-demo": button,
  "dropdown-menu-demo": button,
  "tooltip-demo": button,
  "hover-card-demo": button,
  "alert-dialog-demo": button,
  "toggle-demo": button,
}
export async function motion(page, name, capture) {
  const target =
    name === "accordion-demo"
      ? page.getByText("Shipping Details", { exact: true })
      : page.locator(actions[name]).first()
  const hover = ["tooltip-demo", "hover-card-demo", "button-demo"].includes(
    name
  )
  await page.mouse.move(1, 1)
  if (!hover && name !== "toggle-demo") {
    await target.focus()
    await page.waitForTimeout(400)
  }
  await page.evaluate(() => {
    window.tracks = []
    window.scanning = true
    function scan() {
      for (const a of document.getAnimations()) {
        if (
          window.tracks.includes(a) ||
          !Number.isFinite(a.effect.getTiming().iterations)
        )
          continue
        a.pause()
        a.currentTime = 0
        window.tracks.push(a)
      }
      if (window.scanning) requestAnimationFrame(scan)
    }
    requestAnimationFrame(scan)
  })
  if (hover) await target.hover()
  else if (name === "toggle-demo") await target.hover()
  else
    await page.keyboard.press(
      name === "checkbox-demo" || name === "switch-demo" ? "Space" : "Enter"
    )
  await page.waitForTimeout(hover ? 900 : 300)
  const count = await page.evaluate(() => {
    window.scanning = false
    window.auditMotion = window.tracks
      .map((a) => [
        a.effect.target?.localName,
        a.effect.target?.getAttribute("data-slot"),
        a.effect.getTiming(),
        a.effect.getKeyframes(),
      ])
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
    return window.tracks.length
  })
  if (!count) throw Error("No measured animation")
  for (const percent of [0, 10, 25, 50, 75, 90, 100]) {
    await page.evaluate(async (p) => {
      for (const a of window.tracks)
        a.currentTime = (a.effect.getComputedTiming().endTime * p) / 100
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      )
    }, percent)
    await capture("frame-" + percent, true)
  }
}

export async function playback(page, name, capture, save) {
  const target =
    name === "accordion-demo"
      ? page.getByText("Shipping Details", { exact: true })
      : page.locator(actions[name]).first()
  const hover = [
    "button-demo",
    "tooltip-demo",
    "hover-card-demo",
    "toggle-demo",
  ].includes(name)
  const toggle = [
    "accordion-demo",
    "collapsible-demo",
    "checkbox-demo",
    "switch-demo",
  ].includes(name)
  await page.evaluate(() => {
    window.framesSeen = []
    window.auditMotion = []
    const tracked = new WeakSet()
    function sample(t) {
      const active = document.activeElement
      const animations = document.getAnimations().map((a) => {
        const el = a.effect.target
        if (!tracked.has(a)) {
          tracked.add(a)
          const { duration, delay, easing, iterations } = a.effect.getTiming()
          window.auditMotion.push([
            el.localName,
            el.getAttribute("data-slot"),
            a.animationName || a.transitionProperty,
            duration,
            delay,
            easing,
            iterations,
          ])
        }
        const c = getComputedStyle(el)
        return [
          el.getAttribute("data-slot"),
          a.animationName || a.transitionProperty,
          a.currentTime,
          c.opacity,
          c.transform,
          c.translate,
          c.scale,
          c.height,
          c.boxShadow,
        ]
      })
      window.framesSeen.push([t, active.getAttribute("data-slot"), animations])
      if (window.framesSeen.length < 500) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  const open = async () =>
    hover
      ? target.hover()
      : target.press(
          ["switch-demo", "checkbox-demo"].includes(name) ? "Space" : "Enter"
        )
  const close = async () =>
    hover
      ? page.mouse.move(1, 1)
      : toggle
        ? open()
        : name === "tabs-demo"
          ? page.getByRole("tab").first().click()
          : page.keyboard.press("Escape")
  const snapshot = async (phase) => {
    await page.evaluate(() =>
      window.auditMotion.sort((a, b) =>
        JSON.stringify(a).localeCompare(JSON.stringify(b))
      )
    )
    await capture(phase)
    await page.evaluate(() => {
      window.auditMotion = []
    })
  }
  await open()
  await page.waitForTimeout(1000)
  await snapshot("opened")
  await close()
  await page.waitForTimeout(750)
  await snapshot("closed")
  await open()
  await page.waitForTimeout(hover ? 450 : 55)
  await close()
  await page.waitForTimeout(800)
  await snapshot("interrupted")
  const frames = await page.evaluate(() => window.framesSeen)
  save(frames)
  if (!frames.some((f) => f[2].length)) throw Error("No motion observed")
}
