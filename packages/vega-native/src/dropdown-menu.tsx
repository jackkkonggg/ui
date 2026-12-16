import type { MenuRootProps } from "@jackkkonggg/vega-ui/menu"

import {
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
  MenuTrigger,
} from "./menu"

/** A menu that opens from a button, built from web's parts. */
export function DropdownMenu(props: MenuRootProps & { testID?: string }) {
  return <MenuRoot {...props} />
}
export const DropdownMenuTrigger = MenuTrigger
export const DropdownMenuContent = MenuContent
export const DropdownMenuGroup = MenuGroup
export const DropdownMenuLabel = MenuLabel
export const DropdownMenuItem = MenuItem
export const DropdownMenuCheckboxItem = MenuCheckboxItem
export const DropdownMenuRadioGroup = MenuRadioGroup
export const DropdownMenuRadioItem = MenuRadioItem
export const DropdownMenuSeparator = MenuSeparator
export const DropdownMenuShortcut = MenuShortcut
export const DropdownMenuSub = MenuSub
export const DropdownMenuSubTrigger = MenuSubTrigger
export const DropdownMenuSubContent = MenuSubContent
