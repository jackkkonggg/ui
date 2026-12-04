import { DatePickerInput as SdkDatePickerInput } from "@ui-sdk/react/date-picker";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

type SdkDatePickerInputProps = ComponentProps<typeof SdkDatePickerInput>;

export type DatePickerInputProps = Omit<SdkDatePickerInputProps, "size"> & {
  size?: ControlSize;
  htmlSize?: SdkDatePickerInputProps["size"];
};

/**
 * ui-sdk's DatePickerInput with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default. The trigger
 *   and clear buttons stay 24px and centred. In a range, size both inputs alike.
 * - `htmlSize`: the native `size` attribute, the width in characters.
 *
 * A DatePicker without children renders its own input, which this can't size. A raw
 * `data-size` wins over the prop.
 */
export function DatePickerInput({
  size,
  htmlSize,
  ...props
}: DatePickerInputProps) {
  return <SdkDatePickerInput {...lookAttrs({ size })} size={htmlSize} {...props} />;
}
