import { carouselKey } from "./carousel-model"
import type { CarouselOrientation } from "./carousel.types"

export type CarouselKeyCase = Readonly<{
  name: string
  props: Readonly<{ loop?: boolean; orientation?: CarouselOrientation }>
  direction?: "ltr" | "rtl"
  /** How many slides, one per page. Focus starts in the first. */
  count: number
  keys: readonly string[]
  /** Every `onPageChange` call, in order. */
  pages: readonly number[]
}>

/** Replays a case through the model. */
export function replayCarouselCase(c: CarouselKeyCase): { pages: number[] } {
  let page = 1
  const pages: number[] = []
  for (const key of c.keys) {
    const next = carouselKey(page, key, {
      count: c.count,
      loop: c.props.loop,
      orientation: c.props.orientation,
      direction: c.direction,
    })
    if (next === undefined || next === page) continue
    page = next
    pages.push(page)
  }
  return { pages }
}
