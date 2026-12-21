/** CSS selectors scope comparisons to peers. Each gutter group is independent. */
export type LayoutChecks = {
  rows?: string
  /** Text-only controls whose label must have equal space on both sides. */
  centeredLabels?: string
  gutters?: string[]
  frames?: string
  tracks?: string
  /** Nearest card or button whose bottom and sides must match the track. */
  flushTo?: string
}

/** Run in the rendered document, e.g. page.evaluate(auditVegaLayout, checks).
 * Self-contained so Playwright can serialize it without a runtime dependency. */
export function auditVegaLayout(checks: LayoutChecks = {}): string[] {
  const issues: string[] = []
  const visible = (selector: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
      (el) =>
        el.checkVisibility({ visibilityProperty: true }) && el.offsetWidth > 0
    )
  const label = (el: Element) =>
    el.id ? "#" + el.id : el.getAttribute("data-slot") || el.localName
  const compare = (name: string, values: number[]) => {
    if (Math.max(...values) - Math.min(...values) > 0.5)
      issues.push(name + " differ in px: " + values.join(", "))
  }
  const rows = visible(checks.rows ?? '[data-slot="action-group"]')
  if (checks.rows && !rows.length) issues.push("Missing row " + checks.rows)
  for (const row of rows) {
    const style = getComputedStyle(row)
    for (const gap of new Set([style.rowGap, style.columnGap])) {
      const px = Number.parseFloat(gap)
      if (gap.endsWith("px") && px % (px >= 16 ? 8 : 2) !== 0)
        issues.push(label(row) + " off-grid gap " + gap)
    }
    const controls = Array.from(row.children).filter(
      (child) =>
        child instanceof HTMLElement &&
        child.offsetHeight > 0 &&
        child.matches("button, input, select, [data-slot]") &&
        !["absolute", "fixed"].includes(getComputedStyle(child).position)
    ) as HTMLElement[]
    // Use layout dimensions, so hover scale does not look like a taller control.
    compare(
      label(row) + " heights",
      controls.map((c) => c.offsetHeight)
    )
    for (const [index, a] of controls.entries()) {
      for (const b of controls.slice(index + 1)) {
        if (a.offsetParent !== b.offsetParent) continue
        if (
          Math.abs(a.offsetTop - b.offsetTop) <
          Math.min(a.offsetHeight, b.offsetHeight)
        )
          compare(label(row) + " tops", [a.offsetTop, b.offsetTop])
      }
    }
  }
  if (checks.centeredLabels) {
    const controls = visible(checks.centeredLabels)
    if (!controls.length) issues.push("Missing label " + checks.centeredLabels)
    for (const control of controls) {
      const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      const boxes: DOMRect[] = []
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue
        range.selectNodeContents(node)
        for (const rect of range.getClientRects())
          if (rect.width) boxes.push(rect)
      }
      if (!boxes.length) {
        issues.push(label(control) + " has no visible text")
        continue
      }
      const outer = control.getBoundingClientRect()
      compare(label(control) + " label insets", [
        Math.min(...boxes.map((rect) => rect.left)) - outer.left,
        outer.right - Math.max(...boxes.map((rect) => rect.right)),
      ])
    }
  }
  for (const selector of checks.gutters ?? []) {
    const boxes = visible(selector).map((el) => el.getBoundingClientRect())
    if (boxes.length < 2) issues.push("Need two visible peers for " + selector)
    compare(
      selector + " left edges",
      boxes.map((b) => b.left)
    )
    compare(
      selector + " right edges",
      boxes.map((b) => b.right)
    )
  }
  const trackSelector = checks.tracks ?? '[data-slot="progress-track"]'
  const tracks = visible(trackSelector)
  if ((checks.tracks || checks.flushTo) && !tracks.length)
    issues.push("Missing track " + trackSelector)
  for (const track of tracks) {
    if (checks.flushTo) {
      const frame = track.parentElement?.closest(checks.flushTo)
      if (!frame)
        issues.push(label(track) + " has no " + checks.flushTo + " ancestor")
      else {
        const box = track.getBoundingClientRect()
        const outer = frame.getBoundingClientRect()
        for (const side of ["left", "right", "bottom"] as const)
          compare(label(track) + " " + side + " track edges", [
            box[side],
            outer[side],
          ])
      }
    }
    const style = getComputedStyle(track)
    if (
      [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomLeftRadius,
        style.borderBottomRightRadius,
      ].some((r) => parseFloat(r) !== 0)
    )
      issues.push(label(track) + " has rounded ends")
    const matrix = new DOMMatrixReadOnly(
      style.transform === "none" ? undefined : style.transform
    )
    if (
      matrix.b ||
      matrix.c ||
      (style.rotate !== "none" && parseFloat(style.rotate) !== 0)
    )
      issues.push(label(track) + " is angled")
  }
  if (checks.frames) {
    const frames = visible(checks.frames)
    if (!frames.length) issues.push("Missing frame " + checks.frames)
    for (const frame of frames) {
      const box = frame.getBoundingClientRect()
      for (
        let parent = frame.parentElement;
        parent && parent !== document.body;
        parent = parent.parentElement
      ) {
        const style = getComputedStyle(parent)
        const rect = parent.getBoundingClientRect()
        const left = rect.left + parent.clientLeft
        const top = rect.top + parent.clientTop
        // Reserve the full outer ring, allowing half a CSS pixel for rounding.
        if (
          (style.overflowX !== "visible" &&
            (box.left < left + 0.5 ||
              box.right > left + parent.clientWidth - 0.5)) ||
          (style.overflowY !== "visible" &&
            (box.top < top + 0.5 ||
              box.bottom > top + parent.clientHeight - 0.5))
        )
          issues.push(label(parent) + " clips " + label(frame) + " or its ring")
      }
    }
  }
  return issues
}
