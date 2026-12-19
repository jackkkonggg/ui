import React, {
  createContext,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import {
  carouselKey,
  carouselKeys,
  type CarouselContentProps,
  type CarouselItemProps,
  type CarouselNextProps,
  type CarouselPreviousProps,
  type CarouselProps as CarouselContract,
} from "@jackkkonggg/vega-ui/carousel"
import { clamp, wrap } from "@ui-sdk/core/number"
import { Animated, Easing, Platform, ScrollView, View } from "react-native"

import { Action } from "./action"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { Button } from "./controls"
import { useDirection } from "./direction"
import { Icon, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"

/**
 * Carousel as web's compound parts. Pages count from 1 and follow the shared model (`@jackkkonggg/vega-ui/carousel`):
 * the arrows follow reading direction, Home and End jump, and `loop` wraps. With `slidesPerView` above 1, the last page
 * is the one that shows the last slide, as on web.
 */
type CarouselState = {
  page: number
  /** The last page: the one that shows the last slide. */
  end: number
  loop: boolean
  vertical: boolean
  move: (page: number) => void
  /** The length of one slide along the axis, once the viewport is measured. */
  extent: number
  crossSize: number
  gap: number
  viewportHeight: number
  setViewport: (width: number) => void
  slides: Collection<string>
  scroller: React.RefObject<ScrollView | null>
  /** Whether Previous or Next parts render, so the root leaves room for them. */
  setControls: (side: "previous" | "next", shown: boolean) => void
}
const CarouselContext = createContext<CarouselState | null>(null)

export type CarouselProps = CarouselContract & {
  /** Space between slides, in points. Web sets its gutter with classes. */
  gap?: number
  /** A vertical carousel's height, in points. Web sets it with classes. */
  viewportHeight?: number
}

export function Carousel({
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  orientation = "horizontal",
  loop = false,
  slidesPerView = 1,
  "aria-label": ariaLabel = "Slides",
  gap = 4,
  viewportHeight = 270,
  children,
}: CarouselProps) {
  const [own, setOwn] = useControllableState(
    pageProp,
    defaultPage,
    onPageChange
  )
  const [width, setViewport] = useState(0)
  const [controls, setControlState] = useState({
    previous: false,
    next: false,
  })
  const slides = useCollection<string>()
  const scroller = useRef<ScrollView>(null)
  const direction = useDirection()
  const vertical = orientation === "vertical"
  const count = slides.items.length
  const visible = clamp(Math.floor(slidesPerView), 1, Math.max(1, count))
  const end = Math.max(1, count - visible + 1)
  const page = clamp(own, 1, end)
  const extent = (vertical ? viewportHeight : width) / visible
  function move(next: number) {
    const target = loop ? wrap(next, 1, end + 1) : clamp(next, 1, end)
    if (target !== page) setOwn(target)
  }
  const setControls = useCallback(
    (side: "previous" | "next", shown: boolean) =>
      setControlState((known) =>
        known[side] === shown ? known : { ...known, [side]: shown }
      ),
    []
  )
  const room = controls.previous || controls.next ? 44 : 0
  return (
    <CarouselContext
      value={{
        page,
        end,
        loop,
        vertical,
        move,
        extent,
        crossSize: width,
        gap,
        viewportHeight,
        setViewport,
        slides,
        scroller,
        setControls,
      }}
    >
      <View
        accessibilityLabel={ariaLabel}
        style={
          vertical ? { paddingVertical: room } : { paddingHorizontal: room }
        }
        {...keyboardProps([...carouselKeys(orientation)], (key) => {
          const next = carouselKey(page, key, {
            count: end,
            loop,
            orientation,
            direction,
          })
          if (next !== undefined) move(next)
        })}
      >
        {children}
      </View>
    </CarouselContext>
  )
}

/** The scrolling row of slides. A swipe or scroll settles on a page and reports it. */
export function CarouselContent({ children }: CarouselContentProps) {
  const carousel = useRequired(CarouselContext, "CarouselContent", "Carousel")
  const { vertical, extent, page, scroller, end } = carousel
  const reduce = useReducedMotion()
  const previous = useRef({ extent: 0, vertical })
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(settle.current), [])
  useEffect(() => {
    if (!extent) return
    const offset = (page - 1) * extent
    const animated =
      previous.current.extent === extent &&
      previous.current.vertical === vertical &&
      !reduce &&
      !keyboardInput()
    clearTimeout(settle.current)
    previous.current = { extent, vertical }
    scroller.current?.scrollTo(
      vertical ? { y: offset, animated } : { x: offset, animated }
    )
  }, [page, extent, vertical, reduce, scroller])
  function sync(offset: { x: number; y: number }) {
    clearTimeout(settle.current)
    if (extent)
      carousel.move(
        clamp(1 + Math.round((vertical ? offset.y : offset.x) / extent), 1, end)
      )
  }
  return (
    <View
      style={
        vertical
          ? { width: "100%", height: carousel.viewportHeight }
          : { width: "100%", minWidth: 0 }
      }
      onLayout={(e) => carousel.setViewport(e.nativeEvent.layout.width)}
    >
      <ScrollView
        ref={scroller}
        horizontal={!vertical}
        snapToInterval={extent || undefined}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={
          Platform.OS === "macos"
            ? (e) => {
                const offset = { ...e.nativeEvent.contentOffset }
                clearTimeout(settle.current)
                settle.current = setTimeout(() => sync(offset), 120)
              }
            : undefined
        }
        onMomentumScrollEnd={(e) => sync(e.nativeEvent.contentOffset)}
        onScrollEndDrag={(e) => {
          if (
            !(vertical ? e.nativeEvent.velocity?.y : e.nativeEvent.velocity?.x)
          )
            sync(e.nativeEvent.contentOffset)
        }}
      >
        <CollectionScope collection={carousel.slides}>
          {children}
        </CollectionScope>
      </ScrollView>
    </View>
  )
}

export function CarouselItem({ children }: CarouselItemProps) {
  const carousel = useRequired(CarouselContext, "CarouselItem", "Carousel")
  const id = useId()
  useCollectionItem(carousel.slides.registry, id, id)
  const { vertical, extent, crossSize, gap } = carousel
  return (
    <View
      style={{
        width: vertical ? crossSize : extent,
        height: vertical ? extent : undefined,
        padding: gap / 2,
        justifyContent: "center",
      }}
    >
      {children}
    </View>
  )
}

function CarouselStep({
  side,
  "aria-label": ariaLabel,
}: CarouselPreviousProps & { side: "previous" | "next" }) {
  const carousel = useRequired(
    CarouselContext,
    side === "previous" ? "CarouselPrevious" : "CarouselNext",
    "Carousel"
  )
  const { page, end, loop, vertical, setControls } = carousel
  useLayoutEffect(() => {
    setControls(side, true)
    return () => setControls(side, false)
  }, [setControls, side])
  const back = side === "previous"
  const edge = back ? page === 1 : page === end
  return (
    <View
      style={[
        { position: "absolute" },
        vertical
          ? {
              left: 0,
              right: 0,
              alignItems: "center",
              [back ? "top" : "bottom"]: 0,
            }
          : {
              top: 0,
              bottom: 0,
              justifyContent: "center",
              [back ? "left" : "right"]: 0,
            },
      ]}
    >
      <Button
        size="icon-sm"
        variant="outline"
        pressFeedback={false}
        aria-label={ariaLabel ?? (back ? "Previous slide" : "Next slide")}
        disabled={end === 1 || (!loop && edge)}
        onClick={() => carousel.move(page + (back ? -1 : 1))}
      >
        <Icon
          name={
            vertical
              ? back
                ? "caret-up"
                : "caret-down"
              : back
                ? "caret-left"
                : "caret-right"
          }
        />
      </Button>
    </View>
  )
}

export function CarouselPrevious(props: CarouselPreviousProps) {
  return <CarouselStep {...props} side="previous" />
}
export function CarouselNext(props: CarouselNextProps) {
  return <CarouselStep {...props} side="next" />
}

export function CarouselPager({
  label = (page) => "Page " + page,
}: {
  label?: (page: number) => string
}) {
  const { page, end, move } = useRequired(
    CarouselContext,
    "CarouselPager",
    "Carousel"
  )
  if (end < 2) return null
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
      }}
    >
      {Array.from({ length: end }, (_, i) => (
        <CarouselDash
          key={i}
          active={i + 1 === page}
          label={label(i + 1)}
          onPress={() => move(i + 1)}
        />
      ))}
    </View>
  )
}

function CarouselDash({
  active,
  label,
  onPress,
}: {
  active: boolean
  label: string
  onPress: () => void
}) {
  const palette = usePalette()
  const [hover, setHover] = useState(false)
  const opacity = useMotionValue(
    hover ? 0.95 : active ? 0.85 : 0.25,
    motion.snap,
    Easing.linear
  )
  return (
    <Action
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={{
        minHeight: 44,
        width: Platform.OS === "macos" ? 24 : 44,
        paddingHorizontal: 0,
        borderWidth: 0,
        backgroundColor: "transparent",
        justifyContent: "center",
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          opacity,
          width: 14,
          height: 2,
          backgroundColor: palette.foreground,
        }}
      />
    </Action>
  )
}
