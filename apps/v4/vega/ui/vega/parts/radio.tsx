import { Radio as SdkRadio, RadioGroup as SdkRadioGroup } from "@ui-sdk/react/radio";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type RadioProps = ComponentProps<typeof SdkRadio> & {
  /** The circle: 16, 18 (default "md") or 20px, on the radio's own scale. */
  size?: ControlSize;
};

/** ui-sdk's radio with a typed `size`. */
export function Radio({ size, ...props }: RadioProps) {
  return <SdkRadio {...lookAttrs({ size })} {...props} />;
}

export type RadioGroupProps<T extends string = string> = ComponentProps<typeof SdkRadioGroup<T>> & {
  /** Sizes every radio inside that has no `size` of its own. */
  size?: ControlSize;
};

/** ui-sdk's radio group with a typed `size`. `T` is inferred as in ui-sdk. */
export function RadioGroup<T extends string = string>({ size, ...props }: RadioGroupProps<T>) {
  return <SdkRadioGroup<T> {...lookAttrs({ size })} {...props} />;
}
