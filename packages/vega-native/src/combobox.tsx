import React, {
  createContext,
  use,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  comboboxKey,
  comboboxKeys,
  comboboxType,
  comboboxVisible,
  type ComboboxContentProps,
  type ComboboxEmptyProps,
  type ComboboxFilter,
  type ComboboxGroupProps,
  type ComboboxInputProps,
  type ComboboxItemProps,
  type ComboboxLabelProps,
  type ComboboxListProps,
  type ComboboxRootProps,
  type ComboboxState,
} from "@jackkkonggg/vega-ui/combobox"
import {
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { Button } from "./controls"
import { invalidOutline } from "./focus"
import {
  Foreground,
  Icon,
  Text,
  textOf,
  textRuns,
  usePalette,
} from "./foundations"
import { useHoverIntent } from "./hover-intent"
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group"
import { keyboardProps } from "./keys"
import { ChoiceMark, DisclosureCaret } from "./motion-parts"
import { useOptionListViewport } from "./option-list-viewport"
import { Overlay } from "./overlay"

type Entry = { value: string; label: string; disabled: boolean }
type ComboState = {
  /** The root's `items`, which a `ComboboxList` with a function child renders. */
  items: readonly string[] | undefined
  multiple: boolean
  selected: readonly string[]
  /** Picks a single value, or toggles one of several. */
  choose: (value: string) => void
  remove: (value: string) => void
  clear: () => void
  open: boolean
  setOpen: (open: boolean) => void
  /** The field's text: the typed query while open, the chosen label while a single combobox is closed. */
  text: string
  type: (text: string) => void
  key: (key: string) => void
  highlighted: string | undefined
  highlight: (value: string) => void
  /** Whether a row's hover-in comes from the pointer moving, so it may move the highlight. */
  hoverMoves: (event: unknown) => boolean
  visible: ReadonlySet<string>
  labelFor: (value: string) => string
  collection: Collection<Entry>
  disabled: boolean
  anchor: React.RefObject<View | null>
  input: React.RefObject<TextInput | null>
  viewport: ReturnType<typeof useOptionListViewport<string>>
  testID: string | undefined
  /** A `ComboboxTrigger` opens the popup, which then holds its own search field and blocks the page. */
  triggered: boolean
  setTriggered: (triggered: boolean) => void
  /** The field's height, which grows as chips wrap; the popup follows it. */
  anchorHeight: number
  setAnchorHeight: (height: number) => void
}
const ComboContext = createContext<ComboState | null>(null)
const useCombo = (part: string) => useRequired(ComboContext, part, "Combobox")

/** Items render twice, as in Select: a hidden copy registers them so the closed field can show the chosen label. */
const Presenting = createContext(true)
/** Set inside the popup, where a `ComboboxInput` searches the list instead of standing at the anchor. */
const InsidePopup = createContext(false)

type ValueProps =
  | {
      multiple?: false
      value?: string | null
      defaultValue?: string | null
      onValueChange?: (value: string | null) => void
    }
  | {
      /** Let several values be chosen, shown as chips. Outside the shared contract for now. */
      multiple: true
      value?: readonly string[]
      defaultValue?: readonly string[]
      onValueChange?: (value: string[]) => void
    }

/**
 * A text field that filters a list of options, built from web's parts. Typing, ArrowDown or a press opens the list;
 * focus alone doesn't. Keys follow the shared Combobox model.
 */
export function Combobox(
  props: Omit<ComboboxRootProps, "value" | "defaultValue" | "onValueChange"> &
    ValueProps & { testID?: string }
) {
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    filter = "contains",
    autoHighlight = false,
    disabled = false,
    children,
    testID,
  } = props
  const multiple = props.multiple === true
  const [selected, setSelected] = useControllableState<readonly string[]>(
    props.multiple
      ? props.value
      : props.value === undefined
        ? undefined
        : props.value === null
          ? []
          : [props.value],
    props.multiple
      ? (props.defaultValue ?? [])
      : props.defaultValue
        ? [props.defaultValue]
        : [],
    (next) =>
      props.multiple
        ? props.onValueChange?.([...next])
        : props.onValueChange?.(next[0] ?? null)
  )
  const [open, setOpen] = useControllableState(
    openProp,
    defaultOpen,
    onOpenChange
  )
  const [query, setQuery] = useState("")
  const [highlighted, setHighlighted] = useState<string>()
  const collection = useCollection<Entry>()
  const items = collection.items
  const single = multiple ? null : (selected[0] ?? null)
  const labelFor = (value: string) =>
    items.find((item) => item.value === value)?.label ?? value
  const text = open || multiple ? query : single ? labelFor(single) : ""
  const state: ComboboxState = { open, query: text, highlighted, value: single }
  const options = { filter: filter as ComboboxFilter, autoHighlight }
  const visible = open
    ? comboboxVisible(items, state, filter)
    : ([] as readonly Entry[])
  const viewport = useOptionListViewport<string>()
  const hoverMoves = useHoverIntent([items, text, open])
  const anchor = useRef<View>(null)
  const input = useRef<TextInput>(null)
  const [triggered, setTriggered] = useState(false)
  const [anchorHeight, setAnchorHeight] = useState(0)
  function apply(next: ComboboxState) {
    setOpen(next.open)
    setQuery(next.query)
    setHighlighted(next.highlighted)
    if (next.highlighted !== undefined) viewport.reveal(next.highlighted)
  }
  function choose(value: string) {
    if (items.find((item) => item.value === value)?.disabled) return
    if (!multiple) {
      setSelected([value])
      apply({
        open: false,
        query: labelFor(value),
        highlighted: undefined,
        value,
      })
      return
    }
    // Several values: the list stays open and the search clears, so the next pick starts fresh.
    setSelected(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value]
    )
    setQuery("")
  }
  return (
    <ComboContext
      value={{
        items: props.items,
        multiple,
        selected,
        choose,
        remove: (value) => setSelected(selected.filter((v) => v !== value)),
        clear: () => {
          setSelected([])
          setQuery("")
        },
        open,
        setOpen(next) {
          if (next) apply({ ...state, open: true })
          else
            apply({ ...state, open: false, highlighted: undefined, query: "" })
        },
        text,
        type: (next) => apply(comboboxType(items, state, next, options)),
        key(key) {
          const result = comboboxKey(items, state, key, options)
          if (result.chose !== undefined) return choose(result.chose)
          apply(result.state)
        },
        highlighted,
        highlight: setHighlighted,
        hoverMoves,
        visible: new Set(visible.map((item) => item.value)),
        labelFor,
        collection,
        disabled,
        anchor,
        input,
        viewport,
        testID,
        triggered,
        setTriggered,
        anchorHeight,
        setAnchorHeight,
      }}
    >
      {children}
    </ComboContext>
  )
}

