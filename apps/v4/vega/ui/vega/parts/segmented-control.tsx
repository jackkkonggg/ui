import { SegmentedControl as SdkSegmentedControl } from "@ui-sdk/react/segmented-control";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type SegmentedControlProps<T extends string = string> = ComponentProps<typeof SdkSegmentedControl<T>> & {
  /** Default "md". The outer height: 32, 38 or 44px, like the other row controls. sm draws flush cells. */
  size?: ControlSize;
};

/** ui-sdk's SegmentedControl with Vega's typed `size`, written as `data-size` on the root. */
export function SegmentedControl<T extends string = string>({ size, ...props }: SegmentedControlProps<T>) {
  return <SdkSegmentedControl<T> {...lookAttrs({ size })} {...props} />;
}
