import { useState, type ReactNode } from "react"
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native"
import { css, html } from "react-strict-dom"

import { FocusPanel } from "../focus-panel.native"
import { useHeld } from "../framework/use-held"
import { useControlsHost } from "../host.native"
import { IconContext } from "../icon-context"
import { notePress } from "../key-press.native"
import { useLayerClose } from "../layer-host.native"
import { layers } from "../layers"
import { useOpenState } from "../open-state"
import { usePresence } from "../presence"
import { easeOut, sheet as recipe } from "../recipes"
import { touchPressed } from "../touch-press"
import { colors } from "../values.css"
import { createSheetDrag, sheetDragStarts, sheetGeometry } from "./sheet-drag"
import {
  SheetDescriptionFace,
  sheetFace,
  SheetHandle,
  SheetTitleFace,
} from "./sheet-face"
import type { SheetProps } from "./sheet.types"

export type { SheetProps }

/**
 * React Native: the shared sheet face in the window's overlay layer. It has the keyboard while it is open; a drag
 * released past a quarter of the sheet, or flicked, closes it, and a shorter one settles back.
 */
export function Sheet({ children, ...props }: SheetProps) {
  const { useCompact, OverlayPortal } = useControlsHost()
  const [open, setOpen] = useOpenState(props)
  const presence = usePresence(open)
  const compact = useCompact()
  const dismiss = () => {
    if (props.dismissible !== false && !presence.leaving) setOpen(false)
  }
  if (!presence.mounted) return null
  return (
    <OverlayPortal closeSheet={compact ? dismiss : undefined}>
      <SheetLayer
        {...props}
        compact={compact}
        leaving={presence.leaving}
        onExited={() => {
          presence.exited()
          props.onExited?.()
        }}
        onClose={dismiss}
      >
        {children}
      </SheetLayer>
    </OverlayPortal>
  )
}

