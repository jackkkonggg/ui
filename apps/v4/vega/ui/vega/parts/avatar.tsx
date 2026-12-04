import { Avatar as SdkAvatar } from "@ui-sdk/react/avatar";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type AvatarProps = ComponentProps<typeof SdkAvatar> & {
  /** Default "md": 40px. "sm" is 32px and "lg" 48px, on the avatar's own scale (`--vega-avatar-{sm,md,lg}-size`). */
  size?: ControlSize;
};

/** ui-sdk's Avatar, with a typed `size` that writes `data-size`. */
export function Avatar({ size, ...props }: AvatarProps) {
  return <SdkAvatar {...lookAttrs({ size })} {...props} />;
}
