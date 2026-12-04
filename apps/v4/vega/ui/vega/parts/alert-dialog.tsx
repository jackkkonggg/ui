import {
  AlertDialogTrigger as SdkAlertDialogTrigger,
  AlertDialogClose as SdkAlertDialogClose,
} from "@ui-sdk/react/alert-dialog";
import type { ComponentProps } from "react";
import { lookAttrs, type ButtonLookProps } from "./variants";

export type AlertDialogTriggerProps = ComponentProps<typeof SdkAlertDialogTrigger> & ButtonLookProps;
export type AlertDialogCloseProps = ComponentProps<typeof SdkAlertDialogClose> & ButtonLookProps;

/**
 * The button that opens the alert dialog, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function AlertDialogTrigger({
  variant,
  size,
  iconOnly,
  ...props
}: AlertDialogTriggerProps) {
  return <SdkAlertDialogTrigger {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}

/**
 * A button that closes the alert dialog, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins.
 */
export function AlertDialogClose({
  variant,
  size,
  iconOnly,
  ...props
}: AlertDialogCloseProps) {
  return <SdkAlertDialogClose {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}
