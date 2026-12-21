import React, { createContext, use, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import {
  ScrollView,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native"

import { DemoRow, Hint } from "./layout"
import { OverlayIcon } from "./overlay-menu"

type Side = "top" | "right" | "bottom" | "left"
type Kind = "dialog" | "sheet" | "drawer" | "popover"
const swipeDirections = {
  top: "up",
  bottom: "down",
  left: "left",
  right: "right",
} as const

const PanelKind = createContext<Kind>("dialog")

type TriggerProps = {
  label: string
  kind?: Kind
  variant?: "outline" | "secondary" | "destructive"
  small?: boolean
  width?: number
  side?: Side
  align?: "start" | "center" | "end"
  modal?: boolean
  showCloseButton?: boolean
  panelStyle?: ViewStyle
  drawerStops?: React.ComponentProps<typeof V.DrawerContent>["drawerStops"]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}
/** One of the gallery's overlays, composed from the kind's parts, with a trigger button labelled `label`. */
export function PanelTrigger({
  label,
  variant = "outline",
  kind = "dialog",
  small,
  width,
  side,
  align,
  modal,
  showCloseButton = false,
  panelStyle,
  drawerStops,
  open,
  onOpenChange,
  children,
}: TriggerProps) {
  const root = { open, onOpenChange }
  const trigger = {
    variant,
    size: small ? ("sm" as const) : ("default" as const),
    style: { alignSelf: "center" as const },
    children: label,
  }
  const content = { preferredWidth: width, panelStyle, children }
  let panel: React.ReactNode
  switch (kind) {
    case "dialog":
      panel = (
        <V.Dialog {...root} modal={modal}>
          <V.DialogTrigger {...trigger} />
          <V.DialogContent {...content} showCloseButton={showCloseButton} />
        </V.Dialog>
      )
      break
    case "sheet":
      panel = (
        <V.Sheet {...root} modal={modal}>
          <V.SheetTrigger {...trigger} />
          <V.SheetContent
            {...content}
            side={side}
            showCloseButton={showCloseButton}
          />
        </V.Sheet>
      )
      break
    case "drawer":
      panel = (
        <V.Drawer
          {...root}
          modal={modal}
          swipeDirection={swipeDirections[side ?? "bottom"]}
        >
          <V.DrawerTrigger {...trigger} />
          <V.DrawerContent {...content} drawerStops={drawerStops} />
        </V.Drawer>
      )
      break
    case "popover":
      panel = (
        <V.Popover {...root}>
          <V.PopoverTrigger {...trigger} />
          <V.PopoverContent {...content} align={align} />
        </V.Popover>
      )
  }
  return <PanelKind value={kind}>{panel}</PanelKind>
}

/** The Close part of the panel it's in. */
function PanelClose(props: React.ComponentProps<typeof V.DialogClose>) {
  const kind = use(PanelKind)
  if (kind === "sheet") return <V.SheetClose {...props} />
  if (kind === "drawer") return <V.DrawerClose {...props} />
  return <V.DialogClose {...props} />
}

/** The title and description of the panel it's in. */
function Heading({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  const kind = use(PanelKind)
  if (kind === "sheet")
    return (
      <V.SheetHeader>
        <V.SheetTitle>{title}</V.SheetTitle>
        {description && <V.SheetDescription>{description}</V.SheetDescription>}
      </V.SheetHeader>
    )
  if (kind === "drawer")
    return (
      <V.DrawerHeader>
        <V.DrawerTitle>{title}</V.DrawerTitle>
        {description && (
          <V.DrawerDescription>{description}</V.DrawerDescription>
        )}
      </V.DrawerHeader>
    )
  return (
    <V.DialogHeader>
      <V.DialogTitle>{title}</V.DialogTitle>
      {description && <V.DialogDescription>{description}</V.DialogDescription>}
    </V.DialogHeader>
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
  const p = V.usePalette()
  const small = ["small", "small-media", "destructive"].includes(name)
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
    <V.AlertDialog>
      <V.AlertDialogTrigger
        variant={danger ? "destructive" : "outline"}
        style={{ alignSelf: "center" }}
      >
        {label}
      </V.AlertDialogTrigger>
      <V.AlertDialogContent size={small ? "sm" : "default"}>
        <V.AlertDialogHeader>
          {icon && (
            <V.AlertDialogMedia>
              <OverlayIcon
                name={icon}
                size={32}
                color={danger ? p.destructive : undefined}
              />
            </V.AlertDialogMedia>
          )}
          <V.AlertDialogTitle>{title}</V.AlertDialogTitle>
          <V.AlertDialogDescription>{description}</V.AlertDialogDescription>
        </V.AlertDialogHeader>
        <V.AlertDialogFooter>
          <V.AlertDialogCancel>{cancel}</V.AlertDialogCancel>
          <V.AlertDialogAction variant={danger ? "destructive" : "default"}>
            {confirm}
          </V.AlertDialogAction>
        </V.AlertDialogFooter>
      </V.AlertDialogContent>
    </V.AlertDialog>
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
    <PanelTrigger
      label={label}
      width={share ? 448 : 512}
      showCloseButton={!none}
    >
      <Heading title={share ? "Share link" : label} description={description} />
      {share && (
        <V.Input
          aria-label="Link"
          disabled
          selectTextOnFocus
          defaultValue="https://ui.shadcn.com/docs/installation"
        />
      )}
      {!share && !none && <Paragraphs height={height * 0.5} />}
      {(share || sticky) && (
        <View style={{ alignItems: share ? "flex-start" : "flex-end" }}>
          <PanelClose variant={sticky ? "outline" : "default"}>
            Close
          </PanelClose>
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
      showCloseButton={!!side}
      panelStyle={!full ? { maxHeight: height * 0.5 } : undefined}
    >
      <Heading
        title={side ? "Edit profile" : "No Close Button"}
        description={
          side
            ? profileDescription
            : "This sheet doesn't have a close button in the top-right corner. Click outside to close."
        }
      />
      {side && (
        <>
          <Paragraphs height={full ? height : height * 0.38} gap={8} />
          <View style={{ marginTop: "auto", gap: 8 }}>
            <PanelClose variant="default" style={{ alignSelf: "stretch" }}>
              Save changes
            </PanelClose>
            <PanelClose style={{ alignSelf: "stretch" }}>Cancel</PanelClose>
          </View>
        </>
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
      {align ? (
        <V.Text type="body-sm">Aligned to {align}</V.Text>
      ) : (
        <>
          <V.PopoverHeader>
            <V.PopoverTitle>Dimensions</V.PopoverTitle>
            <Hint>Set the dimensions for the layer.</Hint>
          </V.PopoverHeader>
          {form &&
            [
              ["Width", "100%"],
              ["Height", "25px"],
            ].map(([label, initial]) => (
              <View
                key={label}
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <V.Text type="label" style={{ flex: 1 }}>
                  {label}
                </V.Text>
                <View style={{ flex: 1 }}>
                  <V.Input aria-label={label} defaultValue={initial} />
                </View>
              </View>
            ))}
        </>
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
      <Heading title={title} description={description || undefined} />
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
        <PanelClose
          style={{ alignSelf: "stretch" }}
          variant={nested ? "outline" : "default"}
        >
          Close
        </PanelClose>
      </View>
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
      showCloseButton={desktop}
    >
      <Heading title="Edit profile" description={profileDescription} />
      <V.Field>
        <V.FieldLabel>Email</V.FieldLabel>
        <V.Input
          keyboardType="email-address"
          defaultValue="shadcn@example.com"
        />
      </V.Field>
      <V.Field>
        <V.FieldLabel>Username</V.FieldLabel>
        <V.Input defaultValue="@shadcn" />
      </V.Field>
      <PanelClose style={{ alignSelf: "stretch" }} variant="default">
        Save changes
      </PanelClose>
    </PanelTrigger>
  )
}
