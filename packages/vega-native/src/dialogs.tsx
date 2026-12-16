import React, { useCallback, useRef, useState } from "react"
import { overlayBehaviour, overlayCloses } from "@jackkkonggg/vega-ui/overlay"
import { Platform, Pressable, ScrollView, View } from "react-native"

import { Action } from "./action"
import { Button, type ButtonProps } from "./controls"
import { focusControl, macCursor } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { ConfirmationSheet, Overlay } from "./overlay"
import type { OverlaySide } from "./overlay-placement"

export type DialogProps = {
  trigger: string
  title: string
  children: React.ReactNode | ((close: () => void) => React.ReactNode)
  description?: string
  preferredWidth?: number
  showCloseButton?: boolean
  triggerStyle?: ButtonProps["style"]
  triggerVariant?: ButtonProps["variant"]
  kind?: "dialog" | "sheet" | "drawer" | "popover"
  side?: OverlaySide
}
export function Dialog({
  trigger,
  title,
  children,
  triggerStyle,
  triggerVariant = "outline",
  description,
  preferredWidth,
  showCloseButton,
  kind = "dialog",
  side,
}: DialogProps) {
  const [open, setOpen] = useState(false),
    anchor = useRef<View>(null),
    close = useRef<View>(null)
  const initial = useCallback(() => focusControl(close.current), [])
  const p = usePalette()
  // Modality comes from the shared model, the same on every platform: a popover sits beside the page, so a press
  // outside reaches the page, and closing it any other way hands focus back to the trigger itself.
  const behaviour = overlayBehaviour(kind)
  const modal = behaviour.modal === true
  const dismiss = () => {
    setOpen(false)
    if (!modal) focusControl(anchor.current)
  }
  const sidePanel =
    (kind === "sheet" && Platform.OS === "macos") ||
    side === "left" ||
    side === "right"
  const showClose = showCloseButton ?? (kind === "dialog" || kind === "sheet")
  return (
    <>
      <Button
        ref={anchor}
        style={triggerStyle}
        variant={triggerVariant}
        accessibilityState={{ expanded: open }}
        onClick={() =>
          open
            ? overlayCloses(kind, "trigger-press") && dismiss()
            : setOpen(true)
        }
      >
        {trigger}
      </Button>
      {open && (
        <Overlay
          modal={modal}
          trapFocus={behaviour.tab === "trap"}
          returnFocus={anchor}
          anchor={kind === "popover" ? anchor : undefined}
          align={kind === "popover" ? "center" : undefined}
          preferredWidth={
            preferredWidth ??
            (kind === "popover" ? 320 : kind === "dialog" ? 448 : undefined)
          }
          placement={kind}
          side={side}
          closeOnOutsidePress={overlayCloses(kind, "outside-press")}
          onDismiss={() => setOpen(false)}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: kind === "dialog" ? 24 : 16,
              gap: kind === "dialog" ? 24 : 16,
              flexGrow: sidePanel ? 1 : undefined,
            }}
            {...keyboardProps(["Escape"], dismiss)}
          >
            <View style={{ gap: 6, paddingRight: showClose ? 24 : 0 }}>
              <Text
                type="heading"
                style={{
                  fontSize: kind === "dialog" ? 18 : 16,
                  lineHeight: 22,
                  fontWeight: "600",
                }}
                accessibilityRole="header"
              >
                {title}
              </Text>
              {description && (
                <Text
                  type="body-sm"
                  style={{ lineHeight: 20, color: p["muted-foreground"] }}
                >
                  {description}
                </Text>
              )}
            </View>
            {typeof children === "function" ? children(dismiss) : children}
            {typeof children !== "function" && (
              <Button ref={close} onClick={dismiss}>
                Close
              </Button>
            )}
            {showClose && (
              <View style={{ position: "absolute", right: 12, top: 12 }}>
                <Action
                  accessibilityLabel="Close"
                  onPress={dismiss}
                  style={{
                    minHeight: 28,
                    width: 28,
                    paddingVertical: 0,
                    paddingHorizontal: 0,
                    justifyContent: "center",
                  }}
                >
                  <Icon name="close" size={16} color={p["muted-foreground"]} />
                </Action>
              </View>
            )}
            {typeof children !== "function" && <View onLayout={initial} />}
          </ScrollView>
        </Overlay>
      )}
    </>
  )
}
export function Sheet(props: Omit<DialogProps, "kind">) {
  return <Dialog {...props} kind="sheet" />
}
function DrawerHandle({
  snap,
  expanded,
  resize,
  close,
}: {
  snap: boolean
  expanded: boolean
  resize: (value: boolean) => void
  close: () => void
}) {
  const p = usePalette()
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
        onPress={() => {
          if (snap) resize(!expanded)
          else close()
        }}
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
            borderRadius: 2,
            backgroundColor: p["muted-foreground"],
          }}
        />
      </Pressable>
    </View>
  )
}
type DrawerProps = Omit<DialogProps, "kind" | "title"> & {
  title?: string
  modal?: boolean
  showSwipeHandle?: boolean
  drawerStops?: React.ComponentProps<typeof Overlay>["drawerStops"]
  panelStyle?: React.ComponentProps<typeof Overlay>["panelStyle"]
  triggerSize?: "default" | "sm"
}
export function Drawer({
  modal,
  drawerStops,
  panelStyle,
  showSwipeHandle,
  triggerSize,
  title,
  ...props
}: DrawerProps) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<View>(null)
  const close = () => setOpen(false)
  const stops = drawerStops?.points ?? []
  const index = drawerStops ? stops.indexOf(drawerStops.value) : -1
  const p = usePalette()
  const content =
    typeof props.children === "function"
      ? open && props.children(close)
      : props.children
  return (
    <>
      <Button
        ref={anchor}
        variant={props.triggerVariant ?? "outline"}
        size={triggerSize}
        style={props.triggerStyle}
        accessibilityState={{ expanded: open }}
        onClick={() => setOpen(true)}
      >
        {props.trigger}
      </Button>
      {open && (
        <Overlay
          placement="drawer"
          returnFocus={anchor}
          trapFocus={modal !== false}
          modal={modal !== false}
          side={props.side}
          preferredWidth={props.preferredWidth}
          panelStyle={panelStyle}
          drawerStops={drawerStops}
          closeOnOutsidePress={overlayCloses("drawer", "outside-press", {
            modal,
          })}
          onDismiss={close}
        >
          {(showSwipeHandle ?? (!props.side || props.side === "bottom")) && (
            <DrawerHandle
              snap={stops.length > 1}
              expanded={index === stops.length - 1}
              resize={(increase) =>
                drawerStops?.onChange(
                  stops[
                    Math.max(
                      0,
                      Math.min(stops.length - 1, index + (increase ? 1 : -1))
                    )
                  ]
                )
              }
              close={close}
            />
          )}
          {title ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 16, gap: 16 }}
              {...keyboardProps(["Escape"], close)}
            >
              <Text
                type="heading"
                accessibilityRole="header"
                style={{ fontSize: 16, lineHeight: 22 }}
              >
                {title}
              </Text>
              {props.description && (
                <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
                  {props.description}
                </Text>
              )}
              {content}
              {(props.showCloseButton ||
                typeof props.children !== "function") && (
                <Button onClick={close}>Close</Button>
              )}
            </ScrollView>
          ) : (
            content
          )}
        </Overlay>
      )}
    </>
  )
}
export function Popover(props: Omit<DialogProps, "kind">) {
  return <Dialog {...props} kind="popover" />
}
export function AlertDialog({
  trigger,
  title,
  description,
  onConfirm,
  confirmLabel,
  cancelLabel,
}: {
  trigger: string
  title: string
  description: string
  onConfirm: () => void
  confirmLabel?: string
  cancelLabel?: string
}) {
  const ref = useRef<View>(null),
    [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" ref={ref} onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      {open && (
        <ConfirmationSheet
          returnFocus={ref}
          title={title}
          description={description}
          confirmLabel={confirmLabel}
          cancelLabel={cancelLabel}
          onCancel={() => setOpen(false)}
          onConfirm={() => {
            setOpen(false)
            onConfirm()
          }}
        />
      )}
    </>
  )
}