/** The field the user types in, at the anchor or, inside `ComboboxContent`, at the top of the popup. */
export function ComboboxInput({
  placeholder,
  disabled = false,
  showTrigger = true,
  showClear = false,
  "aria-label": ariaLabel,
  "aria-invalid": invalid = false,
  children,
}: ComboboxInputProps & { "aria-invalid"?: boolean; children?: ReactNode }) {
  const combo = useCombo("ComboboxInput")
  const p = usePalette()
  const inPopup = use(InsidePopup)
  // A search field inside `ComboboxContent` also reaches the hidden copy that only registers items.
  if (!use(Presenting)) return null
  const blocked = combo.disabled || disabled
  // Enter goes through the field's submit and Tab moves focus on, so only the moves and Escape are claimed here.
  const keys = keyboardProps(
    comboboxKeys.filter((key) => key !== "Enter" && key !== "Tab"),
    combo.key
  )
  const field = (
    <InputGroupInput
      ref={inPopup ? undefined : combo.input}
      testID={inPopup ? combo.testID && combo.testID + "-input" : combo.testID}
      aria-label={ariaLabel}
      disabled={blocked}
      placeholder={placeholder}
      autoCorrect={false}
      autoCapitalize="none"
      autoFocus={inPopup}
      accessibilityState={inPopup ? undefined : { expanded: combo.open }}
      {...keys}
      value={combo.text}
      // A press opens the list; focus alone doesn't, so tabbing through a form leaves it closed.
      onPressIn={inPopup || blocked ? undefined : () => combo.setOpen(true)}
      onChangeText={combo.type}
      submitBehavior={combo.multiple ? "submit" : "blurAndSubmit"}
      returnKeyType="go"
      onSubmitEditing={() => combo.key("Enter")}
    />
  )
  return (
    <View
      ref={inPopup ? undefined : combo.anchor}
      collapsable={false}
      onLayout={
        inPopup
          ? undefined
          : (event) => combo.setAnchorHeight(event.nativeEvent.layout.height)
      }
    >
      <InputGroup
        disabled={blocked}
        style={{
          ...(inPopup && { marginBottom: 4 }),
          ...(invalid && { borderColor: p.destructive, ...invalidOutline(p) }),
        }}
      >
        {field}
        {children}
        {!inPopup && showClear && combo.selected.length > 0 && (
          <InputGroupAddon align="inline-end">
            <Button
              disabled={blocked}
              size="icon-xs"
              variant="ghost"
              aria-label={"Clear " + (ariaLabel ?? "")}
              onClick={combo.clear}
            >
              <Icon name="close" />
            </Button>
          </InputGroupAddon>
        )}
        {!inPopup && showTrigger && !(showClear && combo.selected.length) && (
          <InputGroupAddon align="inline-end">
            <Action
              disabled={blocked}
              accessibilityLabel={combo.open ? "Close options" : "Open options"}
              onPress={() => {
                combo.setOpen(!combo.open)
                if (!combo.open) combo.input.current?.focus()
              }}
              style={{
                minHeight: 28,
                width: 28,
                paddingHorizontal: 0,
                paddingVertical: 0,
                justifyContent: "center",
              }}
            >
              <DisclosureCaret open={combo.open}>
                <Icon name="caret-down" size={14} />
              </DisclosureCaret>
            </Action>
          </InputGroupAddon>
        )}
      </InputGroup>
    </View>
  )
}

