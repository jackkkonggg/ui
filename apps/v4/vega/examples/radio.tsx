import { Field, FieldLabel } from "../ui/field";
import { Radio, RadioCard, RadioGroup, RadioIndicator } from "../ui/radio";

const qualities = [
  { value: "auto", label: "Auto" },
  { value: "high", label: "High · 4K HDR" },
  { value: "standard", label: "Standard · 1080p" },
  { value: "saver", label: "Data saver · 480p" },
];

const sizes = ["sm", "md", "lg"] as const;

export default function RadioDemo() {
  return (
    <div data-slot="stack">
      <Field>
        <FieldLabel>Streaming quality</FieldLabel>
        <RadioGroup defaultValue="auto">
          {qualities.map((quality) => (
            <label data-slot="label" key={quality.value}>
              <Radio value={quality.value}>
                <RadioIndicator />
              </Radio>
              {quality.label}
            </label>
          ))}
        </RadioGroup>
      </Field>
      <Field>
        <FieldLabel>Sizes</FieldLabel>
        <RadioGroup defaultValue="md">
          {sizes.map((size) => (
            <label data-slot="label" key={size}>
              <Radio value={size} size={size}>
                <RadioIndicator />
              </Radio>
              Radio ({size})
            </label>
          ))}
        </RadioGroup>
      </Field>
      <Field>
        <FieldLabel>Download quality</FieldLabel>
        <RadioGroup defaultValue="standard">
          <RadioCard value="standard" label="Standard" description="Saves space on this device." />
          <RadioCard value="high" label="High" description="Keeps more detail for offline viewing." />
          <RadioCard value="ultra" label="Ultra HD" description="Unavailable on this device." disabled />
        </RadioGroup>
      </Field>
    </div>
  );
}
