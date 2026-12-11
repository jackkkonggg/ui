import React, { useEffect, useRef, useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import { fuzzyScore } from "@ui-sdk/core/text-match"
import { Platform, ScrollView, View } from "react-native"

import { Action } from "./action"
import type { Choice } from "./choices"
import { Button, TextField, type ButtonProps } from "./controls"
import { focusControl, invalidOutline, macKeys } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { ChoiceMark, DisclosureCaret } from "./motion-parts"
import { useOptionListViewport } from "./option-list-viewport"
import { Overlay } from "./overlay"
import type { OverlayAlign, OverlaySide } from "./overlay-placement"

export type MenuAction = Choice & {
  onSelect?: () => void
  group?: string
  destructive?: boolean
  shortcut?: string
  description?: string
  icon?: React.ReactNode
  checked?: boolean
  checkRole?: "checkbox" | "radio"
  children?: readonly MenuAction[]
}
type MenuProps = {
  label: string
  trigger?: React.ReactNode
  triggerStyle?: ButtonProps["style"]
  side?: OverlaySide
  align?: OverlayAlign
  menuWidth?: number
  bare?: boolean
  disabled?: boolean
  autoHighlight?: boolean
  defaultOpen?: boolean
  emptyLabel?: string
  searchInside?: boolean
  searchPlaceholder?: string
  keepOpen?: boolean
  actions: readonly MenuAction[]
  heading?: string
  testID?: string
}
type MenuMode = "menu" | "context" | "command" | "combobox"
function Menu({
  label,
  trigger,
  triggerStyle,
  bare,
  side,
  align,
  menuWidth,
  heading,
  actions,
  testID,
  mode = "menu",
  selected,
  placeholder,
  disabled,
  autoHighlight,
  defaultOpen = false,
  emptyLabel,
  searchInside,
  searchPlaceholder,
  keepOpen,
  invalidAtAnchor = false,
  caret = true,
}: {
  invalidAtAnchor?: boolean
  caret?: boolean
  mode?: MenuMode
  selected?: string
  placeholder?: string
} & MenuProps) {
  const anchor = useRef<View>(null),
    pointAnchor = useRef<View>(null),
    [point, setPoint] = useState<{ x: number; y: number } | null>(null),
    [open, setOpen] = useState(defaultOpen)
  const p = usePalette()
  const editAtAnchor =
    Platform.OS === "macos" && mode === "combobox" && !searchInside
  const openAtTrigger = () => {
    setPoint(null)
    setOpen(true)
  }
  const menuKeys = macKeys(["ArrowDown", "ContextMenu"], () => {
    if (!disabled) openAtTrigger()
  })
  return (
    <>
      {!bare && !trigger && (mode === "command" || mode === "menu") ? (
        <Button
          {...menuKeys}
          variant="outline"
          ref={anchor}
          disabled={disabled}
          testID={testID}
          accessibilityLabel={label}
          accessibilityState={{ expanded: open }}
          style={{ alignSelf: "flex-start", ...triggerStyle }}
          onPress={openAtTrigger}
        >
          {label}
        </Button>
      ) : (
        <Action
          framed={!bare}
          disabled={disabled}
          style={
            mode === "context"
              ? {
                  alignItems: "center",
                  justifyContent: "center",
                  height: 180,
                  width: 320,
                  maxWidth: "100%",
                  borderStyle: "dashed",
                  ...triggerStyle,
                }
              : {
                  minHeight: Platform.OS === "macos" ? 38 : 44,
                  alignSelf: mode === "combobox" ? "stretch" : "flex-start",
                  paddingHorizontal: 14,
                  ...triggerStyle,
                }
          }
          ref={anchor}
          testID={testID}
          accessibilityLabel={label}
          accessibilityState={{ expanded: open }}
          onPress={openAtTrigger}
          onLongPress={mode === "context" ? () => setOpen(true) : undefined}
          {...(mode === "context" && Platform.OS === "macos" && !disabled
            ? {
                onAuxClick: ({
                  nativeEvent,
                }: {
                  nativeEvent: {
                    button: number
                    clientX: number
                    clientY: number
                  }
                }) => {
                  if (nativeEvent.button !== 2) return
                  setPoint({ x: nativeEvent.clientX, y: nativeEvent.clientY })
                  setOpen(true)
                },
              }
            : {})}
          {...menuKeys}
        >
          {point && (
            <View
              ref={pointAnchor}
              collapsable={false}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: point.x,
                top: point.y,
                width: 1,
                height: 1,
              }}
            />
          )}
          {trigger ?? (
            <Text
              type="label"
              accessible={false}
              style={
                mode === "combobox"
                  ? {
                      flex: 1,
                      fontWeight: "400",
                      color: selected ? p.foreground : p["muted-foreground"],
                    }
                  : undefined
              }
            >
              {mode === "command" ? label : (placeholder ?? label)}
            </Text>
          )}
          {mode === "combobox" && caret && (
            <DisclosureCaret open={open}>
              <Icon name="caret-down" size={16} color={p["muted-foreground"]} />
            </DisclosureCaret>
          )}
        </Action>
      )}
      {open && (
        <MenuList
          label={label}
          actions={actions}
          testID={testID}
          mode={mode}
          heading={heading}
          selected={selected}
          placeholder={
            searchPlaceholder ??
            (editAtAnchor || mode === "command" ? placeholder : undefined)
          }
          autoHighlight={autoHighlight}
          emptyLabel={emptyLabel}
          keepOpen={keepOpen}
          editAtAnchor={editAtAnchor}
          invalidAtAnchor={invalidAtAnchor}
          close={() => setOpen(false)}
          present={(list, editor) => (
            <Overlay
              optionList={mode !== "command"}
              side={side}
              align={align}
              preferredWidth={
                menuWidth ??
                (mode === "menu" || mode === "context" ? 224 : undefined)
              }
              trapFocus={mode === "command" || mode === "combobox"}
              anchor={
                mode === "command" ? undefined : point ? pointAnchor : anchor
              }
              anchorEditor={editor}
              returnFocus={anchor}
              onDismiss={() => setOpen(false)}
            >
              {list}
            </Overlay>
          )}
        />
      )}
    </>
  )
}
function MenuList({
  label,
  actions,
  testID,
  mode,
  heading,
  selected,
  close,
  inline = false,
  placeholder,
  editAtAnchor = false,
  invalidAtAnchor = false,
  autoHighlight = true,
  emptyLabel,
  keepOpen,
  returnToParent,
  present,
}: MenuProps & {
  editAtAnchor?: boolean
  invalidAtAnchor?: boolean
  returnToParent?: () => void
  present?: (list: React.ReactNode, editor?: React.ReactNode) => React.ReactNode
  inline?: boolean
  placeholder?: string
  mode: MenuMode
  selected?: string
  close: () => void
}) {
  const p = usePalette()
  const [parents, setParents] = useState<MenuAction[]>([])
  const options = parents.at(-1)?.children ?? actions
  const desktopMenu =
    Platform.OS === "macos" && (mode === "menu" || mode === "context")
  const [branch, setBranch] = useState<string>()
  const childMenu = options.find((item) => item.value === branch)
  const branchAnchor = useRef<View>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  useEffect(() => () => clearTimeout(hoverTimer.current), [])
  const [query, change] = useState(""),
    [active, activate] = useState(
      selected ||
        (autoHighlight ? actions.find((x) => !x.disabled)?.value : undefined)
    )
  const viewport = useOptionListViewport<string>()
  const started = useRef(false)
  const search = mode === "command" || mode === "combobox"
  const items = query.trim()
    ? options
        .map((item) => ({ item, score: fuzzyScore(item.label, query.trim()) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item)
    : options
  const valid = items.filter((x) => !x.disabled),
    effective =
      valid.find((x) => x.value === active)?.value ??
      (autoHighlight ? valid[0]?.value : undefined)
  function openBranch(item: MenuAction) {
    clearTimeout(hoverTimer.current)
    branchAnchor.current = viewport.nodeFor(item.value)
    if (branchAnchor.current) {
      activate(item.value)
      setBranch(item.value)
    }
  }
  function returnFromBranch() {
    setBranch(undefined)
    const trigger = branchAnchor.current
    if (trigger) requestAnimationFrame(() => focusControl(trigger))
  }
  function hoverRow(item: MenuAction) {
    clearTimeout(hoverTimer.current)
    if (item.disabled) return
    activate(item.value)
    hoverTimer.current = setTimeout(() => {
      if (item.children?.length) openBranch(item)
      else setBranch(undefined)
    }, 140)
  }
  function choose(item: MenuAction | undefined) {
    if (!item || item.disabled) return
    if (item.children?.length) {
      if (desktopMenu) return openBranch(item)
      started.current = false
      setParents([...parents, item])
      activate(item.children.find((option) => !option.disabled)?.value)
      return
    }
    if (!keepOpen) close()
    item.onSelect?.()
  }
  function back() {
    if (!parents.length) return returnToParent ? returnToParent() : close()
    const last = parents[parents.length - 1]
    started.current = false
    setParents(parents.slice(0, -1))
    activate(last.value)
  }
  const arrows = macKeys(
    [
      "ArrowDown",
      "ArrowUp",
      "Home",
      "End",
      "Escape",
      ...(!search ? ["Tab", "ArrowLeft", "ArrowRight"] : []),
    ],
    (key) => {
      if (key === "Escape" || key === "ArrowLeft") return back()
      if (key === "Tab") return close()
      if (key === "ArrowRight") {
        const submenu = items.find(
          (i) => i.value === effective && i.children?.length
        )
        if (submenu) choose(submenu)
        return
      }
      if (!valid.length) return
      const i = valid.findIndex((x) => x.value === effective),
        next =
          valid[
            key === "Home"
              ? 0
              : key === "End" || (i < 0 && key === "ArrowUp")
                ? valid.length - 1
                : (i + (key === "ArrowDown" ? 1 : -1) + valid.length) %
                  valid.length
          ]
      activate(next.value)
      viewport.reveal(next.value)
      if (!editAtAnchor) focusControl(viewport.nodeFor(next.value))
    }
  )
  const editor = search && (
    <TextField
      label={label}
      testID={testID && testID + "-input"}
      {...(editAtAnchor ? arrows : {})}
      invalid={editAtAnchor && invalidAtAnchor}
      style={
        editAtAnchor
          ? {
              paddingRight: 34,
              ...(invalidAtAnchor && { borderColor: p.destructive }),
            }
          : undefined
      }
      hideLabel
      autoFocus={!inline}
      placeholder={placeholder ?? "Search…"}
      value={query}
      onChangeText={(text) => {
        change(text)
        activate(undefined)
      }}
      returnKeyType="go"
      onSubmitEditing={() => choose(valid.find((x) => x.value === effective))}
    />
  )
  const list = (
    <View
      style={{
        padding: 4,
        flexShrink: 1,
        ...(inline
          ? {
              borderWidth: 1,
              borderColor: p.border,
              borderRadius: radii.lg,
              backgroundColor: p.popover,
            }
          : {}),
      }}
      {...arrows}
    >
      {parents.length > 0 && (
        <Action onPress={back}>
          <Icon name="caret-left" size={14} />
          <Text type="label">{parents.at(-1)?.label}</Text>
        </Action>
      )}
      {heading && !parents.length && (
        <Text type="label" style={{ paddingHorizontal: 8, paddingVertical: 4 }}>
          {heading}
        </Text>
      )}
      {search && !editAtAnchor && editor}
      <ScrollView
        style={{
          flexShrink: 1,
          flexGrow: 0,
          maxHeight: mode === "command" ? 300 : undefined,
        }}
        {...viewport.scrollProps()}
        keyboardShouldPersistTaps="handled"
      >
        {items.map((item, index) => (
          <React.Fragment key={item.value}>
            {item.group !== items[index - 1]?.group && (
              <View
                style={{
                  borderTopWidth: index ? 1 : 0,
                  borderColor: p.border,
                  paddingTop: index ? 4 : 0,
                  marginTop: index ? 4 : 0,
                }}
              >
                {!!item.group && !item.group.startsWith("#") && (
                  <Text
                    type="caption"
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 6,
                      color: p["muted-foreground"],
                    }}
                  >
                    {item.group}
                  </Text>
                )}
              </View>
            )}
            <Action
              key={item.value}
              {...viewport.rowProps(item.value, () => {
                if (!search && !started.current && item.value === effective) {
                  started.current = true
                  focusControl(viewport.nodeFor(item.value))
                }
              })}
              testID={testID && testID + "-option-" + item.value}
              disabled={item.disabled}
              accessibilityLabel={item.label}
              accessibilityHint={
                item.destructive ? "Destructive action" : undefined
              }
              accessibilityRole={
                item.checkRole ?? (mode === "combobox" ? "radio" : "menuitem")
              }
              accessibilityState={
                item.children?.length
                  ? { expanded: item.value === branch }
                  : item.checked !== undefined
                    ? { checked: item.checked }
                    : mode === "combobox"
                      ? { checked: item.value === selected }
                      : undefined
              }
              style={
                Platform.OS === "macos"
                  ? { minHeight: 32, paddingVertical: 4, paddingHorizontal: 7 }
                  : undefined
              }
              active={item.value === effective}
              onHoverIn={desktopMenu ? () => hoverRow(item) : undefined}
              onHoverOut={
                desktopMenu ? () => clearTimeout(hoverTimer.current) : undefined
              }
              onFocus={() => {
                activate(item.value)
                viewport.reveal(item.value)
              }}
              onPress={() => choose(item)}
            >
              {item.icon}
              {item.checked !== undefined && (
                <View style={{ width: 12 }}>
                  <ChoiceMark selected={item.checked}>
                    {item.checkRole === "radio" ? (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: p.foreground,
                        }}
                      />
                    ) : (
                      <Icon name="check" size={12} />
                    )}
                  </ChoiceMark>
                </View>
              )}
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  type="body-sm"
                  accessible={false}
                  style={{
                    color: item.destructive ? p.destructive : p.foreground,
                  }}
                >
                  {item.label}
                </Text>
                {item.description && (
                  <Text type="caption" style={{ color: p["muted-foreground"] }}>
                    {item.description}
                  </Text>
                )}
              </View>
              {item.shortcut && (
                <Text
                  accessible={false}
                  type="caption"
                  style={{ color: p["muted-foreground"] }}
                >
                  {item.shortcut}
                </Text>
              )}
              {!!item.children?.length && <Icon name="caret-right" size={14} />}
              {selected !== undefined && (
                <ChoiceMark selected={item.value === selected}>
                  <Icon name="check" size={16} />
                </ChoiceMark>
              )}
            </Action>
          </React.Fragment>
        ))}
        {!items.length && (
          <Text
            type="body-sm"
            style={{
              padding: 12,
              textAlign: "center",
              color: p["muted-foreground"],
            }}
          >
            {emptyLabel ??
              (mode === "combobox" ? "No items found." : "No results found.")}
          </Text>
        )}
      </ScrollView>
      {!inline &&
        (Platform.OS !== "macos" || (!valid.length && !editAtAnchor)) && (
          <Button onPress={close}>Cancel</Button>
        )}
    </View>
  )
  const anchorEditor = editAtAnchor ? (
    <View>
      {editor}
      <View style={{ position: "absolute", right: 4, top: 4 }}>
        <Action
          accessibilityLabel="Close options"
          onPress={close}
          style={{
            minHeight: 30,
            width: 30,
            paddingHorizontal: 0,
            paddingVertical: 0,
            justifyContent: "center",
          }}
        >
          <DisclosureCaret open>
            <Icon name="caret-down" size={14} />
          </DisclosureCaret>
        </Action>
      </View>
    </View>
  ) : undefined
  const content =
    desktopMenu && childMenu?.children ? (
      <>
        {list}
        <Overlay
          key={childMenu.value}
          optionList
          anchor={branchAnchor}
          returnFocus={branchAnchor}
          modal={false}
          side="right"
          align="start"
          preferredWidth={192}
          onDismiss={returnFromBranch}
        >
          <MenuList
            label={childMenu.label}
            actions={childMenu.children}
            mode="menu"
            close={close}
            returnToParent={returnFromBranch}
          />
        </Overlay>
      </>
    ) : (
      list
    )
  return present ? present(content, anchorEditor) : content
}
export function DropdownMenu(props: MenuProps) {
  return <Menu {...props} />
}
export function ContextMenu(props: MenuProps) {
  return <Menu {...props} mode="context" />
}
export function Command({
  inline = false,
  placeholder,
  ...props
}: MenuProps & { inline?: boolean; placeholder?: string }) {
  if (inline)
    return (
      <MenuList
        autoHighlight={false}
        {...props}
        inline
        mode="command"
        placeholder={placeholder}
        close={() => {}}
      />
    )
  return <Menu {...props} placeholder={placeholder} mode="command" />
}
type ComboboxProps = {
  label: string
  options: readonly (Choice & { group?: string; description?: string })[]
  placeholder?: string
  hideLabel?: boolean
  testID?: string
  disabled?: boolean
  invalid?: boolean
  showClear?: boolean
  startIcon?: React.ReactNode
  autoHighlight?: boolean
  searchInside?: boolean
  searchPlaceholder?: string
  emptyLabel?: string
  menuWidth?: number
} & (
  | { multiple?: false; value: string; onValueChange: (value: string) => void }
  | {
      multiple: true
      value: readonly string[]
      onValueChange: (values: string[]) => void
    }
)
export function Combobox(props: ComboboxProps) {
  const {
    label,
    options,
    placeholder = "Choose an option",
    hideLabel = false,
    testID,
    disabled,
    invalid,
    showClear,
    startIcon,
    autoHighlight,
    searchInside,
    searchPlaceholder,
    emptyLabel,
    menuWidth,
  } = props
  const p = usePalette()
  const selected = props.multiple
    ? props.value
    : props.value
      ? [props.value]
      : []
  const toggle = (value: string) => {
    if (props.multiple)
      props.onValueChange(
        selected.includes(value)
          ? selected.filter((v) => v !== value)
          : [...selected, value]
      )
    else props.onValueChange(value)
  }
  const labelFor = (value: string) =>
    options.find((o) => o.value === value)?.label ?? value
  const trigger =
    props.multiple || startIcon ? (
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 4,
        }}
      >
        {startIcon}
        {props.multiple && selected.length ? (
          selected.map((value) => (
            <Action
              key={value}
              accessibilityLabel={"Remove " + labelFor(value)}
              onPress={(e) => {
                e.stopPropagation()
                toggle(value)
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
              <Text type="caption">{labelFor(value)}</Text>
              <Icon name="close" size={12} />
            </Action>
          ))
        ) : (
          <Text
            type="body-sm"
            style={{
              color: selected.length ? p.foreground : p["muted-foreground"],
            }}
          >
            {selected.length ? labelFor(selected[0]) : placeholder}
          </Text>
        )}
      </View>
    ) : undefined
  return (
    <View style={{ gap: 6 }}>
      {!hideLabel && <Text type="label">{label}</Text>}
      <View>
        <Menu
          label={label}
          disabled={disabled}
          autoHighlight={autoHighlight}
          trigger={trigger}
          invalidAtAnchor={invalid}
          caret={!props.multiple && !(showClear && selected.length)}
          triggerStyle={{
            borderRadius: radii.md,
            backgroundColor:
              !searchInside && p === colors.dark
                ? p.foreground + "12"
                : "transparent",
            ...(props.multiple
              ? { minHeight: 36, paddingHorizontal: 6, paddingVertical: 5 }
              : {}),
            ...(invalid && {
              borderColor: p.destructive,
              ...invalidOutline(p),
            }),
            ...(showClear && selected.length ? { paddingRight: 40 } : {}),
          }}
          placeholder={selected.length ? labelFor(selected[0]) : placeholder}
          emptyLabel={emptyLabel}
          searchInside={searchInside}
          searchPlaceholder={searchPlaceholder ?? placeholder}
          menuWidth={menuWidth}
          keepOpen={props.multiple}
          actions={options.map((item) => ({
            ...item,
            onSelect: () => toggle(item.value),
            checked: props.multiple ? selected.includes(item.value) : undefined,
            checkRole: props.multiple ? "checkbox" : undefined,
          }))}
          selected={props.multiple ? undefined : props.value}
          mode="combobox"
          testID={testID}
        />
        {showClear && !!selected.length && (
          <View style={{ position: "absolute", right: 4, top: 4 }}>
            <Button
              disabled={disabled}
              size="icon-xs"
              variant="ghost"
              icon="close"
              accessibilityLabel={"Clear " + label}
              onPress={() =>
                props.multiple
                  ? props.onValueChange([])
                  : props.onValueChange("")
              }
            />
          </View>
        )}
      </View>
    </View>
  )
}
export function Menubar({
  menus,
  width,
}: {
  menus: readonly MenuProps[]
  width?: number
}) {
  const p = usePalette()
  return (
    <View
      style={{
        flexDirection: "row",
        alignSelf: "center",
        width,
        maxWidth: "100%",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 2,
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: radii.md,
        padding: 2,
      }}
    >
      {menus.map((menu) => (
        <DropdownMenu
          key={menu.label}
          bare
          triggerStyle={{ minHeight: 30, paddingVertical: 2 }}
          {...menu}
        />
      ))}
    </View>
  )
}