/** A button that opens the popup, for a combobox that searches inside it. */
export function ComboboxTrigger({
  children,
  disabled = false,
  "aria-label": ariaLabel,
  style,
}: {
  children?: ReactNode
  disabled?: boolean
  "aria-label"?: string
  style?: ViewStyle
}) {
  const combo = useCombo("ComboboxTrigger")
  const p = usePalette()
  const blocked = combo.disabled || disabled
  const setTriggered = combo.setTriggered
  useLayoutEffect(() => {
    setTriggered(true)
    return () => setTriggered(false)
  }, [setTriggered])
  return (
    <Action
      ref={combo.anchor}
      framed
      disabled={blocked}
      testID={combo.testID}
      accessibilityLabel={ariaLabel}
      accessibilityState={{ expanded: combo.open }}
      onPress={() => combo.setOpen(true)}
      style={{
        minHeight: 38,
        alignSelf: "stretch",
        paddingHorizontal: 14,
        ...style,
      }}
    >
      {children}
      <View style={{ marginStart: "auto" }}>
        <DisclosureCaret open={combo.open}>
          <Icon name="caret-down" size={16} color={p["muted-foreground"]} />
        </DisclosureCaret>
      </View>
    </Action>
  )
}

/** The chosen label, or `placeholder`; with a render function, whatever it returns for the chosen values. */
export function ComboboxValue({
  placeholder,
  children,
}: {
  placeholder?: string
  children?: (value: readonly string[]) => ReactNode
}) {
  const combo = useCombo("ComboboxValue")
  const p = usePalette()
  if (children) return <>{children(combo.selected)}</>
  const chosen = combo.selected[0]
  return (
    <Text
      type="body-sm"
      accessible={false}
      style={{ flex: 1, color: chosen ? p.foreground : p["muted-foreground"] }}
    >
      {chosen ? combo.labelFor(chosen) : placeholder}
    </Text>
  )
}

