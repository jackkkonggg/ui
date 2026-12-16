import type { MenuRootProps } from "@jackkkonggg/vega-ui/menu"

import {
  ContextMenuTrigger as Trigger,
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
} from "./menu"

/** A menu that opens from a region by secondary click, long press or the context menu key, built from web's parts. */
export function ContextMenu(props: MenuRootProps & { testID?: string }) {
  return <MenuRoot {...props} />
}
export const ContextMenuTrigger = Trigger
export const ContextMenuContent = MenuContent
export const ContextMenuGroup = MenuGroup
export const ContextMenuLabel = MenuLabel
export const ContextMenuItem = MenuItem
export const ContextMenuCheckboxItem = MenuCheckboxItem
export const ContextMenuRadioGroup = MenuRadioGroup
export const ContextMenuRadioItem = MenuRadioItem
export const ContextMenuSeparator = MenuSeparator
export const ContextMenuShortcut = MenuShortcut
export const ContextMenuSub = MenuSub
export const ContextMenuSubTrigger = MenuSubTrigger
export const ContextMenuSubContent = MenuSubContent
