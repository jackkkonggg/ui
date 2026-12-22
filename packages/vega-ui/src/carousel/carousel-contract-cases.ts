/** Keyboard cases for Carousel, measured on the web registry component with one slide per page. */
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

export const carouselKeyCases: readonly CarouselKeyCase[] = [
  {
    name: "Arrows step a page and stop at the ends, Home and End jump",
    props: {},
    count: 4,
    keys: [
      "ArrowRight",
      "ArrowRight",
      "End",
      "ArrowRight",
      "Home",
      "ArrowLeft",
    ],
    pages: [2, 3, 4, 1],
  },
  {
    name: "A horizontal carousel ignores ArrowDown",
    props: {},
    count: 4,
    keys: ["ArrowDown", "ArrowUp"],
    pages: [],
  },
  {
    name: "A looping carousel wraps both ways",
    props: { loop: true },
    count: 4,
    keys: ["ArrowLeft", "ArrowRight"],
    pages: [4, 1],
  },
  {
    name: "A vertical carousel moves on ArrowUp and ArrowDown",
    props: { orientation: "vertical" },
    count: 4,
    keys: ["ArrowDown", "ArrowRight", "ArrowUp"],
    pages: [2, 1],
  },
  {
    name: "Right-to-left swaps Left and Right",
    props: {},
    direction: "rtl",
    count: 4,
    keys: ["ArrowLeft", "ArrowRight", "ArrowRight"],
    pages: [2, 1],
  },
]
