import { PasswordInput as SdkPasswordInput } from "@ui-sdk/react/password-input";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type PasswordInputProps = ComponentProps<typeof SdkPasswordInput> & { size?: ControlSize };

/**
 * ui-sdk's PasswordInput with Vega's sizes.
 *
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default. The toggle
 *   follows it. PasswordInputControl keeps the native numeric `size`.
 *
 * A raw `data-size` wins over the prop.
 */
export function PasswordInput({ size, ...props }: PasswordInputProps) {
  return <SdkPasswordInput {...lookAttrs({ size })} {...props} />;
}
