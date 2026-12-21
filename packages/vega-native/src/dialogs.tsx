import React, { createContext, use, useCallback, useRef } from "react"
import type { AlertDialogContentProps as AlertDialogContentContract } from "@jackkkonggg/vega-ui/alert-dialog"
import type { DrawerSwipeDirection } from "@jackkkonggg/vega-ui/drawer"
import {
  focusAfterClose,
  initialFocusTarget,
  overlayBehaviour,
  overlayCloses,
  type OverlayKind,
  type OverlayModal,
  type OverlayOptions,
  type OverlayReason,
} from "@jackkkonggg/vega-ui/overlay"
import type {
  OverlayAlign,
  OverlayInitialFocus,
  OverlaySide,
} from "@jackkkonggg/vega-ui/overlay"
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"

import { useControllableState } from "./controllable"
import { Button, FillButtons, type ButtonProps } from "./controls"
import { focusControl, macCursor } from "./focus"
import { ClosePart, FocusScopeProvider, useFocusScope } from "./focus-scope"
import { Icon, Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { Overlay } from "./overlay"
import type { DrawerStops } from "./overlay-motion"
import { useControlRadii } from "./radius"

/**
 * Dialog, Sheet, Drawer, Popover and AlertDialog as web's compound parts. One set of parts serves all five, as one
 * overlay model does: the kind decides modality, which dismissals close it and where focus starts
 * (`@jackkkonggg/vega-ui/overlay`), and each kind's exports only name the parts web names.
 */
type PartsKind = Exclude<OverlayKind, "tooltip" | "hover-card">

type OverlayParts = {
  kind: PartsKind
  open: boolean
  setOpen: (open: boolean) => void
  /** Closes for `reason`, handing focus back to the trigger when the model says so. */
  close: (reason: OverlayReason) => void
  trigger: React.RefObject<View | null>
  options: OverlayOptions
  drawer?: { side: OverlaySide; showSwipeHandle?: boolean }
}
const OverlayPartsContext = createContext<OverlayParts | null>(null)
function useParts(part: string) {
  const parts = use(OverlayPartsContext)
  if (!parts) throw new Error(`${part} must be inside an overlay root.`)
  return parts
}

/** Whether the content shows a close button in its corner, which the header leaves room for. */
const CornerClose = createContext(false)

type RootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

function OverlayRoot({
  kind,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal,
  dismissible,
  drawer,
  children,
}: RootProps & {
  kind: PartsKind
  modal?: OverlayModal
  dismissible?: boolean
  drawer?: OverlayParts["drawer"]
}) {
  const [open, setOpen] = useControllableState(
    openProp,
    defaultOpen,
    onOpenChange
  )
  const trigger = useRef<View>(null)
  const options = { modal, dismissible }
  const behaviour = overlayBehaviour(kind, options)
  const parts: OverlayParts = {
    kind,
    open,
    setOpen,
    close: (reason) => {
      setOpen(false)
      // A modal overlay's layer hands focus back as it unmounts; one beside the page does it here.
      if (behaviour.modal === false && focusAfterClose(reason) === "trigger")
        focusControl(trigger.current)
    },
    trigger,
    options,
    drawer,
  }
  return <OverlayPartsContext value={parts}>{children}</OverlayPartsContext>
}

type TriggerProps = Omit<ButtonProps, "onClick" | "children"> & {
  children?: React.ReactNode
}

function OverlayTrigger({
  part,
  variant = "outline",
  children,
  ...props
}: TriggerProps & { part: string }) {
  const parts = useParts(part)
  return (
    <Button
      {...props}
      ref={parts.trigger}
      variant={variant}
      accessibilityState={{ ...props.accessibilityState, expanded: parts.open }}
      onClick={() => {
        if (!parts.open) parts.setOpen(true)
        else if (overlayCloses(parts.kind, "trigger-press", parts.options))
          parts.close("trigger-press")
      }}
    >
      {children}
    </Button>
  )
}

type InitialFocus = OverlayInitialFocus | React.RefObject<View | null>

type ContentProps = {
  children?: React.ReactNode
  /** Where focus starts: the contract's choices, or a ref to a control inside. */
  initialFocus?: InitialFocus
  showCloseButton?: boolean
  side?: OverlaySide
  align?: OverlayAlign
  sideOffset?: number
  alignOffset?: number
  /** Width the panel prefers, in points, where the platform floats it. */
  preferredWidth?: number
  panelStyle?: StyleProp<ViewStyle>
  drawerStops?: DrawerStops
}

const preferredWidths: Partial<Record<PartsKind, number>> = {
  dialog: 448,
  popover: 320,
  "alert-dialog": 512,
}
const spacious = (kind: PartsKind) =>
  kind === "dialog" || kind === "alert-dialog"

function OverlayContent({
  part,
  children,
  initialFocus = "auto",
  showCloseButton = false,
  side,
  align,
  sideOffset,
  alignOffset,
  preferredWidth,
  panelStyle,
  drawerStops,
  frequency,
}: ContentProps & { part: string; frequency?: "frequent" | "occasional" }) {
  const parts = useParts(part)
  const { kind, options, trigger } = parts
  const behaviour = overlayBehaviour(kind, options)
  const scope = useFocusScope()
  const content = useRef<ScrollView>(null)
  const p = usePalette()
  const startFocus = useCallback(() => {
    if (typeof initialFocus === "object") {
      focusControl(initialFocus.current)
      return
    }
    const stops = scope.stops()
    const target = initialFocusTarget(
      kind,
      stops.map((stop, index) => ({ id: String(index), close: stop.close })),
      { ...options, initialFocus }
    )
    if (target === "content") {
      const node = content.current?.getNativeScrollRef?.()
      if (node) AccessibilityInfo.sendAccessibilityEvent(node as never, "focus")
    } else if (target !== undefined) {
      focusControl(stops[Number(target)]?.target() ?? null)
    }
  }, [initialFocus, kind, options, scope])
  if (!parts.open) return null
  const drawerSide = parts.drawer?.side ?? side
  const sidePanel =
    (kind === "sheet" && Platform.OS === "macos") ||
    drawerSide === "left" ||
    drawerSide === "right"
  const gap = spacious(kind) ? 24 : 16
  const escape = () => {
    if (overlayCloses(kind, "escape-key", options)) parts.close("escape-key")
  }
  return (
    <Overlay
      modal={behaviour.modal !== false}
      trapFocus={behaviour.tab === "trap"}
      returnFocus={trigger}
      anchor={kind === "popover" ? trigger : undefined}
      align={kind === "popover" ? (align ?? "center") : align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      preferredWidth={preferredWidth ?? preferredWidths[kind]}
      placement={kind === "alert-dialog" ? "dialog" : kind}
      frequency={frequency}
      side={drawerSide}
      panelStyle={panelStyle}
      drawerStops={drawerStops}
      closeOnOutsidePress={overlayCloses(kind, "outside-press", options)}
      onDismiss={(reason) => {
        if (overlayCloses(kind, reason, options)) parts.close(reason)
      }}
    >
      <OverlayPartsContext value={parts}>
        <FocusScopeProvider value={scope}>
          <CornerClose value={showCloseButton}>
            {kind === "drawer" &&
              (parts.drawer?.showSwipeHandle ?? drawerSide === "bottom") && (
                <DrawerHandle
                  stops={drawerStops}
                  close={() => parts.close("close-press")}
                />
              )}
            <ScrollView
              ref={content}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: gap,
                gap,
                flexGrow: sidePanel ? 1 : undefined,
              }}
              {...keyboardProps(["Escape"], escape)}
            >
              {children}
              {showCloseButton && (
                <View style={{ position: "absolute", right: 12, top: 12 }}>
                  <ClosePart value>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Close"
                      onClick={() => parts.close("close-press")}
                    >
                      <Icon name="close" color={p["muted-foreground"]} />
                    </Button>
                  </ClosePart>
                </View>
              )}
              <AfterFirstLayout run={startFocus} />
            </ScrollView>
          </CornerClose>
        </FocusScopeProvider>
      </OverlayPartsContext>
    </Overlay>
  )
}

