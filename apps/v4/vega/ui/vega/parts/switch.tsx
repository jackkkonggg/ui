import { Switch as SdkSwitch } from "@ui-sdk/react/switch";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type SwitchProps = ComponentProps<typeof SdkSwitch> & {
  /** The track: 28x16, 32x18 (default "md") or 36x20px, on the switch's own scale. */
  size?: ControlSize;
};

/** ui-sdk's switch with a typed `size`. */
export function Switch({ size, ...props }: SwitchProps) {
  return <SdkSwitch {...lookAttrs({ size })} {...props} />;
}
