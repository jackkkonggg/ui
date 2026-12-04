import { OTPInput as SdkOTPInput } from "@ui-sdk/react/otp-input";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize } from "./variants";

export type OTPInputProps = ComponentProps<typeof SdkOTPInput> & {
  /** Default "md": 44px slots. "sm" is 36px and "lg" 52px, on the OTP input's own scale (`--vega-otp-{sm,md,lg}-size`). */
  size?: ControlSize;
};

/** ui-sdk's OTPInput, with a typed `size` that writes `data-size` on the root. */
export function OTPInput({ size, ...props }: OTPInputProps) {
  return <SdkOTPInput {...lookAttrs({ size })} {...props} />;
}