/**
 * Runs `run` once the content above it has laid out. It sits last in the content, so it lays out again whenever the
 * content changes size; only the first layout of each open counts, since it mounts with the content.
 */
function AfterFirstLayout({ run }: { run: () => void }) {
  const done = useRef(false)
  return (
    <View
      onLayout={() => {
        if (done.current) return
        done.current = true
        run()
      }}
    />
  )
}

function DrawerHandle({
  stops,
  close,
}: {
  stops: DrawerStops | undefined
  close: () => void
}) {
  const radii = useControlRadii()
  const p = usePalette()
  const points = stops?.points ?? []
  const index = stops ? points.indexOf(stops.value) : -1
  const snap = points.length > 1
  const expanded = index === points.length - 1
  const resize = (increase: boolean) =>
    stops?.onChange(
      points[
        Math.max(0, Math.min(points.length - 1, index + (increase ? 1 : -1)))
      ]
    )
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center" }}>
      <Pressable
        accessibilityRole={snap ? "adjustable" : "button"}
        accessibilityLabel={snap ? "Drawer height" : "Dismiss drawer"}
        accessibilityValue={
          snap ? { text: expanded ? "Expanded" : "Compact" } : undefined
        }
        accessibilityActions={
          snap ? [{ name: "increment" }, { name: "decrement" }] : undefined
        }
        onAccessibilityAction={(e) =>
          resize(e.nativeEvent.actionName === "increment")
        }
        onPress={() => (snap ? resize(!expanded) : close())}
        style={{
          ...macCursor("pointer"),
          height: 22,
          width: 96,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 48,
            height: 4,
            borderRadius: radii.sm,
            backgroundColor: p["muted-foreground"],
          }}
        />
      </Pressable>
    </View>
  )
}

