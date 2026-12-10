import { Slider } from "@/styles/ui-sdk-vega/ui/slider"

export function SliderRange() {
  return (
    <Slider
      thumbLabels={["Minimum value", "Maximum value"]}
      defaultValue={[25, 50]}
      max={100}
      step={5}
      className="mx-auto w-full max-w-xs"
    />
  )
}
