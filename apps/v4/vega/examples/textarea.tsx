"use client";

import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { useState } from "react";

export default function TextareaDemo() {
  const [review, setReview] = useState("");

  return (
    <Field name="review" style={{ width: "min(24rem, 100%)" }}>
      <FieldLabel>Your review</FieldLabel>
      <Textarea
        autoResize
        maxLength={280}
        placeholder="What did you think of the finale?"
        value={review}
        onValueChange={(value) => setReview(value)}
      />
      <FieldDescription>{review.length} / 280</FieldDescription>
    </Field>
  );
}
