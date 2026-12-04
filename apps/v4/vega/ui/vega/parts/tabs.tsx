import { TabsList as SdkTabsList } from "@ui-sdk/react/tabs";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type TabsListProps = ComponentProps<typeof SdkTabsList> & {
  /**
   * Tab height on the tabs' own scale: 28, 32 (default "md") and 40px, set by
   * `--vega-tabs-{sm,md,lg}-height`. It doesn't match the row controls' 32/38/44.
   */
  size?: ControlSize;
};

/** ui-sdk's tab list, with a typed `size` that writes `data-size`. A raw `data-size` wins. */
export function TabsList({ size, ...props }: TabsListProps) {
  return <SdkTabsList {...lookAttrs({ size })} {...props} />;
}
