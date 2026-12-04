import { Checkbox as SdkCheckbox, CheckboxGroup as SdkCheckboxGroup } from "@ui-sdk/react/checkbox";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type CheckboxProps = ComponentProps<typeof SdkCheckbox> & {
  /** The box: 16, 18 (default "md") or 20px, on the checkbox's own scale. */
  size?: ControlSize;
};

/** ui-sdk's checkbox with a typed `size`. */
export function Checkbox({ size, ...props }: CheckboxProps) {
  return <SdkCheckbox {...lookAttrs({ size })} {...props} />;
}

export type CheckboxGroupProps<T extends string = string> = ComponentProps<typeof SdkCheckboxGroup<T>> & {
  /** Sizes every checkbox inside that has no `size` of its own. */
  size?: ControlSize;
};

/** ui-sdk's checkbox group with a typed `size`. `T` is inferred as in ui-sdk. */
export function CheckboxGroup<T extends string = string>({ size, ...props }: CheckboxGroupProps<T>) {
  return <SdkCheckboxGroup<T> {...lookAttrs({ size })} {...props} />;
}