type SlotProps = { children?: React.ReactNode }

function OverlayHeader({ children }: SlotProps) {
  const corner = use(CornerClose)
  return (
    <View style={{ gap: 6, paddingRight: corner ? 24 : 0 }}>{children}</View>
  )
}

/** Answers sit in a row at the end on a Mac and stack full width on a phone, the primary one on top, as on web. */
const footerColumn = Platform.OS !== "macos"
function OverlayFooter({ children }: SlotProps) {
  return (
    <View
      style={{
        flexDirection: footerColumn ? "column-reverse" : "row",
        justifyContent: "flex-end",
        gap: 8,
      }}
    >
      <FillButtons value={footerColumn ? "column" : undefined}>
        {children}
      </FillButtons>
    </View>
  )
}

function OverlayTitle({ part, children }: SlotProps & { part: string }) {
  const { kind } = useParts(part)
  const large = spacious(kind)
  return (
    <Text
      type="heading"
      accessibilityRole="header"
      style={{
        fontSize: large ? 18 : 16,
        lineHeight: large ? 24 : 22,
        fontWeight: "600",
      }}
    >
      {children}
    </Text>
  )
}

function OverlayDescription({ children }: SlotProps) {
  const p = usePalette()
  return (
    <Text
      type="body-sm"
      style={{ lineHeight: 20, color: p["muted-foreground"] }}
    >
      {children}
    </Text>
  )
}

type CloseProps = Omit<ButtonProps, "onClick" | "children"> & {
  children?: React.ReactNode
  onClick?: () => void
}

