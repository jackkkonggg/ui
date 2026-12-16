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
import { focusControl, macCursor } from "./focus"
import { Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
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
import { presentsAnchored } from "./overlay-presentation"

type Portal = { owner: string; closing?: boolean }
type Layer = Portal & {
  parent?: string
  drawer: boolean
  content: React.ReactNode
  trapFocus: boolean
  /** Whether the page behind is blurred: a modal layer presented away from its trigger. */
  dims: boolean
  /** Whether it blocks the page behind; see `Overlay`'s `modal`. */
  modal: boolean
  /** Dismisses a non-modal layer when a press lands outside it, then lets the press reach the page. */
  dismissOnOutsidePress?: () => void
  onDismiss: () => void
}
type OverlayRegistry = {
  host: React.RefObject<View | null>
  present: (layer: Layer) => void
  remove: (owner: string) => void
  /** Where a non-modal layer counts a press as inside: its panel and its trigger, in window coordinates. */
  setInside: (owner: string, frames: readonly Frame[]) => void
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
  const inside = useRef(new Map<string, readonly Frame[]>())
  useLayoutEffect(() => {
    latestLayers.current = layers
  }, [layers])
  const registry = useMemo(
    () => ({
      host,
      setInside: (owner: string, frames: readonly Frame[]) =>
        inside.current.set(owner, frames),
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
      remove: (owner: string) => {
        inside.current.delete(owner)
        setLayers((current) => {
          const closing = new Set([owner])
          return current.map((layer) => {
            if (layer.parent && closing.has(layer.parent))
              closing.add(layer.owner)
            return closing.has(layer.owner)
              ? { ...layer, closing: true }
              : layer
          })
        })
      },
    }),
    []
  )
  const active = layers.filter((layer) => !layer.closing)
  const top = active.at(-1)
  const blocked = active.some((layer) => layer.modal)
  // Sees every press first without claiming it, so a press outside a non-modal layer closes it and still lands.
  function pressOutside(x: number, y: number) {
    const layer = latestLayers.current.filter((l) => !l.closing).at(-1)
    const frames = layer && inside.current.get(layer.owner)
    if (!layer?.dismissOnOutsidePress || layer.modal || !frames?.length) return
    if (!frames.some((f) => contains(f, x, y))) layer.dismissOnOutsidePress()
  }
  return (
    <Registry.Provider value={registry}>
      <Notices.Provider value={setNotices}>
        <View
          ref={host}
          collapsable={false}
          style={styles.flex}
          onStartShouldSetResponderCapture={(e) => {
            pressOutside(e.nativeEvent.pageX, e.nativeEvent.pageY)
            return false
          }}
        >
          <OverlayBackground
            covered={blocked}
            blurred={layers.some((layer) => layer.dims)}
            pointerEvents={blocked ? "none" : "auto"}
            style={styles.flex}
          >
            <PortalOwner.Provider value={undefined}>
              {children}
            </PortalOwner.Provider>
          </OverlayBackground>
          {layers.map((layer, i) => {
            const above = layers.slice(i + 1).filter((next) => !next.closing)
            const covered = !!layer.closing || above.some((next) => next.modal)
            return (
              <OverlayBackground
                key={layer.owner}
                trapFocus={layer.trapFocus && layer === top}
                onRequestDismiss={layer === top ? layer.onDismiss : undefined}
                covered={covered}
                blurred={above.some((next) => next.dims)}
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

function contains(frame: Frame, x: number, y: number) {
  return (
    x >= frame.x &&
    x <= frame.x + frame.width &&
    y >= frame.y &&
    y <= frame.y + frame.height
  )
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
  modal = true,
  staysAnchored = false,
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
  /** A wider area around the trigger that a press outside a non-modal panel doesn't count as outside. */
  triggerRegion?: React.RefObject<View | null>
  optionList?: boolean
  alignedOption?: boolean
  drawerStops?: DrawerStops
  preferredWidth?: number
  side?: OverlaySide
  align?: OverlayAlign
  anchorOffsetY?: number
  /**
   * Whether it blocks the page behind, on every platform: a press outside lands on the dim or the panel's catcher, and
   * focus returns to `returnFocus` when it closes. A non-modal overlay lets a press outside reach the page.
   */
  modal?: boolean
  /** Floats beside `anchor` even where anchored overlays otherwise present as sheets, as on a phone. */
  staysAnchored?: boolean
  panelStyle?: StyleProp<ViewStyle>
  trapFocus?: boolean
  /** Whether a press on the dim, or outside the panel, dismisses it. An alert dialog's doesn't. */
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
  const anchored = Boolean(anchor) && presentsAnchored(staysAnchored)
  const onInside = useCallback(
    (frames: readonly Frame[]) => registry.setInside(owner, frames),
    [registry, owner]
  )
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
      anchored={anchored}
      modal={modal}
      panelStyle={panelStyle}
      closeOnOutsidePress={closeOnOutsidePress}
      onInside={modal ? undefined : onInside}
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
      modal,
      dims: modal && !anchored,
      dismissOnOutsidePress: closeOnOutsidePress ? onDismiss : undefined,
    })
  }, [
    registry,
    owner,
    parent,
    content,
    trapFocus,
    onDismiss,
    anchored,
    modal,
    closeOnOutsidePress,
    placement,
  ])
  useLayoutEffect(() => {
    if (modal) Keyboard.dismiss()
    return () => {
      registry.remove(owner)
      if (modal) registry.restore(parent, returnFocus)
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
  anchored,
  modal,
  panelStyle,
  host,
  closeOnOutsidePress,
  onInside,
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
  anchored: boolean
  modal: boolean
  panelStyle?: StyleProp<ViewStyle>
  placement?: "dialog" | "popover" | "drawer" | "sheet" | "navigation"
  host: React.RefObject<View | null>
  closeOnOutsidePress: boolean
  /** Reports the frames a non-modal panel counts as inside, so the host can tell a press outside it. */
  onInside?: (frames: readonly Frame[]) => void
  onDismiss: () => void
  children: React.ReactNode
}) {
  const palette = usePalette()
  const panel = useRef<View>(null)
  const outsidePress = closeOnOutsidePress ? onDismiss : undefined
  const window = useWindowDimensions()
  const [place, setPlace] = useState<{
    bounds: Frame
    trigger: Frame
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
        if (active) setPlace({ bounds, trigger: rect })
      })
    )
    return () => {
      active = false
    }
  }, [
    anchored,
    anchor,
    anchorHeight,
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
  // The panel and its trigger (or the wider trigger region) count as inside; a press anywhere else is outside.
  useLayoutEffect(() => {
    const view = panel.current
    if (!onInside || !view || !panelHeight) return
    let active = true
    measure(view, (frame) => {
      const around = triggerRegion?.current ?? anchor?.current
      if (!around) return active && onInside([frame])
      measure(around, (trigger) => active && onInside([frame, trigger]))
    })
    return () => {
      active = false
    }
  }, [onInside, place, panelHeight, panelWidth, anchor, triggerRegion])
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
      accessibilityViewIsModal={!closing && modal}
      pointerEvents={modal ? "auto" : "box-none"}
      onAccessibilityEscape={onDismiss}
    >
      {modal && (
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
        ref={panel}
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
  const keys = keyboardProps(["Escape", "Tab"], (key) => {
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
