import { useRef } from "react"
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native"

type RowFrame = { y: number; height: number }

/** Printable keys a macOS menu, menubar or select claims for typeahead. */
export const typeaheadKeys = [..."abcdefghijklmnopqrstuvwxyz0123456789"]

export function useOptionListViewport<Key extends string | number>() {
  const list = useRef<ScrollView>(null)
  const nodes = useRef(new Map<Key, View>())
  const frames = useRef(new Map<Key, RowFrame>())
  const height = useRef(0)
  const offset = useRef(0)

  function scrollProps(onLayout?: () => void) {
    return {
      ref: list,
      scrollEventThrottle: 16,
      onLayout(event: LayoutChangeEvent) {
        height.current = event.nativeEvent.layout.height
        onLayout?.()
      },
      onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
        offset.current = event.nativeEvent.contentOffset.y
      },
    }
  }

  function rowProps(key: Key, onLayout: (center: number) => void) {
    return {
      ref(node: View | null) {
        if (node) nodes.current.set(key, node)
        else nodes.current.delete(key)
      },
      onLayout(event: LayoutChangeEvent) {
        const frame = event.nativeEvent.layout
        frames.current.set(key, frame)
        onLayout(frame.y + frame.height / 2 - offset.current)
      },
    }
  }

  function reveal(key: Key) {
    const frame = frames.current.get(key)
    if (!frame || !height.current) return
    const bottom = frame.y + frame.height
    if (frame.y < offset.current || bottom > offset.current + height.current) {
      const y = frame.y < offset.current ? frame.y : bottom - height.current
      list.current?.scrollTo({ y: Math.max(0, y), animated: false })
    }
  }

  return {
    scrollProps,
    rowProps,
    reveal,
    nodeFor: (key: Key) => nodes.current.get(key) ?? null,
    isMeasured: (key: Key) => !!height.current && frames.current.has(key),
  }
}
