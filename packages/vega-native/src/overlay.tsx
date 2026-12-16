import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import { overlayCloses } from "@jackkkonggg/vega-ui/overlay"
import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"

import { Button } from "./controls"
import { focusControl, macCursor, macKeys } from "./focus"
import { Text, usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"
import { NoticeStack, type Notice, type NoticePosition } from "./notice-stack"
import { OverlayBackground } from "./overlay-background"
import {
  useDrawerDrag,
  usePresentation,
  type DrawerStops,
} from "./overlay-motion"
import {
  anchoredFrame,
  type Frame,
  type OverlayAlign,
  type OverlaySide,
} from "./overlay-placement"

type Portal = { owner: string; closing?: boolean }
type Layer = Portal & {
  parent?: string
  drawer: boolean
  content: React.ReactNode
  trapFocus: boolean
  modal: boolean
  blocksBackground: boolean
  onDismiss: () => void
}
type OverlayRegistry = {
  host: React.RefObject<View | null>
  present: (layer: Layer) => void
  remove: (owner: string) => void
  restore: (
    parent: string | undefined,
    target: React.RefObject<View | null>
  ) => void
}
const PortalOwner = createContext<string | undefined>(undefined)
const Presentation = createContext({
  closing: false,
  drawerDepth: 0,
  onExited: () => {},
})
const Registry = createContext<OverlayRegistry | null>(null)
export type { NoticePosition } from "./notice-stack"
const Notices = createContext<React.Dispatch<
  React.SetStateAction<Notice[]>
> | null>(null)
export function NotificationViewport({
  children,
  position = "bottom-right",
  onDismiss,
  onPauseChange,
  variant = "toast",
}: {
  children: React.ReactNode
  position?: NoticePosition
  onDismiss?: () => void
  onPauseChange?: (paused: boolean) => void
  variant?: Notice["variant"]
}) {
  const update = useContext(Notices),
    owner = useId()
  useLayoutEffect(() => {
    if (!update) return
    update((current) =>
      present(current, {
        owner,
        content: children,
        position,
        onDismiss,
        onPauseChange,
        variant,
      })
    )
  }, [update, children, owner, position, onDismiss, onPauseChange, variant])
  useLayoutEffect(
    () => () =>
      update?.((current) =>
        current.map((n) => (n.owner === owner ? { ...n, closing: true } : n))
      ),
    [update, owner]
  )
  return update ? null : children
}

function present<T extends Portal>(current: T[], next: T) {
  const index = current.findIndex((item) => item.owner === next.owner)
  return index < 0
    ? [...current, next]
    : current.map((item, i) => (i === index ? next : item))
}

function finishExit<T extends Portal>(current: T[], owner: string) {
  return current.filter((item) => item.owner !== owner || !item.closing)
}

export function OverlayHost({ children }: { children: React.ReactNode }) {
  const host = useRef<View>(null)
  const [layers, setLayers] = useState<Layer[]>([])
  const [notices, setNotices] = useState<Notice[]>([])
  const latestLayers = useRef(layers)
  useLayoutEffect(() => {
    latestLayers.current = layers
  }, [layers])
  const registry = useMemo(
    () => ({
      host,
      present: (next: Layer) =>
        setLayers((current) => {
          if (
            next.parent &&
            !current.some(
              (layer) => layer.owner === next.parent && !layer.closing
            )
          )
            return current
          return present(current, next)
        }),
      restore: (
        parent: string | undefined,
        target: React.RefObject<View | null>
      ) =>
        requestAnimationFrame(() => {
          if (
            latestLayers.current.filter((layer) => !layer.closing).at(-1)
              ?.owner === parent
          )
            focusControl(target.current)
        }),
      remove: (owner: string) =>
        setLayers((current) => {
          const closing = new Set([owner])
          return current.map((layer) => {
            if (layer.parent && closing.has(layer.parent))
              closing.add(layer.owner)
            return closing.has(layer.owner)
              ? { ...layer, closing: true }
              : layer
          })
        }),
    }),
    []
  )
  const active = layers.filter((layer) => !layer.closing)
  const top = active.at(-1)
  const blocked = active.some((layer) => layer.blocksBackground)
  return (
    <Registry.Provider value={registry}>
      <Notices.Provider value={setNotices}>
        <View ref={host} collapsable={false} style={styles.flex}>
          <OverlayBackground
            covered={blocked}
            blurred={layers.some((layer) => layer.modal)}
            pointerEvents={blocked ? "none" : "auto"}
            style={styles.flex}
          >
            <PortalOwner.Provider value={undefined}>
              {children}
            </PortalOwner.Provider>
          </OverlayBackground>
          {layers.map((layer, i) => {
            const above = layers.slice(i + 1).filter((next) => !next.closing)
            const covered =
              !!layer.closing || above.some((next) => next.blocksBackground)
            return (
              <OverlayBackground
                key={layer.owner}
                trapFocus={layer.trapFocus && layer === top}
                onRequestDismiss={layer === top ? layer.onDismiss : undefined}
                covered={covered}
                blurred={above.some((next) => next.modal)}
                pointerEvents={covered ? "none" : "box-none"}
                style={StyleSheet.absoluteFill}
              >
                <PortalOwner.Provider value={layer.owner}>
                  <Presentation.Provider
                    value={{
                      closing: !!layer.closing,
                      drawerDepth: layer.drawer
                        ? above.filter((next) => next.drawer).length
                        : 0,
                      onExited: () =>
                        setLayers((current) =>
                          finishExit(current, layer.owner)
                        ),
                    }}
                  >
                    {layer.content}
                  </Presentation.Provider>
                </PortalOwner.Provider>
              </OverlayBackground>
            )
          })}
          {[...new Set(notices.map((n) => n.position))].map((position) => (
            <NoticeStack
              key={position}
              position={position}
              blocked={blocked}
              notices={notices.filter((n) => n.position === position)}
              onExited={(owner) =>
                setNotices((current) => finishExit(current, owner))
              }
            />
          ))}
        </View>
      </Notices.Provider>
    </Registry.Provider>
  )
}

function measure(view: View, then: (bounds: Frame) => void) {
  view.measureInWindow((x, y, width, height) => then({ x, y, width, height }))
}

const overlayKeys = new WeakMap<React.RefObject<View | null>, string>()

export function Overlay({
  anchor,
  anchorHeight,
  anchorEditor,
  triggerRegion,
  optionList = false,
  alignedOption = false,
  drawerStops,
  placement,
  preferredWidth,
  side,
  align,
  anchorOffsetY,
  modal,
  panelStyle,
  trapFocus = false,
  closeOnOutsidePress = true,
  returnFocus,
  onDismiss,
  children,
}: {
  anchor?: React.RefObject<View | null>
  anchorHeight?: number
  anchorEditor?: React.ReactNode
  triggerRegion?: React.RefObject<View | null>
  optionList?: boolean
  alignedOption?: boolean
  drawerStops?: DrawerStops
  preferredWidth?: number
  side?: OverlaySide
  align?: OverlayAlign
  anchorOffsetY?: number
  modal?: boolean
  panelStyle?: StyleProp<ViewStyle>
  trapFocus?: boolean
  /** Whether a press on the dim, or outside an anchored panel, dismisses it. An alert dialog's doesn't. */
  closeOnOutsidePress?: boolean
  placement?: "dialog" | "popover" | "drawer" | "sheet" | "navigation"
  returnFocus: React.RefObject<View | null>
  onDismiss: () => void
  children: React.ReactNode
}) {
  const registry = useContext(Registry)
  if (!registry) throw new Error("Wrap native Vega overlays in OverlayHost.")
  const parent = useContext(PortalOwner)
  const mountId = useId()
  // A trigger can reopen during its exit. Keep the animated layer and remount the new editor/list.
  const owner = overlayKeys.get(returnFocus) ?? mountId
  useLayoutEffect(() => {
    overlayKeys.set(returnFocus, owner)
  }, [returnFocus, owner])
  const content = (
    <LayerPanel
      anchor={anchor}
      anchorHeight={anchorHeight}
      anchorEditor={anchorEditor}
      triggerRegion={triggerRegion}
      optionList={optionList}
      alignedOption={alignedOption}
      drawerStops={drawerStops}
      host={registry.host}
      placement={placement}
      preferredWidth={preferredWidth}
      side={side}
      align={align}
      anchorOffsetY={anchorOffsetY}
      modal={modal}
      panelStyle={panelStyle}
      closeOnOutsidePress={closeOnOutsidePress}
      onDismiss={onDismiss}
    >
      <React.Fragment key={mountId}>{children}</React.Fragment>
    </LayerPanel>
  )
  useLayoutEffect(() => {
    registry.present({
      owner,
      parent,
      drawer: placement === "drawer",
      content,
      trapFocus,
      onDismiss,
      modal: modal ?? (!anchor || Platform.OS !== "macos"),
      blocksBackground: modal !== false,
    })
  }, [
    registry,
    owner,
    parent,
    content,
    trapFocus,
    onDismiss,
    anchor,
    modal,
    placement,
  ])
  useLayoutEffect(() => {
    if (modal !== false) Keyboard.dismiss()
    return () => {
      registry.remove(owner)
      if (modal !== false) registry.restore(parent, returnFocus)
    }
  }, [registry, owner, parent, returnFocus, modal])
  return null
}

function LayerPanel({
  anchor,
  anchorHeight,
  anchorEditor,
  triggerRegion,
  optionList = false,
  alignedOption = false,
  drawerStops,
  placement,
  preferredWidth,
  side,
  align,
  anchorOffsetY,
  modal,
  panelStyle,
  host,
  closeOnOutsidePress,
  onDismiss,
  children,
}: {
  anchor?: React.RefObject<View | null>
  anchorHeight?: number
  anchorEditor?: React.ReactNode
  triggerRegion?: React.RefObject<View | null>
  optionList?: boolean
  alignedOption?: boolean
  drawerStops?: DrawerStops
  preferredWidth?: number
  side?: OverlaySide
  align?: OverlayAlign
  anchorOffsetY?: number
  modal?: boolean
  panelStyle?: StyleProp<ViewStyle>
  placement?: "dialog" | "popover" | "drawer" | "sheet" | "navigation"
  host: React.RefObject<View | null>
  closeOnOutsidePress: boolean
  onDismiss: () => void
  children: React.ReactNode
}) {
  const palette = usePalette()
  const outsidePress = closeOnOutsidePress ? onDismiss : undefined
  const window = useWindowDimensions()
  const anchored =
    (Platform.OS === "macos" || modal === false) && Boolean(anchor)
  const [place, setPlace] = useState<{
    bounds: Frame
    trigger: Frame
    region?: Frame
  } | null>(null)
  const [{ height: panelHeight, width: panelWidth }, setSize] = useState({
    height: 0,
    width: 0,
  })
  useLayoutEffect(() => {
    const root = host.current
    const trigger = anchor?.current
    if (!anchored || !root || !trigger) return
    let active = true
    measure(root, (bounds) =>
      measure(trigger, (rect) => {
        if (!active) return
        if (triggerRegion?.current) {
          measure(triggerRegion.current, (region) => {
            if (active) setPlace({ bounds, trigger: rect, region })
          })
        } else setPlace({ bounds, trigger: rect })
      })
    )
    return () => {
      active = false
    }
  }, [
    anchored,
    anchor,
    anchorHeight,
    triggerRegion,
    host,
    preferredWidth,
    side,
    align,
    window.width,
    window.height,
    window.fontScale,
  ])
  const [inset, setInset] = useState(0)
  useLayoutEffect(() => {
    if (Platform.OS !== "ios") return
    let revision = 0
    function update(top?: number) {
      const current = ++revision
      if (top === undefined || !host.current) return setInset(0)
      measure(host.current, (bounds) => {
        if (current === revision)
          setInset(Math.max(0, bounds.y + bounds.height - top))
      })
    }
    update(Keyboard.metrics()?.screenY)
    const frame = Keyboard.addListener("keyboardWillChangeFrame", (event) =>
      update(event.endCoordinates.screenY)
    )
    const hide = Keyboard.addListener("keyboardWillHide", () => update())
    return () => {
      revision++
      frame.remove()
      hide.remove()
    }
  }, [host, window.width, window.height])
  const floating = anchored &&
    place && {
      position: "absolute" as const,
      ...anchoredFrame(
        { ...place.bounds, height: place.bounds.height - inset },
        place.trigger,
        panelHeight,
        preferredWidth,
        side,
        align,
        anchorOffsetY,
        placement === "navigation" ? 8 : 4,
        inset
      ),
    }
  const edge =
    !anchored && (placement === "drawer" || placement === "sheet") && side
  const horizontalEdge = edge === "left" || edge === "right"
  const { closing, drawerDepth, onExited } = useContext(Presentation)
  const drawer =
    placement === "drawer" ||
    (!anchored &&
      Platform.OS !== "macos" &&
      placement !== "dialog" &&
      placement !== "sheet")
  const movingSide =
    edge ||
    (placement === "sheet" && Platform.OS === "macos" ? "right" : "bottom")
  const horizontalSlide = movingSide === "left" || movingSide === "right"
  const sign = movingSide === "top" || movingSide === "left" ? -1 : 1
  const extent =
    drawerStops?.value ?? (horizontalSlide ? panelWidth : panelHeight)
  const distance = drawer ? extent + (movingSide === "bottom" ? 120 : 32) : 0
  const measured = (!anchored || !!place) && panelHeight > 0
  const { opacity, offset, reduce } = usePresentation(
    !closing,
    measured,
    onExited,
    drawer ? "drawer" : placement === "navigation" ? "navigation" : "popup",
    distance,
    !drawerStops
  )
  const gesture = useDrawerDrag(
    drawer && !closing,
    horizontalSlide,
    sign,
    extent,
    drawerStops,
    onDismiss
  )
  const { drag } = gesture
  const depthScale = useMotionValue(
    Math.max(0.9, 1 - drawerDepth * 0.04),
    motion.release,
    motion.spring,
    !drawerStops
  )
  const scrimOpacity =
    drawer && !reduce
      ? Animated.add(offset, Animated.multiply(drag, sign)).interpolate({
          inputRange: [0, Math.max(1, distance)],
          outputRange: [1, 0],
          extrapolate: "clamp",
        })
      : opacity
  // Determine which physical edge faces the trigger after collision handling.
  const popupSide =
    floating && place
      ? "bottom" in floating
        ? "top"
        : side === "left" || side === "right"
          ? floating.left < place.trigger.x - place.bounds.x
            ? "left"
            : "right"
          : "bottom"
      : undefined
  const popupHorizontal = popupSide === "left" || popupSide === "right"
  const fraction = align === "end" ? 1 : align === "center" ? 0.5 : 0
  const transformOrigin =
    floating && place
      ? [
          popupHorizontal
            ? popupSide === "right"
              ? 0
              : floating.width
            : place.trigger.x -
              place.bounds.x +
              place.trigger.width * fraction -
              floating.left,
          popupHorizontal && "top" in floating
            ? place.trigger.y -
              place.bounds.y +
              place.trigger.height * fraction -
              (floating.top ?? 0)
            : popupSide === "top"
              ? panelHeight
              : 0,
          0,
        ]
      : undefined
  const slide = drawer
    ? Animated.add(drag, Animated.multiply(offset, sign))
    : Animated.multiply(offset, 24 * sign)
  const optionOffset =
    optionList && !alignedOption
      ? popupSide === "right" || popupSide === "bottom"
        ? -4
        : 4
      : 0
  const transform =
    drawer || placement === "sheet"
      ? [
          horizontalSlide ? { translateX: slide } : { translateY: slide },
          { scale: depthScale },
        ]
      : [
          popupHorizontal
            ? { translateX: Animated.multiply(offset, optionOffset) }
            : { translateY: Animated.multiply(offset, optionOffset) },
          {
            scale: offset.interpolate({
              inputRange: [0, 1],
              outputRange: [1, alignedOption ? 1 : 0.96],
            }),
          },
        ]
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.layer,
        !anchored && inset > 0 && { bottom: inset },
        ((Platform.OS !== "macos" && placement !== "dialog") ||
          placement === "drawer") &&
          styles.phone,
        placement === "sheet" && Platform.OS === "macos" && styles.side,
        edge && {
          padding: 0,
          justifyContent:
            edge === "top"
              ? "flex-start"
              : edge === "bottom"
                ? "flex-end"
                : "center",
          alignItems:
            edge === "left"
              ? "flex-start"
              : edge === "right"
                ? "flex-end"
                : "stretch",
        },
      ]}
      accessibilityViewIsModal={!closing && modal !== false}
      pointerEvents={modal === false ? "box-none" : "auto"}
      onAccessibilityEscape={onDismiss}
    >
      {modal === false && place?.region && (
        <DismissOutsideRegion
          region={place.region}
          bounds={place.bounds}
          dismiss={outsidePress}
        />
      )}
      {modal !== false && (
        <Pressable
          accessible={false}
          focusable={false}
          onPress={outsidePress}
          style={[StyleSheet.absoluteFill, macCursor("default")]}
        >
          {!anchored && (
            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                styles.scrim,
                { opacity: scrimOpacity },
              ]}
            />
          )}
        </Pressable>
      )}
      <Animated.View
        {...gesture.handlers}
        onLayout={({ nativeEvent: { layout } }) =>
          setSize((size) => {
            const height = drawerStops
              ? size.height || layout.height
              : layout.height
            return size.width === layout.width && size.height === height
              ? size
              : { width: layout.width, height }
          })
        }
        style={[
          styles.panel,
          macCursor("default"),
          { backgroundColor: palette.popover, borderColor: palette.border },
          floating || styles.sheet,
          !anchored && preferredWidth != null && { maxWidth: preferredWidth },
          placement === "sheet" &&
            Platform.OS === "macos" && {
              height: "100%",
              maxHeight: "100%",
              maxWidth: preferredWidth ?? 384,
              borderRadius: 0,
            },
          edge &&
            (horizontalEdge
              ? {
                  width: "80%",
                  maxWidth: preferredWidth ?? 384,
                  height: "100%",
                  maxHeight: "100%",
                  borderRadius: 0,
                }
              : {
                  width: "100%",
                  maxWidth: "100%",
                  height: undefined,
                  maxHeight: "90%",
                  borderRadius: 0,
                }),
          panelStyle,
          drawerStops && { height: gesture.height },
          {
            opacity: measured ? opacity : 0,
            transform,
            ...(transformOrigin ? { transformOrigin } : {}),
          },
        ]}
      >
        {(!anchored || place) && children}
      </Animated.View>
      {!closing && place && anchorEditor && (
        <View
          style={{
            position: "absolute",
            left: place.trigger.x - place.bounds.x,
            top: place.trigger.y - place.bounds.y,
            width: place.trigger.width,
            height: place.trigger.height,
            backgroundColor: palette.background,
          }}
        >
          {anchorEditor}
        </View>
      )}
    </View>
  )
}

