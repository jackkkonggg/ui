// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type {
  CarouselContentProps,
  CarouselItemProps,
  CarouselNextProps,
  CarouselPreviousProps,
  CarouselProps,
} from "@jackkkonggg/vega-ui/carousel"
import { carouselKeyCases } from "@jackkkonggg/vega-ui/carousel/contract-cases"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import { describe, expect, it } from "vitest"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./bases/ui-sdk/ui/carousel"
import {
  installContractHarness,
  mountOnWeb,
  pressKeyOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebCarouselMeetsContract = [
  Expect<Conforms<Props<typeof Carousel>, CarouselProps>>,
  Expect<Conforms<Props<typeof CarouselContent>, CarouselContentProps>>,
  Expect<Conforms<Props<typeof CarouselItem>, CarouselItemProps>>,
  Expect<Conforms<Props<typeof CarouselPrevious>, CarouselPreviousProps>>,
  Expect<Conforms<Props<typeof CarouselNext>, CarouselNextProps>>,
]

installContractHarness()

/**
 * jsdom lays nothing out, so ui-sdk finds no pages. Give each slide a 100px box in a row (or a column) inside a 100px
 * viewport, as a browser would for one slide per page. A right-to-left row runs leftwards from the viewport's start.
 */
const SLIDE = 100
function stubLayout() {
  const slot = (el: HTMLElement) => el.getAttribute("data-slot")
  const vertical = (el: HTMLElement) =>
    el.closest('[data-orientation="vertical"]') !== null
  const index = (el: HTMLElement) =>
    [...(el.parentElement?.children ?? [])].indexOf(el)
  const slides = (el: HTMLElement) =>
    el.querySelectorAll('[data-slot="carousel-item"]').length
  const stub = (name: string, get: (el: HTMLElement) => number | undefined) => {
    const original = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      name
    )!
    Object.defineProperty(HTMLElement.prototype, name, {
      configurable: true,
      get(this: HTMLElement) {
        return get(this) ?? original.get!.call(this)
      },
    })
  }
  stub("clientWidth", (el) =>
    slot(el) === "carousel-viewport" ? SLIDE : undefined
  )
  stub("clientHeight", (el) =>
    slot(el) === "carousel-viewport" ? SLIDE : undefined
  )
  stub("scrollWidth", (el) =>
    slot(el) === "carousel-viewport" ? SLIDE * slides(el) : undefined
  )
  stub("scrollHeight", (el) =>
    slot(el) === "carousel-viewport" ? SLIDE * slides(el) : undefined
  )
  stub("offsetLeft", (el) =>
    slot(el) !== "carousel-item"
      ? undefined
      : vertical(el)
        ? 0
        : (el.closest('[dir="rtl"]') ? -1 : 1) * SLIDE * index(el)
  )
  stub("offsetTop", (el) =>
    slot(el) !== "carousel-item"
      ? undefined
      : vertical(el)
        ? SLIDE * index(el)
        : 0
  )
}
stubLayout()

describe("web Carousel meets the Carousel keyboard contract", () => {
  it.each(carouselKeyCases)("$name", async (c) => {
    const pages: number[] = []
    const host = await mountOnWeb(
      <Carousel
        {...c.props}
        aria-label="carousel"
        onPageChange={(page) => pages.push(page)}
      >
        <CarouselContent>
          {Array.from({ length: c.count }, (_, i) => (
            <CarouselItem key={i} style={{ width: SLIDE, height: SLIDE }}>
              <button>{`slide ${i + 1}`}</button>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>,
      c.direction
    )
    // ui-sdk measures the slides once mounted.
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
    await act(async () => host.querySelector("button")!.focus())
    for (const key of c.keys) await pressKeyOnWeb(key)
    expect(pages).toEqual(c.pages)
    // Focus follows to the slide that leads the page.
    expect(document.activeElement?.textContent).toBe(
      `slide ${c.pages.at(-1) ?? 1}`
    )
  })
})

describe("web Carousel shows slidesPerView slides at once", () => {
  it("gives each item that share of the viewport", async () => {
    const host = await mountOnWeb(
      <Carousel slidesPerView={3} aria-label="carousel">
        <CarouselContent>
          <CarouselItem>one</CarouselItem>
          <CarouselItem>two</CarouselItem>
        </CarouselContent>
      </Carousel>
    )
    const items = host.querySelectorAll<HTMLElement>(
      '[data-slot="carousel-item"]'
    )
    expect([...items].map((item) => item.style.flexBasis)).toEqual([
      "33.333333333333336%",
      "33.333333333333336%",
    ])
  })
})
