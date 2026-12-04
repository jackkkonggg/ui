"use client";

import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { SlidersHorizontal } from "@phosphor-icons/react/dist/ssr/SlidersHorizontal";
import { Field, FieldLabel } from "./field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "./number-input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover";
import { useRadiusPreference } from "./radius-preference";

export function AppearanceControl() {
  const { radius, setRadius } = useRadiusPreference();

  return (
    <Popover>
      <PopoverTrigger
        style={{ flexShrink: 0 }}
        variant="ghost"
        size="lg"
        iconOnly
        aria-label="Appearance"
        title="Appearance"
      >
        <SlidersHorizontal aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8}>
        <PopoverTitle>Appearance</PopoverTitle>
        <Field>
          <FieldLabel>Border radius (px)</FieldLabel>
          <NumberInput
            min={0}
            step={1}
            value={radius}
            onValueChange={setRadius}
          >
            <NumberInputGroup>
              <NumberInputDecrement aria-label="Decrease border radius">
                <Minus aria-hidden="true" />
              </NumberInputDecrement>
              <NumberInputControl placeholder="0" />
              <NumberInputIncrement aria-label="Increase border radius">
                <Plus aria-hidden="true" />
              </NumberInputIncrement>
            </NumberInputGroup>
          </NumberInput>
        </Field>
      </PopoverContent>
    </Popover>
  );
}
