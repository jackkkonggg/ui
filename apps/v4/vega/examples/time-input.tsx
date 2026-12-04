"use client";

import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { TimeInput } from "../ui/time-input";

export default function TimeInputDemo() {
  return (
    <div data-slot="stack">
      <Field>
        <FieldLabel>Watch party starts</FieldLabel>
        <TimeInput hourCycle={24} defaultValue="20:30" />
      </Field>
      <Field>
        <FieldLabel>Sleep timer</FieldLabel>
        <TimeInput hourCycle={12} />
        <FieldDescription>Playback pauses at this time.</FieldDescription>
      </Field>
    </div>
  );
}