function OverlayClose({
  part,
  variant = "outline",
  onClick,
  children,
  ...props
}: CloseProps & { part: string }) {
  const parts = useParts(part)
  return (
    <ClosePart value>
      <Button
        {...props}
        variant={variant}
        onClick={() => {
          onClick?.()
          parts.close("close-press")
        }}
      >
        {children}
      </Button>
    </ClosePart>
  )
}

// Dialog

export type DialogProps = RootProps & {
  modal?: OverlayModal
  dismissible?: boolean
}
export function Dialog(props: DialogProps) {
  return <OverlayRoot {...props} kind="dialog" />
}
export function DialogTrigger(props: TriggerProps) {
  return <OverlayTrigger {...props} part="DialogTrigger" />
}
export function DialogContent({
  showCloseButton = true,
  ...props
}: Omit<
  ContentProps,
  "side" | "align" | "sideOffset" | "alignOffset" | "drawerStops"
>) {
  return (
    <OverlayContent
      {...props}
      showCloseButton={showCloseButton}
      part="DialogContent"
    />
  )
}
export const DialogHeader = OverlayHeader
export function DialogFooter({
  showCloseButton = false,
  children,
}: SlotProps & { showCloseButton?: boolean }) {
  return (
    <OverlayFooter>
      {children}
      {showCloseButton && <DialogClose>Close</DialogClose>}
    </OverlayFooter>
  )
}
export function DialogTitle(props: SlotProps) {
  return <OverlayTitle {...props} part="DialogTitle" />
}
export const DialogDescription = OverlayDescription
export function DialogClose(props: CloseProps) {
  return <OverlayClose {...props} part="DialogClose" />
}

// Sheet

export type SheetProps = DialogProps
export function Sheet(props: SheetProps) {
  return <OverlayRoot {...props} kind="sheet" />
}
export function SheetTrigger(props: TriggerProps) {
  return <OverlayTrigger {...props} part="SheetTrigger" />
}
export function SheetContent({
  showCloseButton = true,
  // A phone presents a sheet from the bottom; the contract's default edge applies where it floats beside the page.
  side = Platform.OS === "macos" ? "right" : undefined,
  ...props
}: Omit<ContentProps, "align" | "sideOffset" | "alignOffset" | "drawerStops">) {
  return (
    <OverlayContent
      {...props}
      side={side}
      showCloseButton={showCloseButton}
      part="SheetContent"
    />
  )
}
export const SheetHeader = OverlayHeader
export const SheetFooter = OverlayFooter
export function SheetTitle(props: SlotProps) {
  return <OverlayTitle {...props} part="SheetTitle" />
}
export const SheetDescription = OverlayDescription
export function SheetClose(props: CloseProps) {
  return <OverlayClose {...props} part="SheetClose" />
}

// Drawer

const swipeSides: Record<DrawerSwipeDirection, OverlaySide> = {
  down: "bottom",
  up: "top",
  left: "left",
  right: "right",
}
export type DrawerProps = RootProps & {
  modal?: boolean
  dismissible?: boolean
  swipeDirection?: DrawerSwipeDirection
  /** Shows the grab handle. Defaults to showing it on a drawer from the bottom edge. */
  showSwipeHandle?: boolean
}
export function Drawer({
  swipeDirection = "down",
  showSwipeHandle,
  ...props
}: DrawerProps) {
  return (
    <OverlayRoot
      {...props}
      kind="drawer"
      drawer={{ side: swipeSides[swipeDirection], showSwipeHandle }}
    />
  )
}
export function DrawerTrigger(props: TriggerProps) {
  return <OverlayTrigger {...props} part="DrawerTrigger" />
}
export function DrawerContent(
  props: Omit<
    ContentProps,
    "side" | "align" | "sideOffset" | "alignOffset" | "showCloseButton"
  >
) {
  return <OverlayContent {...props} part="DrawerContent" />
}
export const DrawerHeader = OverlayHeader
export const DrawerFooter = OverlayFooter
export function DrawerTitle(props: SlotProps) {
  return <OverlayTitle {...props} part="DrawerTitle" />
}
export const DrawerDescription = OverlayDescription
export function DrawerClose(props: CloseProps) {
  return <OverlayClose {...props} part="DrawerClose" />
}

