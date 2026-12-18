import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useReducedMotion } from "@jackkkonggg/vega-native"
import {
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ViewProps,
} from "react-native"

type Boundary = (top: number, bottom: number) => void

export function useExampleViewport(
  scroll: React.RefObject<ScrollView | null>,
  route: string
) {
  const reduced = useReducedMotion()
  const viewport = useMemo(() => {
    const pending = new Set<Boundary>()
    let offset = 0
    let frame: number | undefined
    function refresh() {
      if (!pending.size || frame !== undefined) return
      frame = requestAnimationFrame(() => {
        frame = undefined
        scroll.current
          ?.getNativeScrollRef()
          ?.measureInWindow((_x, top, _w, height) => {
            if (height > 0) pending.forEach((check) => check(top, top + height))
          })
      })
    }
    return {
      refresh,
      reveal: (node: View | null) => {
        if (!node) return
        const container = scroll.current?.getNativeScrollRef()
        container?.measureInWindow((_x, top) =>
          node.measureInWindow((_nx, y) =>
            scroll.current?.scrollTo({
              y: Math.max(0, offset + y - top - 24),
              animated: !reduced,
            })
          )
        )
      },
      onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        offset = event.nativeEvent.contentOffset.y
        refresh()
      },
      top: () => scroll.current?.scrollTo({ y: 0, animated: !reduced }),
      observe(check: Boundary) {
        pending.add(check)
        refresh()
        return () => {
          pending.delete(check)
        }
      },
      dispose() {
        if (frame !== undefined) cancelAnimationFrame(frame)
        frame = undefined
        pending.clear()
      },
    }
  }, [scroll, reduced, route])
  useEffect(() => () => viewport.dispose(), [viewport])
  return viewport
}

export const ExampleViewport = createContext<ReturnType<
  typeof useExampleViewport
> | null>(null)

// Once a visitor reaches a preview, keep its state when they scroll away.
export function DeferredExample({ children, style, ...props }: ViewProps) {
  const viewport = useContext(ExampleViewport)
  const stage = useRef<View>(null)
  const [visible, show] = useState(!viewport)
  useEffect(() => {
    if (!viewport || visible) return
    let active = true
    const unobserve = viewport.observe((top, bottom) => {
      stage.current?.measureInWindow((_x, y, width, height) => {
        if (active && width > 0 && y <= bottom + 240 && y + height >= top - 240)
          show(true)
      })
    })
    return () => {
      active = false
      unobserve()
    }
  }, [viewport, visible])
  return (
    <View
      {...props}
      collapsable={false}
      ref={stage}
      onLayout={viewport?.refresh}
      style={style}
    >
      {visible && children}
    </View>
  )
}

const noScroll = () => {}
export function useArticleTop() {
  return useContext(ExampleViewport)?.top ?? noScroll
}

export function useArticleAnchor() {
  return useContext(ExampleViewport)?.reveal ?? noScroll
}
