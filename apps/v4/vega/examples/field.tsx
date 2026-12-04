"use client";

import { Button } from "../ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

export default function FieldDemo() {
  return (
    <form data-slot="stack" style={{ width: "min(22rem, 100%)" }} onSubmit={(event) => event.preventDefault()}>
      <Field name="party">
        <FieldLabel>Watch party name</FieldLabel>
        <Input required placeholder="Friday night" />
        <FieldDescription>Friends see this when they join.</FieldDescription>
        <FieldError match="valueMissing">Give the party a name.</FieldError>
      </Field>
      <Field name="email">
        <FieldLabel>Invite by email</FieldLabel>
        <Input type="email" placeholder="ada@example.com" />
        <FieldError match="typeMismatch">Enter an email address like ada@example.com.</FieldError>
      </Field>
      <div data-slot="row">
        <Button type="submit" variant="solid">
          Create party
        </Button>
      </div>
    </form>
  );
}
