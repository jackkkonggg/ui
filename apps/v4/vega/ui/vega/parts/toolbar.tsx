import { Toolbar as SdkToolbar } from "@ui-sdk/react/toolbar";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type ToolbarProps = ComponentProps<typeof SdkToolbar> & {
  /**
   * The plate's step on the toolbar's own scale: plates 34, 40 (default "md") and 46px, with
   * items 32x28, 38x34 and 44x40, set by `--vega-toolbar-{sm,md,lg}-item-*`. A sm toolbar's
   * items aren't a sm Button. Items take their size from the toolbar: their own `size` and
   * `variant` do nothing here, while `iconOnly` makes an item as wide as an icon item.
   */
  size?: ControlSize;
};

/** ui-sdk's toolbar, with a typed `size` that writes `data-size`. A raw `data-size` wins. */
export function Toolbar({ size, ...props }: ToolbarProps) {
  return <SdkToolbar {...lookAttrs({ size })} {...props} />;
}
