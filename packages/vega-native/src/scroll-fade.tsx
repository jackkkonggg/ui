import React, { useLayoutEffect, useRef } from "react"
import {
  Easing,
  requireNativeComponent,
  ScrollView,
  type ScrollViewProps,
  type ViewProps,
} from "react-native"

const Mask = requireNativeComponent<
  ViewProps & {
    horizontal: boolean
    scrollLocked: boolean
    startDepth?: number
    endDepth?: number
  }
>("VegaScrollFade")
const reveal = Easing.bezier(0.42, 0, 0.58, 1)

export function ScrollFadeView({
  ref,
  horizontal = false,
  fadeStart = true,
  fadeEnd = true,
  style,
  onScroll,
  onLayout,
  onContentSizeChange,
  ...props
}: ScrollViewProps & {
  ref?: React.Ref<ScrollView>
  fadeStart?: boolean
  fadeEnd?: boolean
}) {
  const mask = useRef<React.ElementRef<typeof Mask>>(null)
  const frame = useRef({
    width: 0,
    height: 0,
    contentWidth: 0,
    contentHeight: 0,
    x: 0,
    y: 0,
  })
  const last = useRef({ startDepth: 0, endDepth: 0 })
  function update() {
    const { width, height, contentWidth, contentHeight, x, y } = frame.current
    const size = horizontal ? width : height
    const overflow = Math.max(
      0,
      (horizontal ? contentWidth : contentHeight) - size
    )
    const offset = Math.max(0, Math.min(overflow, horizontal ? x : y))
    const depth = Math.min(size * 0.12, 40)
    const edge = (distance: number) =>
      depth * reveal(Math.min(1, distance / 96))
    const startDepth = fadeStart ? edge(offset) : 0
    const endDepth = fadeEnd ? edge(overflow - offset) : 0
    if (
      startDepth === last.current.startDepth &&
      endDepth === last.current.endDepth
    )
      return
    last.current = { startDepth, endDepth }
    mask.current?.setNativeProps(last.current)
  }
  useLayoutEffect(update, [horizontal, fadeStart, fadeEnd])
  return (
    <Mask
      ref={mask}
      horizontal={!!horizontal}
      scrollLocked={props.scrollEnabled === false}
      style={[{ flexGrow: 1, flexShrink: 1 }, style]}
    >
      <ScrollView
        {...props}
        ref={ref}
        horizontal={horizontal}
        scrollEventThrottle={16}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout
          Object.assign(frame.current, { width, height })
          update()
          onLayout?.(event)
        }}
        onContentSizeChange={(contentWidth, contentHeight) => {
          Object.assign(frame.current, { contentWidth, contentHeight })
          update()
          onContentSizeChange?.(contentWidth, contentHeight)
        }}
        onScroll={(event) => {
          const { layoutMeasurement, contentSize, contentOffset } =
            event.nativeEvent
          Object.assign(frame.current, layoutMeasurement, contentOffset, {
            contentWidth: contentSize.width,
            contentHeight: contentSize.height,
          })
          update()
          onScroll?.(event)
        }}
      />
    </Mask>
  )
}