// Popover

export type PopoverProps = RootProps & { modal?: OverlayModal }
export function Popover(props: PopoverProps) {
  return <OverlayRoot {...props} kind="popover" />
}
export function PopoverTrigger(props: TriggerProps) {
  return <OverlayTrigger {...props} part="PopoverTrigger" />
}
export function PopoverContent(
  props: Omit<ContentProps, "showCloseButton" | "drawerStops"> & {
    frequency?: "frequent" | "occasional"
  }
) {
  return <OverlayContent {...props} part="PopoverContent" />
}
export function PopoverHeader({ children }: SlotProps) {
  return <View style={{ gap: 4 }}>{children}</View>
}
export function PopoverTitle({ children }: SlotProps) {
  return <Text type="label-strong">{children}</Text>
}
export const PopoverDescription = OverlayDescription

// AlertDialog

const AlertSize = createContext<"default" | "sm">("default")

export type AlertDialogProps = RootProps
export function AlertDialog(props: AlertDialogProps) {
  return <OverlayRoot {...props} kind="alert-dialog" />
}
export function AlertDialogTrigger(props: TriggerProps) {
  return <OverlayTrigger {...props} part="AlertDialogTrigger" />
}
export function AlertDialogContent({
  size = "default",
  ...props
}: Omit<
  ContentProps,
  | "side"
  | "align"
  | "sideOffset"
  | "alignOffset"
  | "drawerStops"
  | "showCloseButton"
> & { size?: AlertDialogContentContract["size"] }) {
  return (
    <AlertSize value={size ?? "default"}>
      <OverlayContent
        preferredWidth={size === "sm" ? 320 : undefined}
        {...props}
        part="AlertDialogContent"
      />
    </AlertSize>
  )
}
export function AlertDialogHeader({ children }: SlotProps) {
  const small = use(AlertSize) === "sm"
  return (
    <View style={{ gap: 6, alignItems: small ? "center" : "stretch" }}>
      {children}
    </View>
  )
}
export function AlertDialogFooter({ children }: SlotProps) {
  // A small alert dialog shares one row between its answers on every platform.
  if (use(AlertSize) !== "sm") return <OverlayFooter>{children}</OverlayFooter>
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      <FillButtons value="row">{children}</FillButtons>
    </View>
  )
}
export function AlertDialogMedia({ children }: SlotProps) {
  const radii = useControlRadii()
  const p = usePalette()
  return (
    <View
      style={{
        width: 64,
        height: 64,
        borderRadius: radii.md,
        backgroundColor: p.muted,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </View>
  )
}
export function AlertDialogTitle(props: SlotProps) {
  const small = use(AlertSize) === "sm"
  return (
    <View style={{ alignItems: small ? "center" : "flex-start" }}>
      <OverlayTitle {...props} part="AlertDialogTitle" />
    </View>
  )
}
export function AlertDialogDescription({ children }: SlotProps) {
  const p = usePalette()
  const small = use(AlertSize) === "sm"
  return (
    <Text
      type="body-sm"
      style={{
        lineHeight: 21,
        color: p["muted-foreground"],
        textAlign: small ? "center" : "left",
      }}
    >
      {children}
    </Text>
  )
}
type AlertAnswerProps = CloseProps
/** Runs `onClick`, then closes, as web's Action does. */
export function AlertDialogAction({
  variant = "default",
  ...props
}: AlertAnswerProps) {
  return <OverlayClose {...props} variant={variant} part="AlertDialogAction" />
}
export function AlertDialogCancel({
  variant = "outline",
  ...props
}: AlertAnswerProps) {
  return <OverlayClose {...props} variant={variant} part="AlertDialogCancel" />
}
