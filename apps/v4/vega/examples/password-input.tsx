"use client";

import { Eye } from "@phosphor-icons/react/dist/ssr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/ssr/EyeSlash";
import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "../ui/password-input";
import { SwapIcon } from "../ui/swap-icon";

export default function PasswordInputDemo() {
  return (
    <Field name="password" style={{ width: "min(22rem, 100%)" }}>
      <FieldLabel>Account password</FieldLabel>
      <PasswordInput>
        <PasswordInputControl />
        <PasswordInputToggle aria-label="Show password">
          {(state) => <SwapIcon active={state.visible} icon={<Eye />} activeIcon={<EyeSlash />} />}
        </PasswordInputToggle>
      </PasswordInput>
      <FieldDescription>Needed to change your plan or profiles.</FieldDescription>
    </Field>
  );
}
