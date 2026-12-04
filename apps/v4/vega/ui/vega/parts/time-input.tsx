import { TimeInput as SdkTimeInput } from "@ui-sdk/react/time-input";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type TimeInputProps = ComponentProps<typeof SdkTimeInput> & { size?: ControlSize };

/**
 * ui-sdk's TimeInput with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default.
 *
 * A raw `data-size` wins over the prop.
 */
export function TimeInput({ size, ...props }: TimeInputProps) {
  return <SdkTimeInput {...lookAttrs({ size })} {...props} />;
}
