import { Field, FieldLabel } from "../ui/field";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "../ui/slider";

export default function SliderDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(22rem, 100%)", gap: "1.5rem" }}>
      <Field>
        <Slider defaultValue={0.7} format={{ style: "percent" }} min={0} max={1} step={0.05}>
          <div data-slot="row">
            <FieldLabel>Volume</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Volume" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
      <Field>
        <Slider defaultValue={[1994, 2016]} min={1970} max={2026} format={{ useGrouping: false }}>
          <div data-slot="row">
            <FieldLabel>Release year</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb index={0} aria-label="Earliest year" />
              <SliderThumb index={1} aria-label="Latest year" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
    </div>
  );
}
