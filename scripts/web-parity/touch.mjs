export const taps = {
  "select-demo": async (page, capture) => {
    await page.getByLabel("Fruit").first().tap()
    const option = page.getByText("Banana", { exact: true })
    await option.waitFor()
    await capture("open")
    await option.tap()
    await page.getByLabel("Fruit").first().getByText("Banana").waitFor()
    await capture("selected")
  },
  "dialog-demo": async (page, capture) => {
    await page.getByText("Open Dialog", { exact: true }).tap()
    await page.getByRole("dialog").waitFor()
    await capture("open")
    await page.touchscreen.tap(4, 4)
    await page.getByRole("dialog").waitFor({ state: "hidden" })
    await capture("closed")
  },
  "switch-demo": async (page, capture) => {
    await page.getByText("Airplane Mode").tap()
    await page.locator("#airplane-mode[aria-checked=true]").waitFor()
    await capture("label")
  },
  "carousel-demo": async (page, capture) => {
    const next = page.getByText("Next slide", { exact: true }).locator("..")
    await next.tap()
    await page.waitForFunction(
      () =>
        document.querySelector("[data-slot=carousel-viewport]")?.scrollLeft > 0
    )
    await page.waitForTimeout(750)
    await capture("next")
  },
}
