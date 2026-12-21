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

function reserveArtworkRoom(node: HTMLDivElement | null) {
  if (!node) return
  const observer = new ResizeObserver(([entry]) => {
    if (!entry) return
    const room = Math.max(8, Math.ceil(entry.contentRect.height * 0.01) + 4)
    node.style.setProperty("--rail-measured-room", room + "px")
  })
  observer.observe(node)
  return () => observer.disconnect()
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
  const pager = useRef<ReturnType<typeof observePager> | null>(null)
  const scrollOffset = useRef<number | null>(null)
  const opening = useRef(start)
  const [page, setPage] = useState(0)
  const paged = pageLabel !== undefined

  const attachTrack = useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const release = reserveArtworkRoom(node)
    node.scrollLeft = scrollOffset.current ?? itemOffset(node, opening.current)
    pager.current = observePager(node, opening.current, (offset, next) => {
      scrollOffset.current = offset
      if (next !== undefined) setPage(next)
    })
    return () => {
      release?.()
      pager.current?.dispose()
      pager.current = null
    }
  }, [])

  const controls =
    pageLabel && dashes.length > 0 ? (
      <div className="vega-carousel-pager">
        {dashes.map((dash, index) => (
          <button
            key={index}
            ref={index === page ? revealSelectedDash : undefined}
            type="button"
            aria-label={pageLabel(index + 1)}
            aria-current={index === page ? "true" : undefined}
            data-hide-from={dash.hideFrom}
            onClick={(event) => {
              pager.current?.select(index, event.detail === 0)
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
        ref={paged ? attachTrack : reserveArtworkRoom}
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

// Keep long strips on one line. Only scroll the strip, never the surrounding page.
function revealSelectedDash(dash: HTMLButtonElement | null) {
  const pager = dash?.parentElement
  if (!dash || !pager) return
  const resize = new ResizeObserver(() => {
    if (pager.scrollWidth <= pager.clientWidth) return
    const slot = dash.getBoundingClientRect()
    const frame = pager.getBoundingClientRect()
    pager.scrollLeft += slot.left - frame.left - (frame.width - slot.width) / 2
  })
  resize.observe(pager)
  return () => resize.disconnect()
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
  const width = node.firstElementChild?.getBoundingClientRect().width ?? 0
  const gap = Number.parseFloat(style.columnGap) || 0
  const available =
    viewport -
    Number.parseFloat(style.paddingInlineStart) -
    Number.parseFloat(style.paddingInlineEnd)
  // Fixed-width previews can show part of a card from the next page.
  const complete = Math.floor((available + gap + 0.5) / (width + gap || 1))
  const columns = Math.max(
    1,
    Number.parseInt(style.getPropertyValue("--rail-columns"), 10) || complete
  )
  const rows =
    Number.parseInt(style.getPropertyValue("--rail-rows"), 10) === 2 ? 2 : 1
  const pageSize = columns * rows
  return {
    pages: Math.ceil(node.children.length / pageSize),
    pageSize,
    pagePitch: (width + gap) * columns,
    maxOffset: node.scrollWidth - viewport,
    rtl: style.direction === "rtl",
  }
}

function pagePosition(
  scrollLeft: number,
  { pages, pagePitch, maxOffset }: PageGeometry
) {
  if (pages <= 1 || maxOffset <= 1 || pagePitch <= 0) return 0
  const offset = Math.abs(scrollLeft)
  // A short last page can reach the end before the next page midpoint.
  if (offset >= maxOffset - 1) return pages - 1
  // Collections can open between two page starts. Preserve that fraction so either
  // direction reaches the first boundary it encounters. Allow for subpixel layout.
  const position = offset / pagePitch
  const nearest = Math.round(position)
  return Math.abs(offset - nearest * pagePitch) <= 1 ? nearest : position
}

function itemOffset(track: HTMLElement, index: number) {
  const cell = track.children[index]
  if (!cell || index === 0) return 0
  const bounds = cell.getBoundingClientRect()
  const first = track.children[0]!.getBoundingClientRect()
  // Measure from the first cell so a scrollport inset never enters the offset.
  return getComputedStyle(track).direction === "rtl"
    ? bounds.right - first.right
    : bounds.left - first.left
}

function goToPage(
  node: HTMLElement,
  next: number,
  instant: boolean,
  geometry = measurePageGeometry(node)
) {
  if (!geometry?.pages) return
  const page = Math.max(0, Math.min(geometry.pages - 1, next))
  markPages(node, geometry)
  node.scrollTo({
    left:
      (geometry.rtl ? -1 : 1) *
      Math.min(geometry.maxOffset, page * geometry.pagePitch),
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
  const position = pagePosition(node.scrollLeft, geometry)
  const next = carouselKey(Math.round(position) + 1, event.key, {
    count: geometry.pages,
    direction: geometry.rtl ? "rtl" : "ltr",
  })
  event.preventDefault()
  if (next === undefined) return
  const destination = event.key.startsWith("Arrow")
    ? Math.max(
        Math.ceil(position) - 1,
        Math.min(Math.floor(position) + 1, next - 1)
      )
    : next - 1
  goToPage(node, destination, true, geometry)
}

function markPages(
  node: HTMLElement,
  geometry: PageGeometry | null,
  around?: number,
  radius = 1
) {
  for (let i = 0; i < node.children.length; i++) {
    const page = geometry ? i / geometry.pageSize : -1
    const snap =
      !!geometry &&
      geometry.maxOffset > 0 &&
      Number.isInteger(page) &&
      (around === undefined || Math.abs(page - around) <= radius)
    node.children[i].toggleAttribute("data-rail-page", snap)
  }
}

/** Fixed-width card previews share the same paging without a header. */
export function attachRailPaging(node: HTMLElement | null) {
  if (node) return observePager(node, 0).dispose
}

function observePager(
  node: HTMLElement,
  start: number,
  publish?: (offset: number, changedPage?: number) => void
) {
  // A collection can initially show the movie just before the selected title.
  let opening = start ? node.children[start] : null
  let openingOffset = node.scrollLeft
  opening?.setAttribute("data-rail-opening", "")
  let geometry: PageGeometry | null
  let publishedPage: number | undefined
  const followScroll = () => {
    if (!geometry) return
    const offset = node.scrollLeft
    if (opening && Math.abs(offset - openingOffset) > 1) {
      opening.removeAttribute("data-rail-opening")
      opening = null
    }
    const next = Math.round(pagePosition(offset, geometry))
    publish?.(offset, publishedPage === next ? undefined : next)
    publishedPage = next
  }
  const measure = () => {
    wheel.cancel()
    touchStart = undefined
    const previous = geometry
    geometry = measurePageGeometry(node)
    markPages(node, geometry)
    if (
      previous &&
      geometry &&
      publishedPage !== undefined &&
      (previous.pagePitch !== geometry.pagePitch ||
        previous.pageSize !== geometry.pageSize ||
        previous.maxOffset !== geometry.maxOffset)
    ) {
      if (opening) {
        node.scrollLeft = itemOffset(node, start)
        openingOffset = node.scrollLeft
      } else {
        goToPage(node, publishedPage, true, geometry)
      }
    }
    followScroll()
  }
  // A finger can travel farther than a page before momentum even starts.
  // Keep native scrolling, but only offer the two neighbouring landing points.
  let touchStart: number | undefined
  const touch = () => {
    if (!geometry || geometry.maxOffset < 1) return
    touchStart = node.scrollLeft
    markPages(node, geometry, pagePosition(touchStart, geometry))
  }
  const restore = () => {
    if (touchStart === undefined) return
    touchStart = undefined
    markPages(node, geometry)
  }
  const release = () => {
    // A tap or a vertical swipe won't fire scrollend on the rail.
    if (touchStart === undefined || !geometry) return
    const distance = (node.scrollLeft - touchStart) * (geometry.rtl ? -1 : 1)
    if (!distance) return restore()
    if (Math.abs(distance) < 12) return
    const page = pagePosition(touchStart, geometry)
    const next = distance > 0 ? Math.floor(page) + 1 : Math.ceil(page) - 1
    if (next >= 0 && next < geometry.pages) markPages(node, geometry, next, 0)
  }
  const resize = new ResizeObserver(measure)
  resize.observe(node)
  const mutations = new MutationObserver(measure)
  mutations.observe(node, { childList: true, attributeFilter: ["class"] })
  window.addEventListener("resize", measure)
  node.addEventListener("scroll", followScroll, { passive: true })
  node.addEventListener("touchstart", touch, { passive: true })
  node.addEventListener("touchend", release)
  node.addEventListener("touchcancel", restore)
  node.addEventListener("scrollend", restore)
  node.setAttribute("data-rail-wheel", "")
  const wheel = wheelPaging(node, () => geometry)
  node.addEventListener("wheel", wheel.move, { passive: false })
  node.addEventListener("scrollend", wheel.end)
  node.addEventListener("pointerdown", wheel.cancel)
  node.addEventListener("keydown", wheel.cancel)
  measure()
  const dispose = () => {
    resize.disconnect()
    mutations.disconnect()
    window.removeEventListener("resize", measure)
    node.removeEventListener("scroll", followScroll)
    node.removeEventListener("touchstart", touch)
    node.removeEventListener("touchend", release)
    node.removeEventListener("touchcancel", restore)
    node.removeEventListener("scrollend", restore)
    node.removeEventListener("wheel", wheel.move)
    node.removeEventListener("pointerdown", wheel.cancel)
    node.removeEventListener("keydown", wheel.cancel)
    node.removeEventListener("scrollend", wheel.end)
    node.removeAttribute("data-rail-wheel")
    wheel.cancel()
    opening?.removeAttribute("data-rail-opening")
    markPages(node, null)
  }
  return {
    dispose,
    select(index: number, instant: boolean) {
      wheel.cancel()
      restore()
      goToPage(node, index, instant)
    },
  }
}

// Keep vertical gestures on the page. Chrome has already hit-tested the first
// wheel sample before the rail becomes scrollable, so apply just that sample
// here. Subsequent movement and momentum belong to the native scroll view.
function wheelPaging(node: HTMLElement, read: () => PageGeometry | null) {
  let origin: number | undefined
  let lastVertical = -Infinity
  let lastMove = -Infinity
  let timer: ReturnType<typeof setTimeout> | undefined
  const cancel = () => {
    clearTimeout(timer)
    origin = undefined
    node.removeAttribute("data-rail-horizontal")
  }
  const settle = () => {
    const geometry = read()
    if (!geometry || origin === undefined) return
    const start = pagePosition(origin, geometry)
    const distance = (node.scrollLeft - origin) * (geometry.rtl ? -1 : 1)
    const next = distance > 0 ? Math.floor(start) + 1 : Math.ceil(start) - 1
    cancel()
    goToPage(
      node,
      Math.abs(distance) >= 10 ? next : Math.round(start),
      false,
      geometry
    )
  }
  const end = () => {
    if (origin === undefined) return
    // A programmatic first step and discrete mouse ticks emit their own scrollend.
    clearTimeout(timer)
    timer = setTimeout(settle, Math.max(0, 64 - (performance.now() - lastMove)))
  }
  const move = (event: WheelEvent) => {
    const geometry = read()
    if (
      !geometry ||
      geometry.maxOffset < 1 ||
      event.ctrlKey ||
      event.defaultPrevented
    )
      return
    const shifted = event.shiftKey && !event.deltaX
    if (!shifted && Math.abs(event.deltaY) >= Math.abs(event.deltaX)) {
      lastVertical = event.timeStamp
      if (origin !== undefined) settle()
      return
    }
    if (!shifted && event.timeStamp - lastVertical < 100) return
    const sign = geometry.rtl ? -1 : 1
    const delta = (shifted ? event.deltaY : event.deltaX) * sign
    const current = Math.abs(node.scrollLeft)
    const start = pagePosition(origin ?? node.scrollLeft, geometry)
    const page = delta > 0 ? Math.floor(start) + 1 : Math.ceil(start) - 1
    const limit = Math.max(
      0,
      Math.min(geometry.maxOffset, page * geometry.pagePitch)
    )
    const capped = (current + delta - limit) * delta >= 0
    clearTimeout(timer)
    lastMove = performance.now()
    if ((origin === undefined || capped) && event.cancelable) {
      event.preventDefault()
      origin ??= node.scrollLeft
      node.setAttribute("data-rail-horizontal", "")
      node.scrollLeft = sign * (capped ? limit : current + delta)
      end()
    } else if (origin !== undefined) {
      // A fractional tail may produce no scroll event, including no scrollend.
      timer = setTimeout(settle, 160)
    }
  }
  return { move, cancel, end }
}
