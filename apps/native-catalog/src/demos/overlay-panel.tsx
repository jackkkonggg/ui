import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native"

import { DemoRow, Hint } from "./layout"
import { OverlayIcon } from "./overlay-menu"

type Side = "top" | "right" | "bottom" | "left"
type Kind = "dialog" | "popover" | "sheet" | "drawer"
type TriggerProps = {
  label: string
  kind?: Kind
  variant?: "outline" | "secondary" | "destructive"
  small?: boolean
  width?: number
  side?: Side
  align?: "start" | "center" | "end"
  modal?: boolean
  panelStyle?: ViewStyle
  drawerStops?: React.ComponentProps<typeof V.Overlay>["drawerStops"]
  children: (close: () => void) => React.ReactNode
}
export function PanelTrigger({
  label,
  variant = "outline",
  kind = "dialog",
  small,
  width,
  side,
  align,
  modal,
  panelStyle,
  drawerStops,
  children,
}: TriggerProps) {
  const [open, set] = useState(false),
    anchor = useRef<View>(null)
  const close = () => set(false)
  return (
    <>
      <V.Button
        ref={anchor}
        style={{ alignSelf: "center" }}
        accessibilityState={{ expanded: open }}
        variant={variant}
        size={small ? "sm" : "default"}
        onPress={() => set(true)}
      >
        {label}
      </V.Button>
      {open && (
        <V.Overlay
          placement={kind}
          anchor={kind === "popover" ? anchor : undefined}
          returnFocus={anchor}
          trapFocus={modal !== false}
          modal={modal}
          side={side}
          align={align}
          preferredWidth={width}
          panelStyle={panelStyle}
          drawerStops={drawerStops}
          onDismiss={close}
        >
          {children(close)}
        </V.Overlay>
      )}
    </>
  )
}
function Heading({
  title,
  description,
  center = false,
}: {
  title: string
  description?: string
  center?: boolean
}) {
  const p = V.usePalette()
  return (
    <View
      style={{
        gap: 6,
        alignItems: center ? "center" : "stretch",
        flexShrink: 1,
      }}
    >
      <V.Text
        accessibilityRole="header"
        type="heading"
        style={{
          fontSize: 18,
          lineHeight: 24,
          fontWeight: "600",
          textAlign: center ? "center" : "left",
        }}
      >
        {title}
      </V.Text>
      {description && (
        <V.Text
          type="body-sm"
          style={{
            color: p["muted-foreground"],
            lineHeight: 21,
            textAlign: center ? "center" : "left",
          }}
        >
          {description}
        </V.Text>
      )}
    </View>
  )
}
function Dismiss({ close }: { close: () => void }) {
  return (
    <View style={{ position: "absolute", right: 12, top: 12 }}>
      <V.Button
        size="icon-xs"
        icon="close"
        accessibilityLabel="Close"
        variant="ghost"
        onPress={close}
      />
    </View>
  )
}
const profileDescription =
  "Make changes to your profile here. Click save when you're done."
