import React, {
  createContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  menubarKey,
  menubarNeighbour,
  type MenubarProps,
  type MenuRootProps,
  type TypeaheadState,
} from "@jackkkonggg/vega-ui/menu"
import { View, type ViewStyle } from "react-native"

import { CollectionScope, useCollection, useRequired } from "./collection"
import { useDirection } from "./direction"
import { focusControl } from "./focus"
import { usePalette } from "./foundations"
import {
  MenuBarLinkContext,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenubarTriggerBase,
  type BarLink,
} from "./menu"
import { useControlRadii } from "./radius"

type BarMember = Parameters<BarLink["register"]>[0]
type MenubarState = {
  stop: string | undefined
  setStop: (id: string) => void
  register: (id: string, member: BarMember) => () => void
  triggerKey: (id: string, key: string) => void
  move: (from: string, by: 1 | -1) => void
  triggers: BarLink["triggers"]
}
const MenubarContext = createContext<MenubarState | null>(null)

/**
 * A row of menus. The arrows, Home, End and typeahead move between triggers, and from an open menu the arrows open the
 * neighbour, as the shared menubar model says. One trigger holds the tab stop.
 */
export function Menubar({
  children,
  style,
}: MenubarProps & { style?: ViewStyle }) {
  const radii = useControlRadii()
  const p = usePalette()
  const direction = useDirection()
  const triggers = useCollection<{
    value: string
    label: string
    disabled: boolean
  }>()
  const members = useRef(new Map<string, BarMember>())
  const typeahead = useRef<TypeaheadState | undefined>(undefined)
  const [chosenStop, setStop] = useState<string>()
  const stop = triggers.items.some((item) => item.value === chosenStop)
    ? chosenStop
    : triggers.items[0]?.value
  // A fresh object per request, so the effect runs even when the tab stop already names the target.
  const [pendingFocus, setPendingFocus] = useState<{ id: string } | null>(null)
  useLayoutEffect(() => {
    if (!pendingFocus) return
    const frame = requestAnimationFrame(() =>
      focusControl(members.current.get(pendingFocus.id)?.anchor.current ?? null)
    )
    return () => cancelAnimationFrame(frame)
  }, [pendingFocus])
  const latest = useRef(triggers.items)
  latest.current = triggers.items
  // The context is stable apart from the tab stop, so menus register once.
  const bar = useMemo(() => {
    function focusTrigger(id: string) {
      setStop(id)
      focusControl(members.current.get(id)?.anchor.current ?? null)
    }
    return {
      register(id: string, member: BarMember) {
        members.current.set(id, member)
        return () => {
          if (members.current.get(id) === member) members.current.delete(id)
        }
      },
      triggerKey(id: string, key: string) {
        const result = menubarKey(
          latest.current,
          id,
          key,
          { direction, typeahead: typeahead.current },
          Date.now()
        )
        typeahead.current = result.typeahead
        const { action } = result
        if (action.type === "focus") focusTrigger(action.value)
        if (action.type === "open") members.current.get(id)?.open(action.focus)
      },
      // From an open menu, the neighbour opens at its first item; a disabled neighbour only takes focus.
      move(from: string, by: 1 | -1) {
        const next = menubarNeighbour(latest.current, from, by)
        if (!next) return
        members.current.get(from)?.close()
        setStop(next.value)
        // The closing menu hands focus back to its own trigger a frame after it unmounts, so a disabled neighbour
        // takes focus from an effect after that commit (above), which runs later.
        if (next.disabled) setPendingFocus({ id: next.value })
        else members.current.get(next.value)?.open("first")
      },
    }
  }, [direction])
  return (
    <MenubarContext
      value={{ ...bar, stop, setStop, triggers: triggers.registry }}
    >
      <View
        accessibilityRole="menubar"
        style={[
          {
            flexDirection: "row",
            alignSelf: "center",
            maxWidth: "100%",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 4,
            borderWidth: 1,
            borderColor: p.border,
            borderRadius: radii.md,
            paddingVertical: 3,
            paddingHorizontal: 4,
          },
          style,
        ]}
      >
        <CollectionScope collection={triggers}>{children}</CollectionScope>
      </View>
    </MenubarContext>
  )
}

export function MenubarMenu(props: MenuRootProps & { testID?: string }) {
  const bar = useRequired(MenubarContext, "MenubarMenu", "Menubar")
  const id = useId()
  const link: BarLink = {
    id,
    triggers: bar.triggers,
    triggerKey: (key) => bar.triggerKey(id, key),
    move: (by) => bar.move(id, by),
    isStop: bar.stop === id,
    setStop: () => bar.setStop(id),
    register: (member) => bar.register(id, member),
  }
  return (
    <MenuBarLinkContext value={link}>
      <MenuRoot {...props} />
    </MenuBarLinkContext>
  )
}

export const MenubarTrigger = MenubarTriggerBase
export const MenubarContent = MenuContent
export const MenubarGroup = MenuGroup
export const MenubarLabel = MenuLabel
export const MenubarItem = MenuItem
export const MenubarCheckboxItem = MenuCheckboxItem
export const MenubarRadioGroup = MenuRadioGroup
export const MenubarRadioItem = MenuRadioItem
export const MenubarSeparator = MenuSeparator
export const MenubarShortcut = MenuShortcut
export const MenubarSub = MenuSub
export const MenubarSubTrigger = MenuSubTrigger
export const MenubarSubContent = MenuSubContent