// Keep the trigger row interactive while clicks elsewhere dismiss a navigation panel.
function DismissOutsideRegion({
  region,
  bounds,
  dismiss,
}: {
  region: Frame
  bounds: Frame
  dismiss?: () => void
}) {
  const left = Math.max(0, region.x - bounds.x)
  const top = Math.max(0, region.y - bounds.y)
  const right = Math.max(0, bounds.width - left - region.width)
  const bottom = Math.max(0, bounds.height - top - region.height)
  const hitRegions: ViewStyle[] = [
    { top: 0, left: 0, right: 0, height: top },
    { bottom: 0, left: 0, right: 0, height: bottom },
    { top, bottom, left: 0, width: left },
    { top, bottom, right: 0, width: right },
  ]
  return hitRegions.map((rect, i) => (
    <Pressable
      key={i}
      accessible={false}
      focusable={false}
      onPress={dismiss}
      style={[{ position: "absolute" }, rect, macCursor("default")]}
    />
  ))
}

export function ConfirmationSheet({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  busy = false,
  onCancel,
  onConfirm,
  returnFocus,
  testID,
}: {
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
  returnFocus: React.RefObject<View | null>
  testID?: string
}) {
  const palette = usePalette()
  const cancel = useRef<View>(null)
  const confirm = useRef<View>(null)
  const current = useRef<"cancel" | "confirm">("cancel")
  const dismiss = () => {
    if (!busy) onCancel()
  }
  const keys = macKeys(["Escape", "Tab"], (key) => {
    if (key === "Escape") dismiss()
    else {
      current.current = current.current === "cancel" ? "confirm" : "cancel"
      focusControl(
        current.current === "cancel" ? cancel.current : confirm.current
      )
    }
  })
  const onLayout = useCallback(() => focusControl(cancel.current), [])
  return (
    <Overlay
      placement="dialog"
      preferredWidth={512}
      trapFocus
      closeOnOutsidePress={overlayCloses("alert-dialog", "outside-press")}
      returnFocus={returnFocus}
      onDismiss={dismiss}
    >
      <View {...keys} style={styles.shrink} onLayout={onLayout}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.dialog}
        >
          <Text
            type="heading"
            style={{ fontSize: 18, lineHeight: 24, fontWeight: "600" }}
            accessibilityRole="header"
          >
            {title}
          </Text>
          <Text
            type="body-sm"
            style={{ color: palette["muted-foreground"], lineHeight: 21 }}
          >
            {description}
          </Text>
          <View style={styles.confirmActions}>
            <Button
              variant="outline"
              ref={cancel}
              onFocus={() => {
                current.current = "cancel"
              }}
              testID={testID && testID + "-cancel"}
              disabled={busy}
              onPress={dismiss}
            >
              {cancelLabel}
            </Button>
            <Button
              ref={confirm}
              onFocus={() => {
                current.current = "confirm"
              }}
              testID={testID && testID + "-confirm"}
              disabled={busy}
              variant="primary"
              onPress={onConfirm}
            >
              {confirmLabel}
            </Button>
          </View>
        </ScrollView>
      </View>
    </Overlay>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  layer: { alignItems: "center", justifyContent: "center", padding: 12 },
  phone: { justifyContent: "flex-end" },
  side: { alignItems: "flex-end", padding: 0 },
  scrim: { backgroundColor: "rgba(0,0,0,0.55)" },
  panel: { borderWidth: 1, borderRadius: radii.lg, overflow: "hidden" },
  sheet: { width: "100%", maxWidth: 480, maxHeight: "90%" },
  dialog: { padding: 24, gap: 6 },
  confirmActions: {
    flexDirection: Platform.OS === "macos" ? "row" : "column",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 18,
  },
})