/** The field of a combobox with several values: chips for the chosen values, then a `ComboboxChipsInput`. */
export function ComboboxChips({ children }: { children?: ReactNode }) {
  const combo = useCombo("ComboboxChips")
  return (
    <View
      ref={combo.anchor}
      collapsable={false}
      onLayout={(event) =>
        combo.setAnchorHeight(event.nativeEvent.layout.height)
      }
    >
      <InputGroup
        disabled={combo.disabled}
        style={{ paddingHorizontal: 6, paddingVertical: 4 }}
      >
        {combo.selected.map((value) => (
          <ComboboxChip key={value} value={value} />
        ))}
        {children}
      </InputGroup>
    </View>
  )
}

export function ComboboxChip({
  value,
  children,
}: {
  value: string
  children?: ReactNode
}) {
  const combo = useCombo("ComboboxChip")
  const p = usePalette()
  const label = textOf(children) ?? combo.labelFor(value)
  return (
    <Action
      disabled={combo.disabled}
      accessibilityLabel={"Remove " + label}
      onPress={(event) => {
        event.stopPropagation()
        combo.remove(value)
      }}
      style={{
        minHeight: 24,
        borderRadius: radii.sm,
        backgroundColor: p.muted,
        paddingVertical: 1,
        paddingHorizontal: 6,
        gap: 4,
      }}
    >
      <Text type="caption">{children ?? label}</Text>
      <Icon name="close" size={12} />
    </Action>
  )
}

export function ComboboxChipsInput({
  placeholder,
  "aria-label": ariaLabel,
}: {
  placeholder?: string
  "aria-label"?: string
}) {
  const combo = useCombo("ComboboxChipsInput")
  const keys = keyboardProps(
    comboboxKeys.filter((key) => key !== "Enter" && key !== "Tab"),
    combo.key
  )
  return (
    <InputGroupInput
      ref={combo.input}
      testID={combo.testID}
      aria-label={ariaLabel}
      disabled={combo.disabled}
      placeholder={placeholder}
      autoCorrect={false}
      autoCapitalize="none"
      accessibilityState={{ expanded: combo.open }}
      {...keys}
      value={combo.text}
      onPressIn={combo.disabled ? undefined : () => combo.setOpen(true)}
      onChangeText={combo.type}
      submitBehavior="submit"
      returnKeyType="go"
      onSubmitEditing={() => combo.key("Enter")}
    />
  )
}

/** The popup. Inline fields keep it beside the field on every platform, so typing stays visible. */
export function ComboboxContent({
  side,
  align,
  children,
  width,
}: ComboboxContentProps & { width?: number }) {
  const combo = useCombo("ComboboxContent")
  const popup = combo.triggered
  return (
    <>
      <Presenting value={false}>
        <CollectionScope collection={combo.collection}>
          {children}
        </CollectionScope>
      </Presenting>
      {combo.open && (
        <Overlay
          optionList
          anchor={combo.anchor}
          anchorHeight={popup ? undefined : combo.anchorHeight}
          side={side}
          align={align}
          preferredWidth={width}
          modal={popup}
          trapFocus={popup}
          staysAnchored={!popup}
          triggerRegion={popup ? undefined : combo.anchor}
          returnFocus={combo.anchor}
          onDismiss={() => combo.setOpen(false)}
        >
          {/* The overlay host renders the panel outside this tree, so the panel provides the combobox again. */}
          <ComboContext value={combo}>
            <InsidePopup value>
              <View style={{ padding: 4, flexShrink: 1 }}>{children}</View>
            </InsidePopup>
          </ComboContext>
        </Overlay>
      )}
    </>
  )
}

