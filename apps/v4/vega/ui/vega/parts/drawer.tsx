import { DrawerTrigger as SdkDrawerTrigger, DrawerClose as SdkDrawerClose } from "@ui-sdk/react/drawer";
import type { ComponentProps } from "react";
import { lookAttrs, type ButtonLookProps } from "./variants";

export type DrawerTriggerProps = ComponentProps<typeof SdkDrawerTrigger> & ButtonLookProps;
export type DrawerCloseProps = ComponentProps<typeof SdkDrawerClose> & ButtonLookProps;

/**
 * The button that opens the drawer, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function DrawerTrigger({
  variant,
  size,
  iconOnly,
  ...props
}: DrawerTriggerProps) {
  return <SdkDrawerTrigger {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}

/**
 * A button that closes the drawer, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function DrawerClose({
  variant,
  size,
  iconOnly,
  ...props
}: DrawerCloseProps) {
  return <SdkDrawerClose {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}
