const button = (page) => page.getByRole("button").first()
const visible = (locator) =>
  locator.waitFor({ state: "visible", timeout: 3500 })
const hidden = (locator) => locator.waitFor({ state: "hidden", timeout: 3500 })

async function keys(page, capture, states) {
  for (const [state, sequence] of Object.entries(states)) {
    for (const key of sequence.split(" ")) await page.keyboard.press(key)
    await capture(state)
  }
}

async function drag(page, target, dx, dy, capture) {
  await target.hover()
  const { x, y, width, height } = await target.boundingBox()
  await page.mouse.down()
  await page.mouse.move(x + width / 2 + dx, y + height / 2 + dy, { steps: 8 })
  await capture("dragging")
  await page.mouse.up()
  await capture("released")
}

function overlay(selector) {
  return async (page, capture) => {
    const panel = page.locator(selector).first()
    await button(page).press("Enter")
    await visible(panel)
    await capture("open")
    await keys(page, capture, { reverse: "Shift+Tab", forward: "Tab Tab" })
    await page.keyboard.press("Escape")
    await hidden(panel)
    await capture("restored")
    await button(page).click()
    await visible(panel)
    await capture("pointer-reopen")
    const { width, height } = page.viewportSize()
    await page.mouse.click(width - 3, height - 3)
    await capture("corner-click")
  }
}

function hoverSurface(selector) {
  return async (page, capture) => {
    const panel = page.locator(selector).first()
    await button(page).hover()
    await visible(panel)
    await capture("hover-open")
    await page.keyboard.press("Escape")
    await hidden(panel)
    await capture("dismissed")
    await page.mouse.move(2, 2)
    await button(page).hover()
    await visible(panel)
    const { width, height } = page.viewportSize()
    await page.mouse.move(width - 2, height - 2, { steps: 4 })
    await hidden(panel)
    await capture("leave")
  }
}

async function carousel(page, capture) {
  const next = page.getByText("Next slide", { exact: true }).locator("..")
  const viewport = page.locator("[data-slot=carousel-viewport]")
  async function settled(state) {
    await viewport.evaluate(async (element) => {
      let last
      let stable = 0
      for (let i = 0; i < 180; i++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const offset = element.scrollLeft + element.scrollTop
        stable = last === offset ? stable + 1 : 0
        if (stable >= 6) return
        last = offset
      }
      throw Error("Carousel did not settle")
    })
    await capture(state)
  }
  await next.click()
  await settled("next")
  await viewport.press("End")
  await settled("last")
  await page.getByText("Previous slide", { exact: true }).locator("..").click()
  await settled("previous")
  await viewport.press("Home")
  await settled("home")
}

async function toggle(page, capture) {
  await button(page).click()
  await capture("pressed")
  await button(page).press("Space")
  await capture("released")
}