function SheetLayer({
  title,
  description,
  hideHeading = false,
  rest = "content",
  dismissible = true,
  showCloseButton = true,
  tone = "page",
  testId,
  compact,
  leaving,
  onExited,
  onClose,
  children,
}: Omit<SheetProps, "open" | "onOpenChange"> & {
  compact: boolean
  leaving: boolean
  onExited: () => void
  onClose: () => void
  children: ReactNode
}) {
  const { icons, useOverlay } = useControlsHost()
  const { insets } = useOverlay()
  const { close, root } = useLayerClose("sheet", leaving, onClose)
  const window = useWindowDimensions()
  const { cap, padding } = sheetGeometry(window.height, insets)
  // Below the window until it is measured, so its first frame never shows it at rest. The backdrop dims by it too.
  const [offset] = useState(() => new Animated.Value(window.height))
  const [height, setHeight] = useState(0)
  const [drag] = useState(createSheetDrag)
  // Rises once measured. Leaving, it falls by its own height; reopened on the way, it rises again.
  useHeld(leaving ? "fall" : height > 0 ? "rise" : null, (phase) => {
    const rising = phase === "rise"
    const motion = Animated.timing(offset, {
      toValue: rising ? 0 : height,
      duration: (rising ? recipe.riseDuration : recipe.fallDuration) * 1000,
      easing: Easing.bezier(...easeOut),
      useNativeDriver: true,
    })
    motion.start(({ finished }) => {
      if (finished && !rising) onExited()
    })
    return () => motion.stop()
  })
  const settle = () =>
    Animated.spring(offset, {
      toValue: 0,
      overshootClamping: true,
      useNativeDriver: true,
    }).start()

  const pan = PanResponder.create({
    onStartShouldSetPanResponderCapture: (event) =>
      drag.start(event.nativeEvent.pageX),
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
      compact && dismissible && !leaving && drag.capture(dx, dy),
    onMoveShouldSetPanResponder: (_, { dx, dy }) =>
      !compact && dismissible && !leaving && sheetDragStarts(dx, dy),
    onPanResponderMove: (_, { dx, dy }) => offset.setValue(drag.offset(dx, dy)),
    onPanResponderRelease: (_, { dx, dy, vx, vy }) => {
      const outcome = drag.release(dx, dy, vx, vy, window.width, height)
      if (outcome === "settle") settle()
      else close(outcome)
    },
    onPanResponderTerminate: settle,
  })
  return (
    <View {...root} pointerEvents={leaving ? "none" : "box-none"}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: offset.interpolate({
              inputRange: [0, Math.max(height, 1)],
              outputRange: [1, 0],
              extrapolate: "clamp",
            }),
          },
        ]}
      >
        <html.div
          style={[
            layers.fill,
            tone === "page" ? sheetFace.pageScrim : sheetFace.playerScrim,
          ]}
        />
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={() => {
            notePress(false)
            close("outside")
          }}
        />
      </Animated.View>
      <View
        style={[styles.bottom, { bottom: insets.keyboard }]}
        pointerEvents="box-none"
      >
        <Animated.View
          {...pan.panHandlers}
          testID={testId}
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={[
            styles.place,
            { maxHeight: cap },
            rest !== "content" && { height: cap },
            { transform: [{ translateY: offset }] },
          ]}
        >
          <html.div style={[sheetFace.panel, sheetFace[tone], fitted.panel]}>
            <FocusPanel
              name="sheet"
              keys={KEYS}
              active={!leaving}
              onKey={() => close("Escape")}
              style={[
                rest !== "content" ? styles.tall : styles.fitted,
                {
                  paddingBottom: padding,
                  paddingLeft: insets.left,
                  paddingRight: insets.right,
                },
              ]}
            >
              <View
                style={[styles.header, compact && styles.phoneHeader]}
                onTouchStart={drag.startHeader}
              >
                <SheetHandle phone={compact} />
                <View style={styles.titleRow}>
                  {!hideHeading && (
                    <View style={styles.heading}>
                      <SheetTitleFace phone={compact}>{title}</SheetTitleFace>
                      {Boolean(description) && (
                        <SheetDescriptionFace>
                          {description}
                        </SheetDescriptionFace>
                      )}
                    </View>
                  )}
                  {compact && showCloseButton && (
                    <Pressable
                      disabled={!dismissible}
                      onPress={() => close("button")}
                      style={({ pressed }) => [
                        styles.close,
                        pressed && touchPressed,
                      ]}
                    >
                      <IconContext
                        value={{
                          size: phone.closeGlyph,
                          color: colors.foreground,
                        }}
                      >
                        {icons.close}
                      </IconContext>
                    </Pressable>
                  )}
                </View>
              </View>
              {/* A tall sheet's body fills it and scrolls itself. */}
              {rest === "tall" ? (
                <View style={styles.tall}>{children}</View>
              ) : (
                <ScrollView
                  style={rest === "list" ? styles.tall : styles.fitted}
                  keyboardShouldPersistTaps="handled"
                  bounces={false}
                  scrollEventThrottle={16}
                  onScroll={(event) =>
                    drag.scroll(event.nativeEvent.contentOffset.y)
                  }
                >
                  {children}
                </ScrollView>
              )}
            </FocusPanel>
          </html.div>
        </Animated.View>
      </View>
    </View>
  )
}

const KEYS = [{ key: "Escape" }]
const { phone } = recipe

const fitted = css.create({
  panel: { flexShrink: 1, flexGrow: 1, minHeight: 0 },
})

const styles = StyleSheet.create({
  bottom: {
    ...StyleSheet.absoluteFill,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  place: { width: "100%", maxWidth: recipe.maxWidth },
  fitted: { flexShrink: 1, minHeight: 0 },
  tall: { flex: 1, minHeight: 0 },
  header: {
    paddingTop: recipe.headerPaddingTop,
    paddingHorizontal: recipe.headerPaddingX,
    paddingBottom: recipe.headerPaddingBottom,
  },
  phoneHeader: {
    paddingTop: phone.headerPaddingTop,
    paddingLeft: phone.headerPaddingStart,
    paddingRight: phone.headerPaddingEnd,
    paddingBottom: 0,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: recipe.headerPaddingBottom,
  },
  heading: {
    marginTop: recipe.headingTop,
    gap: recipe.headingGap,
    minWidth: 0,
    flexShrink: 1,
  },
  close: {
    width: phone.closeSize,
    height: phone.closeSize,
    marginStart: "auto",
    flexShrink: 0,
    marginTop: recipe.headingTop,
    alignItems: "center",
    justifyContent: "center",
  },
})
