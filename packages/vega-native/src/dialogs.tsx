import React, { useCallback, useRef, useState } from "react"
import { Platform, ScrollView, View } from "react-native"

import { Action } from "./action"
import { Button, type ButtonProps } from "./controls"
import { focusControl, macKeys } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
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
        onPress={() => setOpen(true)}
      >
        {trigger}
      </Button>
      {open && (
        <Overlay
          trapFocus
          returnFocus={anchor}
          anchor={kind === "popover" ? anchor : undefined}
          align={kind === "popover" ? "center" : undefined}
          preferredWidth={
            preferredWidth ??
            (kind === "popover" ? 320 : kind === "dialog" ? 448 : undefined)
          }
          placement={kind}
          side={side}
          onDismiss={() => setOpen(false)}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: kind === "dialog" ? 24 : 16,
              gap: kind === "dialog" ? 24 : 16,
              flexGrow: sidePanel ? 1 : undefined,
            }}
            {...macKeys(["Escape"], () => setOpen(false))}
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
            {typeof children === "function"
              ? children(() => setOpen(false))
              : children}
            {typeof children !== "function" && (
              <Button ref={close} onPress={() => setOpen(false)}>
                Close
              </Button>
            )}
            {showClose && (
              <View style={{ position: "absolute", right: 12, top: 12 }}>
                <Action
                  accessibilityLabel="Close"
                  onPress={() => setOpen(false)}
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
export function Drawer(props: Omit<DialogProps, "kind">) {
  return <Dialog {...props} kind="drawer" />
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
      <Button variant="outline" ref={ref} onPress={() => setOpen(true)}>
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