const lorem =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
function Paragraphs({ height, gap = 16 }: { height: number; gap?: number }) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ maxHeight: height, flexShrink: 1 }}
      contentContainerStyle={{ gap }}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <V.Text key={i} style={{ lineHeight: 24 }}>
          {lorem}
        </V.Text>
      ))}
    </ScrollView>
  )
}
const alerts = {
  basic: [
    "Show Dialog",
    "Are you absolutely sure?",
    "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
    "Cancel",
    "Continue",
  ],
  small: [
    "Show Dialog",
    "Allow accessory to connect?",
    "Do you want to allow the USB accessory to connect to this device?",
    "Don't allow",
    "Allow",
  ],
  media: [
    "Share Project",
    "Share this project?",
    "Anyone with the link will be able to view and edit this project.",
    "Cancel",
    "Share",
  ],
  "small-media": [
    "Show Dialog",
    "Allow accessory to connect?",
    "Do you want to allow the USB accessory to connect to this device?",
    "Don't allow",
    "Allow",
  ],
  destructive: [
    "Delete Chat",
    "Delete chat?",
    "This will permanently delete this chat conversation. View Settings delete any memories saved during this chat.",
    "Cancel",
    "Delete",
  ],
}
export function AlertExample({ name }: { name: keyof typeof alerts }) {
  const p = V.usePalette(),
    { width } = useWindowDimensions(),
    small = ["small", "small-media", "destructive"].includes(name),
    center = small || width < 640
  const [label, title, description, cancel, confirm] = alerts[name],
    danger = name === "destructive",
    icon =
      name === "media"
        ? "PlusCircle"
        : name === "small-media"
          ? "Bluetooth"
          : danger
            ? "Trash"
            : undefined
  return (
    <PanelTrigger
      label={label}
      width={center ? 320 : 512}
      variant={danger ? "destructive" : "outline"}
    >
      {(close) => (
        <View style={{ padding: 24, gap: 24 }}>
          <View
            style={{
              flexDirection: center ? "column" : "row",
              alignItems: center ? "center" : "flex-start",
              gap: center ? 8 : 24,
            }}
          >
            {icon && (
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: radii.md,
                  backgroundColor: danger ? p.destructive + "2a" : p.muted,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <OverlayIcon
                  name={icon}
                  size={32}
                  color={danger ? p.destructive : undefined}
                />
              </View>
            )}
            <Heading title={title} description={description} center={center} />
          </View>
          <View
            style={{
              flexDirection: small || width >= 640 ? "row" : "column-reverse",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            <V.Button
              variant="outline"
              style={small ? { flex: 1 } : undefined}
              onPress={close}
            >
              {cancel}
            </V.Button>
            <V.Button
              variant={danger ? "destructive" : "default"}
              style={small ? { flex: 1 } : undefined}
              onPress={close}
            >
              {confirm}
            </V.Button>
          </View>
        </View>
      )}
    </PanelTrigger>
  )
}
export function DialogExample({
  name,
}: {
  name:
    | "close-button"
    | "no-close-button"
    | "sticky-footer"
    | "scrollable-content"
}) {
  const { height } = useWindowDimensions(),
    share = name === "close-button",
    none = name === "no-close-button",
    sticky = name === "sticky-footer"
  const label = share
    ? "Share"
    : none
      ? "No Close Button"
      : sticky
        ? "Sticky Footer"
        : "Scrollable Content"
  const description = share
    ? "Anyone who has this link will be able to view this."
    : none
      ? "This dialog doesn't have a close button in the top-right corner."
      : sticky
        ? "This dialog has a sticky footer that stays visible while the content scrolls."
        : "This is a dialog with scrollable content."
  return (
    <PanelTrigger label={label} width={share ? 448 : 512}>
      {(close) => (
        <View style={{ padding: 24, gap: 24, flexShrink: 1 }}>
          <View style={{ paddingRight: none ? 0 : 24 }}>
            <Heading
              title={share ? "Share link" : label}
              description={description}
            />
          </View>
          {share && (
            <V.Input
              label="Link"
              hideLabel
              editable={false}
              selectTextOnFocus
              defaultValue="https://ui.shadcn.com/docs/installation"
            />
          )}
          {!share && !none && <Paragraphs height={height * 0.5} />}
          {(share || sticky) && (
            <View style={{ alignItems: share ? "flex-start" : "flex-end" }}>
              <V.Button
                variant={sticky ? "outline" : "default"}
                onPress={close}
              >
                Close
              </V.Button>
            </View>
          )}
          {!none && <Dismiss close={close} />}
        </View>
      )}
    </PanelTrigger>
  )
}
export function SheetExample({ side }: { side?: Side }) {
  const { height } = useWindowDimensions(),
    edge = side ?? "right",
    full = edge === "left" || edge === "right"
  return (
    <PanelTrigger
      label={side ? side[0].toUpperCase() + side.slice(1) : "Open Sheet"}
      kind="sheet"
      side={edge}
      panelStyle={!full ? { maxHeight: height * 0.5 } : undefined}
    >
      {(close) => (
        <View
          style={{
            padding: 16,
            gap: 16,
            flexShrink: 1,
            flexGrow: full ? 1 : 0,
          }}
        >
          <View style={{ paddingRight: side ? 28 : 0 }}>
            <Heading
              title={side ? "Edit profile" : "No Close Button"}
              description={
                side
                  ? profileDescription
                  : "This sheet doesn't have a close button in the top-right corner. Click outside to close."
              }
            />
          </View>
          {side && (
            <>
              <Paragraphs height={full ? height : height * 0.38} gap={8} />
              <View style={{ marginTop: "auto", gap: 8 }}>
                <V.Button
                  variant="default"
                  style={{ alignSelf: "stretch" }}
                  onPress={close}
                >
                  Save changes
                </V.Button>
                <V.Button
                  style={{ alignSelf: "stretch" }}
                  variant="outline"
                  onPress={close}
                >
                  Cancel
                </V.Button>
              </View>
              <Dismiss close={close} />
            </>
          )}
        </View>
      )}
    </PanelTrigger>
  )
}
export function SheetSides() {
  return (
    <DemoRow>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <SheetExample key={side} side={side} />
      ))}
    </DemoRow>
  )
}
export function PopoverExample({
  form = false,
  align,
}: {
  form?: boolean
  align?: "start" | "center" | "end"
}) {
  return (
    <PanelTrigger
      label={align ? align[0].toUpperCase() + align.slice(1) : "Open Popover"}
      kind="popover"
      width={align ? 160 : form ? 256 : 320}
      small={!!align}
      align={align ?? "start"}
    >
      {() => (
        <View style={{ padding: 16, gap: 16 }}>
          {align ? (
            <V.Text type="body-sm">Aligned to {align}</V.Text>
          ) : (
            <>
              <View style={{ gap: 4 }}>
                <V.Text type="label-strong">Dimensions</V.Text>
                <Hint>Set the dimensions for the layer.</Hint>
              </View>
              {form &&
                [
                  ["Width", "100%"],
                  ["Height", "25px"],
                ].map(([label, initial]) => (
                  <View
                    key={label}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <V.Text type="label" style={{ flex: 1 }}>
                      {label}
                    </V.Text>
                    <View style={{ flex: 1 }}>
                      <V.Input hideLabel label={label} defaultValue={initial} />
                    </View>
                  </View>
                ))}
            </>
          )}
        </View>
      )}
    </PanelTrigger>
  )
}
export function Alignments() {
  return (
    <DemoRow gap={24}>
      {(["start", "center", "end"] as const).map((align) => (
        <PopoverExample key={align} align={align} />
      ))}
    </DemoRow>
  )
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
  const p = V.usePalette()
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
          ...V.macCursor("pointer"),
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
const drawerText = {
  sides: ["Open Left Drawer", "Move Goal", "Set your daily activity goal."],
  "swipe-handle": ["Open Drawer", "Drawer", "Drawer with a swipe handle."],
  "non-modal": ["Non Modal", "Non Modal Drawer", ""],
  "snap-points": [
    "Open Snap Drawer",
    "Snap points",
    "Drag the drawer to snap between a compact peek and a near full-height view.",
  ],
  nested: [
    "Open Drawer",
    "Drawer",
    "Open another drawer from the same direction.",
  ],
}
const levels = [
  [
    "Open Nested Drawer",
    "Nested Drawer",
    "The parent drawer stays mounted behind this one.",
  ],
  [
    "Open Third Drawer",
    "Third Drawer",
    "Two drawers are stacked behind this one.",
  ],
  [
    "Open Fourth Drawer",
    "Fourth Drawer",
    "This is the frontmost drawer in the stack.",
  ],
]
export function DrawerExample({
  name,
  level = 0,
}: {
  name: keyof typeof drawerText
  level?: number
}) {
  const { width, height } = useWindowDimensions(),
    [expanded, resize] = useState(false),
    p = V.usePalette()
  const [label, title, description] = level
      ? levels[level - 1]
      : drawerText[name],
    nested = name === "nested",
    snap = name === "snap-points",
    nonModal = name === "non-modal"
  const edge =
      name === "sides"
        ? "left"
        : nonModal || (nested && width >= 768)
          ? "right"
          : "bottom",
    bottom = edge === "bottom"
  const panelHeight = bottom
    ? snap && expanded
      ? height - 12
      : Math.min(snap ? 496 : nested ? height * 0.53 : 510, height * 0.86)
    : undefined
  return (
    <PanelTrigger
      label={label}
      variant={level || snap || nonModal ? "outline" : "secondary"}
      kind="drawer"
      side={edge}
      drawerStops={
        snap && panelHeight
          ? {
              value: panelHeight,
              points: [Math.min(496, height * 0.86), height - 12],
              onChange: (extent) => resize(extent === height - 12),
            }
          : undefined
      }
      modal={nonModal ? false : undefined}
      panelStyle={
        panelHeight
          ? {
              height: panelHeight,
              maxHeight: height - 12,
              borderTopLeftRadius: radii.lg,
              borderTopRightRadius: radii.lg,
            }
          : undefined
      }
    >
      {(close) => (
        <View style={{ flex: 1, padding: 16, gap: 16 }}>
          {bottom && (
            <DrawerHandle
              snap={snap}
              expanded={expanded}
              resize={resize}
              close={close}
            />
          )}
          <Heading title={title} description={description} />
          <View
            style={{
              flex: 1,
              minHeight: 32,
              borderRadius: nested ? 0 : radii.lg,
              backgroundColor: p.muted,
            }}
          />
          <View style={{ alignItems: "stretch", gap: 8 }}>
            {nested && level < 3 && (
              <DrawerExample name="nested" level={level + 1} />
            )}
            <V.Button
              style={{ alignSelf: "stretch" }}
              variant={nested ? "outline" : "default"}
              onPress={close}
            >
              Close
            </V.Button>
          </View>
        </View>
      )}
    </PanelTrigger>
  )
}
export function ResponsiveDrawer() {
  const { width } = useWindowDimensions(),
    desktop = width >= 768
  return (
    <PanelTrigger
      label="Edit Profile"
      kind={desktop ? "dialog" : "drawer"}
      side={desktop ? undefined : "bottom"}
      width={desktop ? 425 : undefined}
    >
      {(close) => (
        <View style={{ padding: desktop ? 24 : 16, gap: 24 }}>
          <Heading title="Edit profile" description={profileDescription} />
          <V.Input
            label="Email"
            keyboardType="email-address"
            defaultValue="shadcn@example.com"
          />
          <V.Input label="Username" defaultValue="@shadcn" />
          <V.Button
            style={{ alignSelf: "stretch" }}
            variant="default"
            onPress={close}
          >
            Save changes
          </V.Button>
          {desktop && <Dismiss close={close} />}
        </View>
      )}
    </PanelTrigger>
  )
}