export const flows = {
  "settings-01": async (page, capture) => {
    const input = page.getByLabel("Provider name")
    await input.fill("  ")
    await visible(page.getByText("Enter a provider name."))
    await capture("invalid")
    await input.fill("Example provider")
    await page.getByRole("combobox").press("Enter")
    await visible(page.getByRole("listbox"))
    await capture("languages")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    const save = page.getByRole("button", { name: "Save changes" })
    await save.press("Enter")
    const cancel = page.getByRole("button", { name: "Cancel" })
    await visible(cancel)
    await capture("confirm")
    if (!(await cancel.evaluate((e) => e === document.activeElement)))
      throw Error("Missing initial focus")
    await cancel.press("Enter")
    await hidden(cancel)
    await capture("cancel")
    if (!(await save.evaluate((e) => e === document.activeElement)))
      throw Error("Missing restored focus")
  },
  "button-demo": async (page, capture) => {
    const target = page.getByRole("button", { name: "Button", exact: true })
    await target.hover()
    await capture("hover")
    await page.mouse.down()
    await capture("active")
    await page.mouse.move(1, 1)
    await page.mouse.up()
    await capture("drag-out")
    await target.focus()
    await keys(page, capture, { icon: "Tab", reverse: "Shift+Tab" })
    await page.keyboard.down("Space")
    await capture("held")
    await page.keyboard.up("Space")
    await capture("release")
  },
  "checkbox-demo": async (page, capture) => {
    await page.locator('label[for="terms"]').click()
    await capture("label-click")
    await page.locator("#terms").press("Space")
    await capture("unchecked")
    const disabled = await page.locator('label[for="toggle"]').boundingBox()
    await page.mouse.click(
      disabled.x + disabled.width / 2,
      disabled.y + disabled.height / 2
    )
    await capture("disabled-label")
  },
  "switch-demo": async (page, capture) => {
    await page.getByText("Airplane Mode").click()
    await capture("label-click")
    await page.locator("#airplane-mode").press("Space")
    await capture("space")
  },
  "toggle-demo": toggle,
  "toggle-group-demo": async (page, capture) => {
    await page.getByLabel("Toggle bold").press("Space")
    await capture("bold")
    await keys(page, capture, {
      adjacent: "ArrowRight",
      both: "Space",
      last: "End",
      first: "Home",
    })
  },
  "radio-group-demo": async (page, capture) => {
    await page.getByText("Default", { exact: true }).click()
    await capture("label-click")
    await page.locator("#r1").focus()
    await keys(page, capture, {
      next: "ArrowDown",
      last: "End",
      wrap: "ArrowDown",
      first: "Home",
    })
  },
  "tabs-demo": async (page, capture) => {
    await page.getByRole("tab", { name: "Account" }).focus()
    await keys(page, capture, {
      next: "ArrowRight",
      activate: "Enter",
      content: "Tab",
      reverse: "Shift+Tab Home Enter",
    })
    await page.getByRole("tab", { name: "Password" }).click()
    await capture("pointer")
  },
  "accordion-demo": async (page, capture) => {
    const trigger = page.getByText("Shipping Details", { exact: true })
    await trigger.click()
    await capture("changed")
    await trigger.press("Space")
    await capture("collapsed")
    await trigger.press("Enter")
    await page.keyboard.press("Enter")
    await page.keyboard.press("Enter")
    await capture("interrupted")
  },
  "collapsible-demo": toggle,
  "tooltip-demo": hoverSurface("[data-vega-motion=popup]"),
  "hover-card-demo": hoverSurface("[data-vega-motion=popup]"),
  "dialog-demo": overlay("[data-vega-motion=dialog]"),
  "alert-dialog-demo": overlay('[role="alertdialog"]'),
  "popover-demo": overlay("[data-vega-motion=popup]"),
  "sheet-demo": overlay("[data-vega-motion=sheet]"),
  "drawer-demo": overlay("[data-slot=drawer-content]"),
  "dropdown-menu-demo": async (page, capture) => {
    await button(page).press("Enter")
    await visible(page.getByText("Invite users"))
    await capture("open")
    await keys(page, capture, {
      end: "End",
      disabled: "ArrowUp",
      typeahead: "i",
    })
    await page.getByText("Invite users").hover()
    await visible(page.getByText("Email", { exact: true }))
    await capture("submenu")
    await page.getByText("Email", { exact: true }).hover()
    await capture("cross-panel")
    await keys(page, capture, { back: "Escape", dismiss: "Escape" })
  },
  "context-menu-demo": async (page, capture) => {
    await page.getByText("Right click here").click({ button: "right" })
    await visible(page.getByText("More Tools"))
    await capture("open")
    await keys(page, capture, {
      disabled: "Home ArrowDown",
      submenu: "ArrowDown ArrowDown ArrowRight",
      back: "Escape",
      dismiss: "Escape",
    })
  },
  "menubar-demo": async (page, capture) => {
    await page.getByText("File", { exact: true }).click()
    await visible(page.getByText("New Tab"))
    await capture("file")
    await keys(page, capture, {
      next: "ArrowRight",
      first: "Home",
      dismiss: "Escape",
    })
  },
  "navigation-menu-demo": async (page, capture) => {
    await page.getByText("Home", { exact: true }).press("ArrowDown")
    await capture("panel")
    await keys(page, capture, {
      returned: "Escape",
      next: "ArrowRight ArrowDown",
      dismiss: "Escape",
    })
  },
  "dropdown-menu-dialog": async (page, capture) => {
    await page.getByLabel("Open menu").click()
    await page.getByText("New File...", { exact: true }).click()
    await visible(page.locator("#filename"))
    await capture("handoff")
    await page.locator("#filename").fill("example.txt")
    await capture("edited")
    await page.getByText("Cancel", { exact: true }).click()
    await capture("cancel")
  },
  "select-demo": async (page, capture) => {
    const trigger = page.getByLabel("Fruit").first()
    await trigger.press("Enter")
    await visible(page.getByText("Apple", { exact: true }))
    await capture("open")
    await keys(page, capture, { end: "End", cancel: "Escape" })
    await trigger.click()
    await page.getByText("Banana", { exact: true }).click()
    await capture("selected")
    await trigger.press("Enter")
    await keys(page, capture, { typeahead: "g", commit: "Enter" })
  },
  "combobox-demo": async (page, capture) => {
    const field = page.getByPlaceholder("Select a framework")
    await field.pressSequentially("nu")
    await visible(page.getByText("Nuxt.js", { exact: true }))
    await capture("filtered")
    await keys(page, capture, { commit: "ArrowDown Enter" })
    await field.fill("zzzzz")
    await visible(page.getByText("No items found."))
    await capture("empty")
    await page.keyboard.press("Escape")
    await capture("dismiss")
  },
  "combobox-popover": async (page, capture) => {
    await button(page).click()
    await page.getByPlaceholder("Change status...").fill("done")
    await capture("filtered")
    await page.getByText("Done", { exact: true }).click()
    await hidden(page.locator("[data-vega-motion=popup]"))
    await capture("committed")
  },
  "command-demo": async (page, capture) => {
    const field = page.getByPlaceholder("Type a command or search...")
    await field.focus()
    await keys(page, capture, { skip: "ArrowDown ArrowDown" })
    await field.fill("prof")
    await capture("filtered")
    await field.fill("zzzzz")
    await visible(page.getByText("No results found."))
    await capture("empty")
    await field.fill("")
    await capture("reset")
  },
  "calendar-demo": async (page, capture) => {
    await page.locator("[data-today][data-value]").first().focus()
    await keys(page, capture, {
      tomorrow: "ArrowRight",
      select: "Enter",
      month: "PageDown",
      year: "Shift+PageUp",
      week: "Home",
    })
  },
  "carousel-demo": carousel,
  "carousel-size": carousel,
  "carousel-orientation": carousel,
  "slider-demo": async (page, capture) => {
    const thumb = page.locator("[data-slot=slider-thumb]").first()
    await page.getByRole("slider").focus()
    await page.keyboard.down("ArrowRight")
    await capture("held")
    await page.keyboard.up("ArrowRight")
    await capture("committed")
    await drag(page, thumb, 34, 0, capture)
    await keys(page, capture, { min: "Home", max: "End" })
  },
  "slider-example": async (page, capture) => {
    await page.getByLabel("Minimum value").first().press("End")
    await capture("collision")
    await page.getByLabel("Maximum value").first().press("ArrowRight")
    await capture("second-thumb")
  },
  "resizable-demo": async (page, capture) => {
    const handles = page.locator("[data-slot=resizable-handle]")
    await handles.first().focus()
    await keys(page, capture, { step: "ArrowRight", large: "Shift+ArrowLeft" })
    await drag(page, handles.first(), 32, 0, capture)
    await handles.nth(1).press("ArrowDown")
    await capture("nested")
  },
  "input-demo": async (page, capture) => {
    const field = page.getByPlaceholder("Email")
    await field.pressSequentially("demo@example.org")
    await capture("typed")
    await field.selectText()
    await capture("selection")
    await page.keyboard.insertText("測試")
    await capture("replacement")
  },
  "input-otp-demo": async (page, capture) => {
    const field = page.getByLabel("Verification code").first()
    await field.pressSequentially("123456")
    await capture("filled")
    await field.press("ControlOrMeta+a")
    await capture("select-all")
    await page.keyboard.type("98")
    await capture("replace")
    await keys(page, capture, { delete: "Backspace", move: "ArrowLeft" })
  },
  "input-group-demo": async (page, capture) => {
    await page.getByText("12 results", { exact: true }).click()
    await capture("addon")
    await page.getByText("Auto", { exact: true }).click()
    await visible(page.getByRole("menu").first())
    await capture("embedded-menu")
    await keys(page, capture, { dismiss: "Escape" })
  },
  "field-demo": async (page, capture) => {
    await page.getByText("Name on Card", { exact: true }).click()
    await page.keyboard.type("Avery Example")
    await capture("label-focus")
    await page.locator("#checkout-exp-month-ts6").click()
    await visible(page.getByText("03", { exact: true }))
    await capture("month")
    await page.getByText("03", { exact: true }).click()
    await capture("selected")
  },
  "form-rhf-demo": async (page, capture) => {
    await page.getByRole("button", { name: "Submit" }).click()
    await visible(page.locator('input[aria-invalid="true"]').first())
    await capture("invalid-focus")
    await page.getByLabel("Bug Title").hover()
    await capture("invalid-hover")
    await page.getByLabel("Bug Title").fill("Example title")
    await capture("partial-recovery")
    await page.getByRole("button", { name: "Reset" }).click()
    await capture("reset")
  },
}
