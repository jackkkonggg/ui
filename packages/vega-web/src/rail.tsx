"use client"

import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { isPagingKey } from "./carousel-keyboard.js"
import { carouselKey } from "./carousel-model.js"

export type RailProps<Item> = {
  items: readonly Item[]
  rows: 1 | 2 | "responsive"
  itemKey: (item: Item) => string
  renderItem: (item: Item) => ReactNode
  id?: string
  labelledBy?: string
  renderHeader?: (controls: ReactNode) => ReactNode
  /** Omit the label for a static track without paging. */
  pageLabel?: (page: number) => string
  variant?: string
  start?: number
  /** Supply all pages at the narrowest width. CSS hides extra dashes at each breakpoint. */
  dashes?: readonly { hideFrom?: string }[]
  /** Wrap the header and track in the same container query scope. */
  scoped?: boolean
}

export function Rail<Item>({
  items,
  rows,
  itemKey,
  renderItem,
  id,
  labelledBy,
  renderHeader,
  pageLabel,
  variant = "landscape",
  start = 0,
  dashes = [],
  scoped = false,
}: RailProps<Item>) {
  const track = useRef<HTMLDivElement | null>(null)
  const scrollOffset = useRef<number | null>(null)
  const opening = useRef(start)
  const [page, setPage] = useState(0)
  const paged = pageLabel !== undefined

  const attachTrack = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    track.current = node
    node.scrollLeft = scrollOffset.current ?? itemOffset(node, opening.current)
    const stopObserving = observePager(node, (offset, next) => {
      scrollOffset.current = offset
      if (next !== undefined) setPage(next)
    })
    return () => {
      track.current = null
      stopObserving()
    }
  }, [])

  const controls =
    pageLabel && dashes.length > 0 ? (
      <div className="vega-carousel-pager">
        {dashes.map((dash, index) => (
          <button
            key={index}
            type="button"
            aria-label={pageLabel(index + 1)}
            aria-current={index === page ? "true" : undefined}
            data-hide-from={dash.hideFrom}
            onClick={(event) => {
              if (track.current)
                goToPage(track.current, index, event.detail === 0)
            }}
            className="vega-carousel-dash"
          >
            <span />
          </button>
        ))}
      </div>
    ) : null

  const rail = (
    <>
      {renderHeader?.(controls)}
      <div
        ref={attachTrack}
        data-rail={id}
        {...(paged
          ? {
              "data-rail-scroll": "",
              role: "group",
              "aria-roledescription": "carousel",
              "aria-labelledby": labelledBy,
              tabIndex: 0,
              onKeyDown: pageByKeyboard,
            }
          : {})}
        className={[
          "vega-carousel",
          `vega-carousel-${variant}`,
          rows === 2 && "vega-carousel-two",
          rows === "responsive" && "vega-carousel-responsive",
          !paged && "vega-carousel-still",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {items.map((item, index) => {
          const style: CSSProperties & { "--rail-index": number } = {
            "--rail-index": index,
          }
          return (
            <div
              key={itemKey(item)}
              className="vega-carousel-cell"
              style={style}
            >
              {renderItem(item)}
            </div>
          )
        })}
      </div>
    </>
  )
  return scoped ? <div className="vega-carousel-scope">{rail}</div> : rail
}

type PageGeometry = {
  pages: number
  pageSize: number
  pagePitch: number
  maxOffset: number
  rtl: boolean
}

function measurePageGeometry(node: HTMLElement): PageGeometry | null {
  const viewport = node.clientWidth
  if (!viewport) return null
  const style = getComputedStyle(node)
  const columns = Math.max(
    1,
    Number.parseInt(style.getPropertyValue("--rail-columns"), 10) || 1
  )
  const rows =
    Number.parseInt(style.getPropertyValue("--rail-rows"), 10) === 2 ? 2 : 1
  const pageSize = columns * rows
  const width = node.firstElementChild?.getBoundingClientRect().width ?? 0
  return {
    pages: Math.ceil(node.children.length / pageSize),
    pageSize,
    pagePitch: (width + (Number.parseFloat(style.columnGap) || 0)) * columns,
    maxOffset: node.scrollWidth - viewport,
    rtl: style.direction === "rtl",
  }
}

function pageAtOffset(
  scrollLeft: number,
  { pages, pagePitch, maxOffset }: PageGeometry
) {
  if (pages <= 1 || maxOffset <= 1 || pagePitch <= 0) return 0
  const offset = Math.abs(scrollLeft)
  // A short last page can reach the end before the next page midpoint.
  if (offset >= maxOffset - 1) return pages - 1
  return Math.min(pages - 1, Math.round(offset / pagePitch))
}

function itemOffset(track: HTMLElement, index: number) {
  const cell = track.children[index]
  if (!cell || index === 0) return 0
  const bounds = cell.getBoundingClientRect()
  const frame = track.getBoundingClientRect()
  const delta =
    getComputedStyle(track).direction === "rtl"
      ? bounds.right - frame.right
      : bounds.left - frame.left
  return track.scrollLeft + delta
}

function goToPage(
  node: HTMLElement,
  next: number,
  instant: boolean,
  geometry = measurePageGeometry(node)
) {
  if (!geometry?.pages) return
  const page = Math.max(0, Math.min(geometry.pages - 1, next))
  node.scrollBy({
    left: itemOffset(node, page * geometry.pageSize) - node.scrollLeft,
    behavior:
      instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
  })
}

function pageByKeyboard(event: KeyboardEvent<HTMLDivElement>) {
  if (event.target !== event.currentTarget || !isPagingKey(event)) return
  const node = event.currentTarget
  const geometry = measurePageGeometry(node)
  if (!geometry) return
  const page = pageAtOffset(node.scrollLeft, geometry)
  const next = carouselKey(page + 1, event.key, {
    count: geometry.pages,
    direction: geometry.rtl ? "rtl" : "ltr",
  })
  event.preventDefault()
  if (next !== undefined) goToPage(node, next - 1, true, geometry)
}

/** Read layout on resize and item changes. Scrolling only reads the current offset. */
function observePager(
  node: HTMLElement,
  publish: (offset: number, changedPage?: number) => void
) {
  let geometry = measurePageGeometry(node)
  let publishedPage: number | undefined
  const followScroll = () => {
    if (!geometry) return
    const offset = node.scrollLeft
    const next = pageAtOffset(offset, geometry)
    publish(offset, publishedPage === next ? undefined : next)
    publishedPage = next
  }
  const measure = () => {
    geometry = measurePageGeometry(node)
    followScroll()
  }
  const resize = new ResizeObserver(measure)
  resize.observe(node)
  const mutations = new MutationObserver(measure)
  mutations.observe(node, { childList: true, attributeFilter: ["class"] })
  window.addEventListener("resize", measure)
  node.addEventListener("scroll", followScroll, { passive: true })
  followScroll()
  return () => {
    resize.disconnect()
    mutations.disconnect()
    window.removeEventListener("resize", measure)
    node.removeEventListener("scroll", followScroll)
  }
}
