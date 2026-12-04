"use client";

import { Star } from "@phosphor-icons/react/dist/ssr/Star";
import { Field, FieldLabel } from "../ui/field";
import { Rating, RatingItem } from "../ui/rating";

export default function RatingDemo() {
  return (
    <div data-slot="stack" style={{ gap: "1.5rem" }}>
      <Field>
        <FieldLabel>Your rating</FieldLabel>
        <Rating defaultValue={4}>
          <RatingItem>
            <Star aria-hidden="true" />
          </RatingItem>
        </Rating>
      </Field>
      <div data-slot="row">
        <Rating value={4.3} readOnly getValueLabel={(value, max) => `Average ${value} out of ${max}`}>
          <RatingItem>
            <Star aria-hidden="true" />
          </RatingItem>
        </Rating>
        <span className="type-caption">4.3 from 12,408 ratings</span>
      </div>
    </div>
  );
}
