"use client";

import { DateInput } from "../ui/date-input";
import { Field, FieldDescription, FieldLabel } from "../ui/field";

export default function DateInputDemo() {
  return (
    <div data-slot="stack">
      <Field>
        <FieldLabel>Premiere date</FieldLabel>
        <DateInput locale="en-GB" defaultValue="2026-10-16" />
      </Field>
      <Field>
        <FieldLabel>Rent until</FieldLabel>
        <DateInput locale="en-GB" min="2026-11-15" max="2026-12-15" defaultValue="2026-12-24" />
        <FieldDescription>Rentals last up to 30 days.</FieldDescription>
      </Field>
    </div>
  );
}
