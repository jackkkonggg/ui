import React from "react"
import * as V from "@jackkkonggg/vega-native"

/** A row in a catalog fixture menu. Groups starting with `#` separate without a label. */
export type DemoMenuItem = {
  value: string
  label: string
  onSelect?: () => void
  checked?: boolean
  disabled?: boolean
  destructive?: boolean
  shortcut?: string
  icon?: React.ReactNode
  group?: string
}

/**
 * The catalog's fixture menus, rendered as the parts a menu is built from. Several demos share one list of rows, so
 * this keeps their data in one place; a hand-written menu composes the same parts directly.
 */
export function DemoMenuItems({ items }: { items: readonly DemoMenuItem[] }) {
  return (
    <>
      {items.map((item, index) => {
        const previous = items[index - 1]
        const body = (
          <>
            {item.icon}
            {item.label}
            {item.shortcut && (
              <V.DropdownMenuShortcut>{item.shortcut}</V.DropdownMenuShortcut>
            )}
          </>
        )
        return (
          <React.Fragment key={item.value}>
            {index > 0 && item.group !== previous?.group && (
              <V.DropdownMenuSeparator />
            )}
            {item.group &&
              item.group !== previous?.group &&
              !item.group.startsWith("#") && (
                <V.DropdownMenuLabel>{item.group}</V.DropdownMenuLabel>
              )}
            {item.checked !== undefined ? (
              <V.DropdownMenuCheckboxItem
                checked={item.checked}
                disabled={item.disabled}
                onCheckedChange={() => item.onSelect?.()}
              >
                {body}
              </V.DropdownMenuCheckboxItem>
            ) : (
              <V.DropdownMenuItem
                disabled={item.disabled}
                variant={item.destructive ? "destructive" : "default"}
                onSelect={item.onSelect}
              >
                {body}
              </V.DropdownMenuItem>
            )}
          </React.Fragment>
        )
      })}
    </>
  )
}
