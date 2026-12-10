import { Slider } from "@/styles/ui-sdk-vega/ui/slider"

export function SliderDisabled() {
  return (
    <Slider
      aria-label="Value"
      defaultValue={[50]}
      max={100}
      step={1}
      disabled
      className="mx-auto w-full max-w-xs"
    />
  )
}
