"use client";

import "./vega/foundation.css";
import "./vega/recipes/slider.css";
import type { ComponentProps } from "react";
import { Slider as SliderRoot, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";

export * from "@ui-sdk/react/slider";

// Adapted from shadcn/ui's ui-sdk Slider at 70f5a2d. Explicit children retain Vega's compound API.
export function Slider<Value extends number | number[] = number | number[]>({
  children, ...props
}: ComponentProps<typeof SliderRoot<Value>>) {
  const value = props.value ?? props.defaultValue;
  const count = Array.isArray(value) ? value.length : 1;
  return (
    <SliderRoot<Value> {...props}>
      {children === undefined ? (
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            {Array.from({ length: count }, (_, index) => (
              <SliderThumb key={index} index={index} aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"]} />
            ))}
          </SliderTrack>
        </SliderControl>
      ) : children}
    </SliderRoot>
  );
}
