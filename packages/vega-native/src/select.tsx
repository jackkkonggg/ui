import React, {
  createContext,
  use,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { colors, controlHeights } from "@jackkkonggg/vega-tokens"
import { typeaheadActive, type TypeaheadState } from "@jackkkonggg/vega-ui/menu"
import {
  selectListKey,
  selectListKeys,
  selectOpenHighlight,
  selectTriggerKey,
  selectTriggerKeys,
  type SelectContentProps,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  type SelectRootProps,
  type SelectTriggerProps,
  type SelectValueProps,
} from "@jackkkonggg/vega-ui/select"
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native"

import { AnimatedContent } from "./animated-size"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { controlHeight, Button } from "./controls"
import { useFieldControl } from "./field"
import {
  focusControl,
  invalidBorder,
  invalidOutline,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { Icon, Text, textOf, usePalette } from "./foundations"
import { useHoverIntent } from "./hover-intent"
import { keyboardProps, keysPress } from "./keys"
import { MorphIcon } from "./morph-icon"
import { recordPress } from "./motion-input"
import { ChoiceMark } from "./motion-parts"
import { useOptionListViewport } from "./option-list-viewport"
import { Overlay } from "./overlay"
import { useControlRadii } from "./radius"
import { SelectionIndicator } from "./selection-indicator"

/** Printable keys the trigger and list claim for typeahead on macOS. */
const typeaheadKeys = [..."abcdefghijklmnopqrstuvwxyz0123456789"]

type SelectEntry = { value: string; label: string; disabled: boolean }
type OpenFocus = "selected" | "first" | "last"
type SelectState = {
  value: string | null
  choose: (value: string) => void
  open: boolean
  openAt: (focus: OpenFocus) => void
  close: () => void
  openFocus: OpenFocus
  items: readonly SelectEntry[]
  collection: Collection<SelectEntry>
  inactive: boolean
  typeahead: React.RefObject<TypeaheadState | undefined>
  trigger: React.RefObject<View | null>
  triggerHeight: number
  setTriggerHeight: (height: number) => void
  /** The trigger's accessible name, which titles the list in a phone's sheet. */
  name: string | undefined
  setName: (name: string | undefined) => void
  testID: string | undefined
}
const SelectContext = createContext<SelectState | null>(null)
const useSelect = (part: string) => useRequired(SelectContext, part, "Select")

/**
 * Items render twice: once hidden, always mounted, so the closed trigger can show the chosen label and run typeahead
 * over them; and once in the open list. Only the hidden copy registers with the collection.
 */
const Presenting = createContext(true)

/**
 * A select built from web's parts: `SelectTrigger` with a `SelectValue`, and `SelectContent` holding `SelectItem`s,
 * optionally in `SelectGroup`s with a `SelectLabel`. Keys follow the shared Select model on macOS.
 */
export function Select<Value extends string = string>({
  value,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  testID,
}: Omit<SelectRootProps, "value" | "defaultValue" | "onValueChange"> & {
  value?: Value | null
  defaultValue?: Value | null
  /** Native never clears the value, so it reports only values. */
  onValueChange?: (value: Value) => void
  /** Names the trigger, and each option as `<testID>-option-<value>`. */
  testID?: string
}) {
  const [selected, setSelected] = useControllableState<string | null>(
    value,
    defaultValue,
    (next) => next !== null && onValueChange?.(next as Value)
  )
  const [open, setOpen] = useControllableState(
    openProp,
    defaultOpen,
    onOpenChange
  )
  // Which option the list highlights when it opens: the selected one, or the first or last for Home and End.
  const [openFocus, setOpenFocus] = useState<OpenFocus>("selected")
  const [triggerHeight, setTriggerHeight] = useState(0)
  const [name, setName] = useState<string>()
  // Shared by the closed trigger and the open list, as one query runs across both on web.
  const typeahead = useRef<TypeaheadState | undefined>(undefined)
  const trigger = useRef<View>(null)
  const collection = useCollection<SelectEntry>()
  const items = collection.items
  return (
    <SelectContext
      value={{
        value: selected,
        choose(next) {
          setOpen(false)
          if (next !== selected) setSelected(next)
        },
        open,
        openAt(focus) {
          setOpenFocus(focus)
          setOpen(true)
        },
        close: () => setOpen(false),
        openFocus,
        items,
        collection,
        inactive:
          disabled ||
          (items.length > 0 && items.every((option) => option.disabled)),
        typeahead,
        trigger,
        triggerHeight,
        setTriggerHeight,
        name,
        setName,
        testID,
      }}
    >
      {children}
    </SelectContext>
  )
}

const triggerCap = 256
const inset = 12
const gap = 8
const caret = 16
const labelCap = triggerCap - 2 * (inset + 1) - gap - caret

export function SelectTrigger({
  size = "default",
  disabled = false,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid = false,
  children = <SelectValue />,
  layout,
  style,
}: SelectTriggerProps & {
  layout?: "fit" | "fill"
  /** Links the trigger to a `FieldLabel` or `Label` whose `htmlFor` matches. */
  id?: string
  "aria-invalid"?: boolean
  style?: ViewStyle
}) {
  const radii = useControlRadii()
  const select = useSelect("SelectTrigger")
  const palette = usePalette()
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const inactive = select.inactive || disabled
  const field = useFieldControl(id, {
    disabled: inactive,
    activate: () => select.openAt("selected"),
  })
  const name = ariaLabel ?? field.label
  const setName = select.setName
  useLayoutEffect(() => setName(name), [setName, name])
  const invalid = ariaInvalid || field.invalid
  const chosen = select.items.find((option) => option.value === select.value)
  const fit = layout ? layout === "fit" : !field.inField && style?.width == null
  const compact = size === "sm"
  function typeKey(key: string) {
    const result = selectTriggerKey(
      select.items,
      select.value ?? "",
      key,
      select.typeahead.current,
      Date.now()
    )
    select.typeahead.current = result.typeahead
    return result.action
  }
  return (
    <Pressable
      {...vegaFocusProps}
      ref={select.trigger}
      onLayout={(e) => select.setTriggerHeight(e.nativeEvent.layout.height)}
      testID={select.testID}
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={field.hint}
      accessibilityValue={{ text: chosen?.label }}
      accessibilityState={{ expanded: select.open, disabled: inactive }}
      disabled={inactive}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPress={(event) => {
        recordPress(event)
        // Space reaches the trigger as a press. While a typeahead query is running it extends the query instead
        // of opening, as on web. A click in that half second does the same; there is no way to tell them apart.
        if (
          keysPress &&
          typeaheadActive(select.typeahead.current, Date.now())
        ) {
          const action = typeKey(" ")
          if (action.type === "change") select.choose(action.value)
          return
        }
        select.openAt("selected")
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      // The shared Select model: arrows, Home, End and Enter open; typing picks a match without opening. Space stays
      // with the focused trigger, which presses it (see onPress).
      {...keyboardProps(
        [...selectTriggerKeys.filter((key) => key !== " "), ...typeaheadKeys],
        (key) => {
          if (inactive) return
          // Enter opens even mid-query, as on web. Ending the query first means a press Enter also produces opens
          // the list rather than extending the query, whichever of the two handlers runs first.
          if (key === "Enter") select.typeahead.current = undefined
          const action = typeKey(key)
          if (action.type === "change") select.choose(action.value)
          else if (action.type === "open")
            select.openAt(
              key === "Home" ? "first" : key === "End" ? "last" : "selected"
            )
        }
      )}
      style={({ pressed }) => [
        styles.trigger,
        { borderRadius: radii.md },
        macCursor(inactive ? "default" : "pointer"),
        compact && {
          minHeight: controlHeight(controlHeights.sm),
          paddingVertical: 2,
        },
        fit
          ? { alignSelf: "flex-start", flexShrink: 1, maxWidth: triggerCap }
          : { width: "100%" },
        {
          backgroundColor:
            (pressed || hovered) && !inactive
              ? palette.accent
              : palette === colors.dark
                ? palette.foreground + "12"
                : "transparent",
          opacity: inactive ? 0.45 : 1,
          borderColor: invalid
            ? invalidBorder(palette)
            : focused || select.open
              ? palette.ring
              : palette.input,
        },
        style,
        invalid
          ? invalidOutline(palette)
          : macFocusOutline(focused && !inactive, palette.ring),
      ]}
    >
      {fit ? (
        <View style={{ flexShrink: 1, overflow: "hidden" }}>
          <AnimatedContent>
            <View style={{ maxWidth: labelCap, flexDirection: "row" }}>
              {children}
            </View>
          </AnimatedContent>
        </View>
      ) : (
        children
      )}
      <MorphIcon
        name="chevron"
        active={select.open}
        color={palette["muted-foreground"]}
        size={caret}
      />
    </Pressable>
  )
}

export function SelectValue({ placeholder }: SelectValueProps) {
  const select = useSelect("SelectValue")
  const palette = usePalette()
  const chosen = select.items.find((option) => option.value === select.value)
  return (
    <Text
      accessible={false}
      numberOfLines={1}
      type="body-sm"
      style={[
        { flexShrink: 1 },
        !chosen && { color: palette["muted-foreground"] },
      ]}
    >
      {chosen?.label ?? placeholder}
    </Text>
  )
}

type ListState = {
  active: string | undefined
  hovered: string | undefined
  setHovered: (value: string | undefined) => void
  /** Whether a row's hover-in comes from the pointer moving, so it may highlight the row. */
  hoverMoves: (event: unknown) => boolean
  focus: (value: string) => void
  viewport: ReturnType<typeof useOptionListViewport<string>>
  /** Runs as each row lays out, so the list can focus its first row and line it up with the trigger. */
  rowLaidOut: (value: string, center: number) => void
}
const ListContext = createContext<ListState | null>(null)

export function SelectContent({
  side,
  align,
  alignItemWithTrigger = false,
  width,
  children,
}: SelectContentProps & {
  /** The list's width; by default it matches the trigger. */
  width?: number
}) {
  const select = useSelect("SelectContent")
  const [itemCenter, setItemCenter] = useState(0)
  return (
    <>
      <Presenting value={false}>
        <CollectionScope collection={select.collection}>
          {children}
        </CollectionScope>
      </Presenting>
      {select.open && !select.inactive && (
        <Overlay
          anchor={select.trigger}
          optionList
          side={side}
          align={align}
          alignedOption={alignItemWithTrigger}
          anchorOffsetY={
            alignItemWithTrigger && itemCenter
              ? select.triggerHeight / 2 - itemCenter
              : undefined
          }
          preferredWidth={width}
          returnFocus={select.trigger}
          onDismiss={select.close}
        >
          {/* The overlay host renders the panel outside this tree, so the panel provides the select again. */}
          <SelectContext value={select}>
            <SelectList
              onSelectedCenter={
                alignItemWithTrigger ? setItemCenter : undefined
              }
            >
              {children}
            </SelectList>
          </SelectContext>
        </Overlay>
      )}
    </>
  )
}

function SelectList({
  children,
  onSelectedCenter,
}: {
  children: React.ReactNode
  onSelectedCenter?: (position: number) => void
}) {
  const select = useSelect("SelectContent")
  const { items, value, typeahead } = select
  const chosen = items.find((o) => o.value === value && !o.disabled)?.value
  const first =
    selectOpenHighlight(items, value ?? "", select.openFocus) ?? items[0]?.value
  const [active, setActive] = useState(first)
  const [hovered, setHovered] = useState<string>()
  const viewport = useOptionListViewport<string>()
  const hoverMoves = useHoverIntent([items])
  const initialFocus = useRef(false)
  const focus = (next: string) => {
    setActive(next)
    viewport.reveal(next)
    focusControl(viewport.nodeFor(next))
  }
  const start = () => {
    if (initialFocus.current || first === undefined) return
    if (!viewport.isMeasured(first)) return
    initialFocus.current = true
    focus(first)
  }
  // The shared Select model. Enter and Space stay with the focused row, which presses it and chooses.
  const keys = keyboardProps(
    [
      ...selectListKeys.filter((key) => key !== "Enter" && key !== " "),
      ...typeaheadKeys,
    ],
    (key) => {
      const result = selectListKey(
        items,
        active,
        key,
        typeahead.current,
        Date.now()
      )
      typeahead.current = result.typeahead
      const { action } = result
      if (action.type === "close") return select.close()
      if (action.type === "highlight") focus(action.value)
    }
  )
  return (
    <View style={styles.options} {...keys}>
      {Platform.OS !== "macos" && select.name && (
        <Text type="heading" accessibilityRole="header" style={styles.title}>
          {select.name}
        </Text>
      )}
      <ScrollView
        {...viewport.scrollProps(start)}
        keyboardShouldPersistTaps="handled"
        style={styles.list}
      >
        <ListContext
          value={{
            active,
            hovered,
            setHovered,
            hoverMoves,
            focus: (next) => {
              setActive(next)
              viewport.reveal(next)
            },
            viewport,
            rowLaidOut(row, center) {
              if (row === (chosen ?? first)) onSelectedCenter?.(5 + center)
              start()
            },
          }}
        >
          {children}
        </ListContext>
      </ScrollView>
      {Platform.OS !== "macos" && (
        <Button
          variant="outline"
          onClick={select.close}
          testID={select.testID && select.testID + "-cancel"}
        >
          Cancel
        </Button>
      )}
    </View>
  )
}

export function SelectItem({
  value,
  disabled = false,
  label,
  children,
}: SelectItemProps) {
  const radii = useControlRadii()
  const select = useSelect("SelectItem")
  const presenting = use(Presenting)
  const text = label ?? textOf(children) ?? value
  useCollectionItem(presenting ? null : select.collection.registry, value, {
    value,
    label: text,
    disabled,
  })
  const list = use(ListContext)
  const palette = usePalette()
  if (!presenting || !list) return null
  const checked = select.value === value
  return (
    <Pressable
      disabled={disabled}
      {...vegaFocusProps}
      {...list.viewport.rowProps(value, (center) =>
        list.rowLaidOut(value, center)
      )}
      testID={select.testID && select.testID + "-option-" + value}
      accessibilityRole="radio"
      accessibilityLabel={textOf(children) ?? text}
      accessibilityState={{ disabled, checked, selected: checked }}
      onHoverIn={(e) => {
        if (list.hoverMoves(e)) list.setHovered(value)
      }}
      onHoverOut={() => {
        if (list.hovered === value) list.setHovered(undefined)
      }}
      onFocus={() => list.focus(value)}
      onPress={(event) => {
        recordPress(event)
        select.choose(value)
      }}
      style={({ pressed }) => [
        styles.option,
        { borderRadius: radii.sm },
        macCursor(disabled ? "default" : "pointer"),
        {
          opacity: disabled ? 0.5 : 1,
          backgroundColor: checked
            ? palette.foreground + "0f"
            : !disabled &&
                (pressed ||
                  list.hovered === value ||
                  (Platform.OS === "macos" && list.active === value))
              ? palette.accent
              : palette.popover,
        },
      ]}
    >
      <SelectionIndicator selected={checked} />
      <Text type="body-sm" accessible={false} style={styles.grow}>
        {children ?? text}
      </Text>
      <ChoiceMark selected={checked}>
        <Icon name="check" size={16} />
      </ChoiceMark>
    </Pressable>
  )
}

/** Groups options under a `SelectLabel`. Rows stay direct children of the list, so scrolling can measure them. */
export function SelectGroup({ children }: SelectGroupProps) {
  return <>{children}</>
}

export function SelectLabel({ children }: SelectLabelProps) {
  const palette = usePalette()
  if (!use(Presenting)) return null
  return (
    <Text
      type="caption"
      style={{
        color: palette["muted-foreground"],
        paddingHorizontal: 8,
        paddingVertical: 6,
      }}
    >
      {children}
    </Text>
  )
}

export function SelectSeparator() {
  const palette = usePalette()
  if (!use(Presenting)) return null
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        marginVertical: 4,
        marginHorizontal: -4,
        backgroundColor: palette.border,
      }}
    />
  )
}

const styles = StyleSheet.create({
  grow: { flexShrink: 1, flexGrow: 1 },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap,
    justifyContent: "space-between",
    paddingHorizontal: inset,
    paddingVertical: 8,
    minHeight: controlHeight(controlHeights.default),
    borderWidth: 1,
  },
  options: { flexShrink: 1 },
  list: { flexGrow: 0, flexShrink: 1 },
  title: { padding: 12 },
  option: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    minHeight: Platform.OS === "macos" ? 32 : 48,
    paddingStart: 10,
    paddingEnd: 8,
    paddingVertical: 6,
  },
})
