import { PopoverTrigger as SdkPopoverTrigger, PopoverClose as SdkPopoverClose } from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";
import { lookAttrs, type ButtonLookProps } from "./variants";

export type PopoverTriggerProps = ComponentProps<typeof SdkPopoverTrigger> & ButtonLookProps;
export type PopoverCloseProps = ComponentProps<typeof SdkPopoverClose> & ButtonLookProps;

/**
 * The button that opens the popover, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function PopoverTrigger({
  variant,
  size,
  iconOnly,
  ...props
}: PopoverTriggerProps) {
  return <SdkPopoverTrigger {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}

/**
 * A button that closes the popover, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function PopoverClose({
  variant,
  size,
  iconOnly,
  ...props
}: PopoverCloseProps) {
  return <SdkPopoverClose {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}
