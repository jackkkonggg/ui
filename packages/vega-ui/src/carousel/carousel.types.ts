/**
 * Carousel's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/carousel.tsx`) is compound: `Carousel` holds
 * `CarouselContent` with one `CarouselItem` per slide, plus `CarouselPrevious` and `CarouselNext`. Hosts accept at least
 * these props with these meanings and may add platform props, but never rename or reinterpret them. Pages count from 1.
 */
import type * as React from "react"

export type CarouselOrientation = "horizontal" | "vertical"

export type CarouselProps = {
  /** The page shown, from 1. */
  page?: number
  defaultPage?: number
  /** Runs when a key, a button, a swipe or a scroll moves to another page. */
  onPageChange?: (page: number) => void
  /** @defaultValue "horizontal" */
  orientation?: CarouselOrientation
  /** Next on the last page goes to the first, and Previous on the first to the last. */
  loop?: boolean
  /** How many slides show at once. The last page is the one that shows the last slide. @defaultValue 1 */
  slidesPerView?: number
  /** Names the carousel for assistive technology. */
  "aria-label"?: string
  children?: React.ReactNode
}

export type CarouselContentProps = { children?: React.ReactNode }
export type CarouselItemProps = { children?: React.ReactNode }
export type CarouselPreviousProps = { "aria-label"?: string }
export type CarouselNextProps = { "aria-label"?: string }

export type HeroControlsProps = {
  slides: readonly { key: string; title: string }[]
  /** Omit unavailable slides without renumbering the host's indices. */
  skipped?: ReadonlySet<string>
  /** Original zero-based slide index, including skipped slides. */
  active: number
  /** The user's autoplay preference, independent of temporary holds such as an open menu. */
  playing: boolean
  /** Temporarily stop the clock while the hero is hidden, occupied or loading. */
  running: boolean
  intervalMs?: number
  onSelect: (index: number) => void
  onTogglePlaying: () => void
  onElapsed: () => void
  label?: string
  playLabel?: string
  pauseLabel?: string
}