export function ComboboxList({
  children,
}: Omit<ComboboxListProps, "children"> & {
  /** Items, or a function that renders each of the root's `items`, as on web. */
  children?: ReactNode | ((item: string) => ReactNode)
}) {
  const combo = useCombo("ComboboxList")
  const content =
    typeof children === "function"
      ? (combo.items ?? []).map((item) => (
          <React.Fragment key={item}>{children(item)}</React.Fragment>
        ))
      : children
  if (!use(Presenting)) return <>{content}</>
  return (
    <ScrollView
      style={{ flexShrink: 1, flexGrow: 0, maxHeight: 300 }}
      {...combo.viewport.scrollProps()}
      keyboardShouldPersistTaps="handled"
    >
      {content}
    </ScrollView>
  )
}

export function ComboboxEmpty({ children }: ComboboxEmptyProps) {
  const combo = useCombo("ComboboxEmpty")
  const p = usePalette()
  if (!use(Presenting) || combo.visible.size) return null
  return (
    <Text
      type="body-sm"
      style={{ padding: 12, textAlign: "center", color: p["muted-foreground"] }}
    >
      {children}
    </Text>
  )
}

type GroupState = { report: (value: string, shown: boolean) => void }
const GroupContext = createContext<GroupState | null>(null)
const GroupShown = createContext(true)

/** Hidden, with its label, when none of its options match. */
export function ComboboxGroup({ children }: ComboboxGroupProps) {
  const [shown, setShown] = useState<Record<string, boolean>>({})
  const report = React.useCallback(
    (value: string, visible: boolean) =>
      setShown((current) =>
        current[value] === visible ? current : { ...current, [value]: visible }
      ),
    []
  )
  return (
    <GroupContext value={{ report }}>
      <GroupShown value={Object.values(shown).some(Boolean)}>
        {children}
      </GroupShown>
    </GroupContext>
  )
}

export function ComboboxLabel({ children }: ComboboxLabelProps) {
  const p = usePalette()
  const shown = use(GroupShown)
  if (!use(Presenting) || !shown) return null
  return (
    <Text
      type="caption"
      style={{
        paddingHorizontal: 8,
        paddingVertical: 6,
        color: p["muted-foreground"],
      }}
    >
      {children}
    </Text>
  )
}

export function ComboboxSeparator() {
  const p = usePalette()
  if (!use(Presenting)) return null
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        marginVertical: 4,
        marginHorizontal: -4,
        backgroundColor: p.border,
      }}
    />
  )
}

export function ComboboxItem({
  value,
  disabled = false,
  children,
}: ComboboxItemProps) {
  const combo = useCombo("ComboboxItem")
  const presenting = use(Presenting)
  const group = use(GroupContext)
  const p = usePalette()
  const label = textOf(children) ?? value
  useCollectionItem(presenting ? null : combo.collection.registry, value, {
    value,
    label,
    disabled,
  })
  const shown = combo.visible.has(value)
  const report = group?.report
  useLayoutEffect(() => {
    if (presenting) report?.(value, shown)
  }, [presenting, report, value, shown])
  if (!presenting || !shown) return null
  const checked = combo.selected.includes(value)
  return (
    <Action
      {...combo.viewport.rowProps(value, () => {})}
      testID={combo.testID && combo.testID + "-option-" + value}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityRole={combo.multiple ? "checkbox" : "radio"}
      accessibilityState={{ checked }}
      active={combo.highlighted === value}
      style={
        Platform.OS === "macos"
          ? { minHeight: 32, paddingVertical: 3, paddingHorizontal: 7, gap: 8 }
          : { gap: 8 }
      }
      onHoverIn={(e) => {
        if (!disabled && combo.hoverMoves(e)) combo.highlight(value)
      }}
      onPress={() => combo.choose(value)}
    >
      <Foreground color={p.foreground} iconSize={16}>
        {textRuns(children, (run) => (
          <Text
            type="body-sm"
            accessible={false}
            style={{ flexGrow: 1, flexShrink: 1 }}
          >
            {run}
          </Text>
        ))}
        <ChoiceMark selected={checked}>
          <Icon name="check" size={16} />
        </ChoiceMark>
      </Foreground>
    </Action>
  )
}
