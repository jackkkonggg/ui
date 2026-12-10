import { Slider } from "@/styles/ui-sdk-vega/ui/slider"

export function SliderMultiple() {
  return (
    <Slider
      thumbLabels={["Low", "Mid", "High"]}
      defaultValue={[10, 20, 70]}
      max={100}
      step={10}
      className="mx-auto w-full max-w-xs"
    />
  )
}
