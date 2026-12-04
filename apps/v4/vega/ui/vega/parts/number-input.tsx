import { NumberInput as SdkNumberInput } from "@ui-sdk/react/number-input";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type NumberInputProps = ComponentProps<typeof SdkNumberInput> & { size?: ControlSize };

/**
 * ui-sdk's NumberInput with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`. The control and its steppers are 32, 38 and
 *   44px tall by default, and the steppers stay square. NumberInputControl keeps the native
 *   numeric `size`. Inside a toolbar, the toolbar's heights win.
 *
 * A raw `data-size` wins over the prop.
 */
export function NumberInput({ size, ...props }: NumberInputProps) {
  return <SdkNumberInput {...lookAttrs({ size })} {...props} />;
}
