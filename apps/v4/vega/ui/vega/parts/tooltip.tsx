import { TooltipTrigger as SdkTooltipTrigger } from "@ui-sdk/react/tooltip";
import type { ComponentProps } from "react";
import { lookAttrs, type ButtonLookProps } from "./variants";

export type TooltipTriggerProps = ComponentProps<typeof SdkTooltipTrigger> & ButtonLookProps;

/**
 * The element the tooltip names or describes, with Vega's button look. `variant` (default
 * "secondary"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing, so a trigger rendered as another element keeps
 * that element's look. A raw `data-*` you pass wins.
 */
export function TooltipTrigger({
  variant,
  size,
  iconOnly,
  ...props
}: TooltipTriggerProps) {
  return <SdkTooltipTrigger {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}
