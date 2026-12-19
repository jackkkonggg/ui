/**
 * Carousel keys, restated from web ui-sdk (`components/carousel/carousel-keyboard` and `carousel-layout`), which keeps
 * them internal. The contract cases check them against the real web component.
 */
import type {
  CarouselOrientation,
  HeroControlsProps,
} from "./carousel.types.js"

export type CarouselKeyOptions = {
  /** How many pages there are. */
  count: number
  loop?: boolean
  /** @defaultValue "horizontal" */
  orientation?: CarouselOrientation
  direction?: "ltr" | "rtl"
}

/** The keys a carousel handles on its orientation's axis, plus Home and End. */
export function carouselKeys(orientation: CarouselOrientation = "horizontal") {
  return orientation === "vertical"
    ? (["ArrowUp", "ArrowDown", "Home", "End"] as const)
    : (["ArrowLeft", "ArrowRight", "Home", "End"] as const)
}

/** The next page from `page` (from 1), stopping at the ends unless `loop` wraps it, in a carousel of `count` pages. */
export function stepPage(
  page: number,
  by: 1 | -1,
  count: number,
  loop = false
) {
  const next = page + by
  if (next >= 1 && next <= count) return next
  if (!loop || count < 2) return page
  return next < 1 ? count : 1
}

/**
 * The page `key` moves to from `page`, or `undefined` when the carousel doesn't handle the key. The arrows on its axis
 * step a page (right-to-left swaps Left and Right), Home and End go to the first and last pages, and the arrows across
 * the axis do nothing. Hosts ignore keys with a modifier held, and keys from inside a text field or a widget with its
 * own arrows, such as a slider or tabs.
 */
export function carouselKey(
  page: number,
  key: string,
  {
    count,
    loop = false,
    orientation = "horizontal",
    direction = "ltr",
  }: CarouselKeyOptions
): number | undefined {
  if (count < 1) return undefined
  if (key === "Home") return 1
  if (key === "End") return count
  const rtl = direction === "rtl"
  const forward =
    orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
  const backward =
    orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
  if (key === forward) return stepPage(page, 1, count, loop)
  if (key === backward) return stepPage(page, -1, count, loop)
  return undefined
}

/** Keep a navigable page even while the host replaces a skipped current slide. */
export function heroState(
  {
    slides,
    active,
    skipped,
    intervalMs = 8000,
    label = "Featured titles",
    playing,
    running,
    playLabel = "Play carousel",
    pauseLabel = "Pause carousel",
  }: HeroControlsProps,
  tracking: boolean
) {
  const visible = slides.flatMap(({ key }, index) =>
    skipped?.has(key) ? [] : [index]
  )
  const selected = visible.indexOf(active)
  return {
    visible,
    selected,
    page: Math.max(0, selected) + 1,
    label,
    toggleLabel: playing ? pauseLabel : playLabel,
    intervalMs,
    advancing: playing && running && !tracking,
  }
}
