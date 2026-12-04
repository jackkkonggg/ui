import { Menubar as SdkMenubar } from "@ui-sdk/react/menubar";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type MenubarProps = ComponentProps<typeof SdkMenubar> & {
  /**
   * The plate's step on the menubar's own scale: plates 34, 40 (default "md") and 46px, with
   * triggers 26, 32 and 38px, set by `--vega-menubar-{sm,md,lg}-*`. It lines up with a toolbar
   * of the same size, not with the row controls' 32/38/44. A trigger's own `size` and `variant`
   * do nothing here.
   */
  size?: ControlSize;
};

/** ui-sdk's menubar, with a typed `size` that writes `data-size`. A raw `data-size` wins. */
export function Menubar({ size, ...props }: MenubarProps) {
  return <SdkMenubar {...lookAttrs({ size })} {...props} />;
}
