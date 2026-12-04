import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot } from "../ui/otp-input";

export default function OtpInputDemo() {
  return (
    <Field>
      <FieldLabel>TV sign-in code</FieldLabel>
      <OTPInput maxLength={6}>
        <OTPInputGroup>
          <OTPInputSlot index={0} />
          <OTPInputSlot index={1} />
          <OTPInputSlot index={2} />
        </OTPInputGroup>
        <OTPInputSeparator>
          <Minus aria-hidden="true" />
        </OTPInputSeparator>
        <OTPInputGroup>
          <OTPInputSlot index={3} />
          <OTPInputSlot index={4} />
          <OTPInputSlot index={5} />
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription>Enter the code shown on your TV.</FieldDescription>
    </Field>
  );
}
