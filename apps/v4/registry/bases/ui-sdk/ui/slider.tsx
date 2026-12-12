"use client"

import * as React from "react"
import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"
import { cn } from "cn"

function Slider({
  className,
  thumbLabels,
  ...props
}: React.ComponentProps<typeof SliderRoot> & {
  thumbLabels?: readonly string[]
}) {
  return (
    <SliderRoot
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      thumbAlignment="edge"
      {...props}
    >
      <SliderControl className="cn-slider relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col">
        {({ value }) => (
          <>
            <SliderTrack className="cn-slider-track relative grow overflow-hidden select-none">
              <SliderIndicator className="cn-slider-range select-none data-horizontal:h-full data-vertical:w-full" />
            </SliderTrack>
            {(Array.isArray(value) ? value : [value]).map((_, index) => (
              <SliderThumb
                key={index}
                index={index}
                aria-label={thumbLabels?.[index] ?? props["aria-label"]}
                aria-labelledby={
                  thumbLabels?.[index] ? undefined : props["aria-labelledby"]
                }
                className="cn-slider-thumb block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50"
              />
            ))}
          </>
        )}
      </SliderControl>
    </SliderRoot>
  )
}

export { Slider }
