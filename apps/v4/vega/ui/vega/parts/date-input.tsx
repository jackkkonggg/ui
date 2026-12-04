import { DateInput as SdkDateInput } from "@ui-sdk/react/date-input";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type DateInputProps = ComponentProps<typeof SdkDateInput> & { size?: ControlSize };

/**
 * ui-sdk's DateInput with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default.
 *
 * A raw `data-size` wins over the prop.
 */
export function DateInput({ size, ...props }: DateInputProps) {
  return <SdkDateInput {...lookAttrs({ size })} {...props} />;
}
