import React, { createContext, use, useId, useRef, useState } from "react"
import { colors } from "@jackkkonggg/vega-tokens"
import {
  commandKey,
  commandKeys,
  commandVisible,
  type CommandDialogProps,
  type CommandEmptyProps,
  type CommandGroupProps,
  type CommandInputProps,
  type CommandItemProps,
  type CommandListProps,
  type CommandOption,
  type CommandRootProps,
  type CommandShortcutProps,
} from "@jackkkonggg/vega-ui/command"
import { firstEnabled } from "@jackkkonggg/vega-ui/listbox"
import { fuzzyScore } from "@ui-sdk/core/text-match"
import { Platform, ScrollView, View, type ViewStyle } from "react-native"

import { Action } from "./action"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { scaleAlpha } from "./focus"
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
import { useOptionListViewport } from "./option-list-viewport"
import { Overlay } from "./overlay"
import { useControlRadii } from "./radius"

/** Keywords join into one string, so an entry stays plain data the collection can compare. */
type CommandEntry = {
  value: string
  label: string
  disabled: boolean
  group: string | undefined
  keywords: string
}
const asOption = (entry: CommandEntry): CommandOption => ({
  ...entry,
  keywords: entry.keywords ? entry.keywords.split("\n") : undefined,
})

type CommandState = {
  query: string
  setQuery: (query: string) => void
  highlighted: string | null
  highlight: (value: string | null) => void
  /** Whether a row's hover-in comes from the pointer moving, so it may move the highlight. */
  hoverMoves: (event: unknown) => boolean
  visible: ReadonlySet<string>
  groups: ReadonlySet<string>
  collection: Collection<CommandEntry>
  viewport: ReturnType<typeof useOptionListViewport<string>>
  run: (value: string) => void
  testID: string | undefined
}
const CommandContext = createContext<CommandState | null>(null)
const useCommand = (part: string) =>
  useRequired(CommandContext, part, "Command")

/**
 * A search field over an always-visible list of commands, built from web's parts. Focus stays in the field and the
 * highlight moves underneath it; matching keeps the written order, as the shared Command model says.
 */
export function Command({
  value,
  defaultValue = null,
  onValueChange,
  children,
  style,
  testID,
}: CommandRootProps & { style?: ViewStyle; testID?: string }) {
  const radii = useControlRadii()
  const p = usePalette()
  const [query, setQuery] = useState("")
  const [chosen, highlight] = useControllableState<string | null>(
    value,
    defaultValue,
    onValueChange
  )
  const collection = useCollection<CommandEntry>()
  const options = collection.items.map(asOption)
  const visible = commandVisible(options, query, fuzzyScore)
  // Until the user moves it, the highlight sits on the first enabled match.
  const highlighted =
    chosen !== null && visible.some((o) => o.value === chosen && !o.disabled)
      ? chosen
      : (firstEnabled(visible) ?? null)
  const viewport = useOptionListViewport<string>()
  const hoverMoves = useHoverIntent([collection.items, query])
  return (
    <CommandContext
      value={{
        query,
        setQuery(next) {
          setQuery(next)
          highlight(
            firstEnabled(commandVisible(options, next, fuzzyScore)) ?? null
          )
        },
        highlighted,
        highlight(next) {
          highlight(next)
          if (next !== null) viewport.reveal(next)
        },
        hoverMoves,
        visible: new Set(visible.map((o) => o.value)),
        groups: new Set(
          visible.flatMap((o) => (o.group === undefined ? [] : [o.group]))
        ),
        collection,
        viewport,
        run: (item) => collection.handler(item)?.(),
        testID,
      }}
    >
      <View
        testID={testID}
        style={[
          {
            borderWidth: 1,
            borderColor: p.border,
            borderRadius: radii.lg,
            backgroundColor: p.popover,
            padding: 4,
            flexShrink: 1,
          },
          style,
        ]}
      >
        {children}
      </View>
    </CommandContext>
  )
}

export function CommandInput({
  placeholder = "Search…",
  "aria-label": ariaLabel,
  autoFocus,
}: CommandInputProps & { "aria-label"?: string; autoFocus?: boolean }) {
  const command = useCommand("CommandInput")
  const p = usePalette()
  const options = command.collection.items.map(asOption)
  // The shared model: arrows wrap over enabled matches, pages stop at the ends, Home and End stay with the caret, and
  // Escape clears the search before anything closes. Enter goes through the field's submit.
  const keys = keyboardProps(
    commandKeys.filter((key) => key !== "Enter"),
    (key) => {
      const result = commandKey(
        options,
        {
          query: command.query,
          highlighted: command.highlighted ?? undefined,
        },
        key,
        fuzzyScore
      )
      if (result.state.query !== command.query)
        command.setQuery(result.state.query)
      if (result.state.highlighted !== undefined)
        command.highlight(result.state.highlighted)
    }
  )
  return (
    <InputGroup
      restingBorderColor={scaleAlpha(p.input, 0.3)}
      style={{
        backgroundColor:
          p === colors.light ? scaleAlpha(p.input, 0.3) : p.foreground + "12",
        minHeight: 32,
        marginTop: 4,
        marginHorizontal: 4,
        paddingHorizontal: 8,
      }}
    >
      <InputGroupAddon align="inline-start" style={{ opacity: 0.5 }}>
        <Icon name="magnifying-glass" size={16} color={p["muted-foreground"]} />
      </InputGroupAddon>
      <InputGroupInput
        {...keys}
        testID={command.testID && command.testID + "-input"}
        aria-label={ariaLabel ?? placeholder}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        placeholder={placeholder}
        value={command.query}
        onChangeText={command.setQuery}
        submitBehavior="submit"
        returnKeyType="go"
        onSubmitEditing={() =>
          command.highlighted !== null && command.run(command.highlighted)
        }
        style={{ height: Platform.OS === "macos" ? undefined : 30 }}
      />
    </InputGroup>
  )
}

