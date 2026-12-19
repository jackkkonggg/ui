import React, { createContext, useState } from "react"
import {
  accordionLocked,
  accordionToggle,
  type AccordionContentProps,
  type AccordionItemProps,
  type AccordionRootProps,
  type AccordionTriggerProps,
} from "@jackkkonggg/vega-ui/accordion"
import type {
  CollapsibleContentProps,
  CollapsibleRootProps,
  CollapsibleTriggerProps,
} from "@jackkkonggg/vega-ui/collapsible"
import { View, type ViewStyle } from "react-native"

import { Action } from "./action"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { Separator } from "./display"
import { Text, textOf, textRuns, usePalette } from "./foundations"
import { MorphIcon } from "./morph-icon"
import { DisclosurePanel } from "./motion-parts"

/**
 * Collapsible and Accordion as web's compound parts. A disabled trigger keeps focus and ignores presses, and Enter and
 * Space press the focused trigger; no other key does anything, as on web (`@jackkkonggg/vega-ui/disclosure`).
 */
type Disclosure = {
  open: boolean
  /** Why a press does nothing: the trigger is disabled, or it's the open item an accordion won't close. */
  locked: boolean
  toggle: () => void
}
const DisclosureContext = createContext<Disclosure | null>(null)

export function Collapsible({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
}: CollapsibleRootProps) {
  const [open, setOpen] = useControllableState(
    openProp,
    defaultOpen,
    onOpenChange
  )
  return (
    <DisclosureContext
      value={{ open, locked: disabled, toggle: () => setOpen(!open) }}
    >
      <View>{children}</View>
    </DisclosureContext>
  )
}

/** Presses toggle the panel. Its children are the whole trigger, as on web: add a caret or icon yourself. */
export function CollapsibleTrigger({
  "aria-label": ariaLabel,
  children,
  style,
}: CollapsibleTriggerProps & { style?: ViewStyle }) {
  const disclosure = useRequired(
    DisclosureContext,
    "CollapsibleTrigger",
    "Collapsible"
  )
  return (
    <Action
      disabled={disclosure.locked}
      // As on web, a disabled trigger keeps focus and ignores presses.
      focusableWhenDisabled
      accessibilityState={{ expanded: disclosure.open }}
      accessibilityLabel={ariaLabel ?? textOf(children)}
      onPress={disclosure.toggle}
      style={style}
    >
      {children}
    </Action>
  )
}

export function CollapsibleContent({ children }: CollapsibleContentProps) {
  const { open } = useRequired(
    DisclosureContext,
    "CollapsibleContent",
    "Collapsible"
  )
  return <DisclosurePanel open={open}>{children}</DisclosurePanel>
}

type AccordionState = {
  open: readonly string[]
  options: { multiple: boolean; collapsible: boolean }
  disabled: boolean
  toggle: (value: string) => void
  /** The items in render order, so each knows whether a rule follows it. */
  collection: Collection<string>
}
const AccordionContext = createContext<AccordionState | null>(null)

/**
 * Open state follows the shared Accordion model: one item open at a time unless `multiple`, and the open item can close
 * unless `collapsible` is off, in which case its trigger reads as disabled.
 */
export function Accordion({
  value,
  defaultValue = [],
  onValueChange,
  multiple = false,
  collapsible = true,
  disabled = false,
  children,
}: AccordionRootProps) {
  const [initial] = useState(() =>
    multiple ? defaultValue : defaultValue.slice(0, 1)
  )
  const [open, setOpen] = useControllableState(value, initial, onValueChange)
  const options = { multiple, collapsible }
  const collection = useCollection<string>()
  return (
    <AccordionContext
      value={{
        open,
        options,
        disabled,
        toggle: (item) => {
          const next = accordionToggle(open, item, options)
          if (next) setOpen(next)
        },
        collection,
      }}
    >
      <View>
        <CollectionScope collection={collection}>{children}</CollectionScope>
      </View>
    </AccordionContext>
  )
}

export function AccordionItem({
  value,
  disabled = false,
  children,
}: AccordionItemProps) {
  const accordion = useRequired(AccordionContext, "AccordionItem", "Accordion")
  useCollectionItem(accordion.collection.registry, value, value)
  const last = accordion.collection.items.at(-1) === value
  return (
    <DisclosureContext
      value={{
        open: accordion.open.includes(value),
        locked:
          accordion.disabled ||
          disabled ||
          accordionLocked(accordion.open, value, accordion.options),
        toggle: () => accordion.toggle(value),
      }}
    >
      <View>{children}</View>
      {!last && <Separator />}
    </DisclosureContext>
  )
}

/** The item's header: its label, underlined on hover, and a caret that turns as it opens, as web draws it. */
export function AccordionTrigger({
  "aria-label": ariaLabel,
  children,
}: AccordionTriggerProps) {
  const disclosure = useRequired(
    DisclosureContext,
    "AccordionTrigger",
    "AccordionItem"
  )
  const [hovered, setHovered] = useState(false)
  const palette = usePalette()
  return (
    <Action
      style={{
        minHeight: 54,
        paddingHorizontal: 0,
        paddingVertical: 16,
        backgroundColor: "transparent",
      }}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      disabled={disclosure.locked}
      focusableWhenDisabled
      accessibilityState={{ expanded: disclosure.open }}
      accessibilityLabel={ariaLabel ?? textOf(children)}
      onPress={disclosure.toggle}
    >
      <View style={{ flex: 1 }}>
        {textRuns(children, (text) => (
          <Text
            accessible={false}
            type="label"
            style={{
              lineHeight: 20,
              textDecorationLine: hovered ? "underline" : "none",
            }}
          >
            {text}
          </Text>
        ))}
      </View>
      <MorphIcon
        name="chevron"
        active={disclosure.open}
        color={palette["muted-foreground"]}
        size={16}
      />
    </Action>
  )
}

export function AccordionContent({ children }: AccordionContentProps) {
  const { open } = useRequired(
    DisclosureContext,
    "AccordionContent",
    "AccordionItem"
  )
  return (
    <DisclosurePanel open={open}>
      <View style={{ paddingBottom: 16 }}>{children}</View>
    </DisclosurePanel>
  )
}
