import { DialogTrigger as SdkDialogTrigger, DialogClose as SdkDialogClose } from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";
import { lookAttrs, type ButtonLookProps } from "./variants";

export type DialogTriggerProps = ComponentProps<typeof SdkDialogTrigger> & ButtonLookProps;
export type DialogCloseProps = ComponentProps<typeof SdkDialogClose> & ButtonLookProps;

/**
 * The button that opens the dialog, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function DialogTrigger({
  variant,
  size,
  iconOnly,
  ...props
}: DialogTriggerProps) {
  return <SdkDialogTrigger {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}

/**
 * A button that closes the dialog, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function DialogClose({
  variant,
  size,
  iconOnly,
  ...props
}: DialogCloseProps) {
  return <SdkDialogClose {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}