export function CommandList({
  children,
  maxHeight = 300,
}: CommandListProps & { maxHeight?: number }) {
  const command = useCommand("CommandList")
  return (
    <ScrollView
      style={{ flexShrink: 1, flexGrow: 0, maxHeight }}
      contentContainerStyle={{ paddingVertical: 4 }}
      {...command.viewport.scrollProps()}
      keyboardShouldPersistTaps="handled"
    >
      <CollectionScope collection={command.collection}>
        {children}
      </CollectionScope>
    </ScrollView>
  )
}

export function CommandEmpty({
  children = "No results found.",
}: CommandEmptyProps) {
  const command = useCommand("CommandEmpty")
  const p = usePalette()
  if (command.visible.size) return null
  return (
    <Text
      type="body-sm"
      style={{ padding: 24, textAlign: "center", color: p["muted-foreground"] }}
    >
      {children}
    </Text>
  )
}

const GroupContext = createContext<string | undefined>(undefined)

/** Hidden, with its heading, when none of its commands match the search. */
export function CommandGroup({ heading, children }: CommandGroupProps) {
  const command = useCommand("CommandGroup")
  const p = usePalette()
  const id = useId()
  const shown = command.groups.has(id)
  return (
    <GroupContext value={id}>
      {shown && heading !== undefined && (
        <Text
          type="caption"
          style={{
            paddingHorizontal: 12,
            fontWeight: "500",
            paddingVertical: 6,
            lineHeight: 16,
            color: p["muted-foreground"],
          }}
        >
          {heading}
        </Text>
      )}
      {children}
    </GroupContext>
  )
}

const HighlightedItem = createContext(false)

export function CommandItem({
  value,
  disabled = false,
  keywords,
  onSelect,
  children,
}: CommandItemProps) {
  const command = useCommand("CommandItem")
  const group = use(GroupContext)
  const label = textOf(children) ?? value ?? ""
  const id = value ?? label
  const run = () => {
    if (!disabled) onSelect?.()
  }
  useCollectionItem(
    command.collection.registry,
    id,
    {
      value: id,
      label,
      disabled,
      group,
      keywords: keywords?.join("\n") ?? "",
    },
    run
  )
  const p = usePalette()
  if (!command.visible.has(id)) return null
  return (
    <Action
      {...command.viewport.rowProps(id, () => {})}
      testID={command.testID && command.testID + "-option-" + id}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityRole="menuitem"
      active={command.highlighted === id}
      style={{
        minHeight: 32,
        marginHorizontal: 4,
        backgroundColor: command.highlighted === id ? p.muted : "transparent",
        paddingVertical: 3,
        paddingHorizontal: 7,
        gap: 8,
      }}
      onHoverIn={(e) => {
        if (!disabled && command.hoverMoves(e)) command.highlight(id)
      }}
      onPress={run}
    >
      <HighlightedItem value={command.highlighted === id}>
        <Foreground color={p.foreground} iconSize={16}>
          {textRuns(children, (run) => (
            <Text
              type="body-sm"
              accessible={false}
              style={{ flexGrow: 1, flexShrink: 1, lineHeight: 20 }}
            >
              {run}
            </Text>
          ))}
        </Foreground>
      </HighlightedItem>
    </Action>
  )
}

export function CommandShortcut({ children }: CommandShortcutProps) {
  const p = usePalette()
  return (
    <Text
      accessible={false}
      type="caption"
      style={{
        marginStart: "auto",
        letterSpacing: 1.2,
        color: use(HighlightedItem) ? p.foreground : p["muted-foreground"],
      }}
    >
      {children}
    </Text>
  )
}

export function CommandSeparator() {
  const p = usePalette()
  const command = useCommand("CommandSeparator")
  // A separator between hidden groups would float alone, so it hides while a search runs, as web's does.
  if (command.query) return null
  return (
    <View
      style={{
        height: 1,
        marginVertical: 4,
        marginHorizontal: -4,
        backgroundColor: p.border,
      }}
    />
  )
}

/** A Command presented over the page. The title and description name it for assistive technology only. */
export function CommandDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  title = "Command palette",
  description,
  children,
  width = 512,
}: CommandDialogProps & { width?: number }) {
  const [isOpen, setOpen] = useControllableState(
    open,
    defaultOpen,
    onOpenChange
  )
  // Focus returns wherever the page had it; the dialog has no trigger of its own.
  const returnFocus = useRef<View>(null)
  if (!isOpen) return null
  return (
    <Overlay
      returnFocus={returnFocus}
      frequency="frequent"
      trapFocus
      preferredWidth={width}
      onDismiss={() => setOpen(false)}
    >
      <View
        accessible={false}
        accessibilityLabel={title}
        accessibilityHint={description}
        style={{ flexShrink: 1 }}
      >
        <Command style={{ borderWidth: 0 }}>{children}</Command>
      </View>
    </Overlay>
  )
}
