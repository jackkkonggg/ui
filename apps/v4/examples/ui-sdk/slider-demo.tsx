import { Slider } from "@/styles/ui-sdk-vega/ui/slider"

export function SliderDemo() {
  return (
    <Slider
      aria-label="Value"
      defaultValue={[75]}
      max={100}
      step={1}
      className="mx-auto w-full max-w-xs"
    />
  )
}
