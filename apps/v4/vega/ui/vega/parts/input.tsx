import { Input as SdkInput, InputGroup as SdkInputGroup } from "@ui-sdk/react/input";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

type SdkInputProps = ComponentProps<typeof SdkInput>;

export type InputProps = Omit<SdkInputProps, "size"> & { size?: ControlSize; htmlSize?: SdkInputProps["size"] };

/**
 * ui-sdk's Input with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default.
 * - `htmlSize`: the native `size` attribute, the width in characters.
 *
 * Inside an InputGroup, size the group instead. A raw `data-size` wins over the prop.
 */
export function Input({ size, htmlSize, ...props }: InputProps) {
  return <SdkInput {...lookAttrs({ size })} size={htmlSize} {...props} />;
}

export type InputGroupProps = ComponentProps<typeof SdkInputGroup> & { size?: ControlSize };

/**
 * ui-sdk's InputGroup with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default. The clear
 *   button inside follows it.
 *
 * A raw `data-size` wins over the prop.
 */
export function InputGroup({ size, ...props }: InputGroupProps) {
  return <SdkInputGroup {...lookAttrs({ size })} {...props} />;
}
