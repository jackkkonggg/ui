import { ArrowsHorizontal } from "@phosphor-icons/react/dist/ssr/ArrowsHorizontal";
import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { Field, FieldDescription, FieldLabel } from "../ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "../ui/number-input";

export default function NumberInputDemo() {
  return (
    <Field>
      <NumberInput defaultValue={2} min={1} max={4}>
        <NumberInputScrubArea pixelsPerStep={8}>
          <FieldLabel>Screens at once</FieldLabel>
          <NumberInputScrubAreaCursor>
            <ArrowsHorizontal aria-hidden="true" />
          </NumberInputScrubAreaCursor>
        </NumberInputScrubArea>
        <NumberInputGroup>
          <NumberInputDecrement aria-label="Fewer screens">
            <Minus aria-hidden="true" />
          </NumberInputDecrement>
          <NumberInputControl />
          <NumberInputIncrement aria-label="More screens">
            <Plus aria-hidden="true" />
          </NumberInputIncrement>
        </NumberInputGroup>
      </NumberInput>
      <FieldDescription>Drag the label or use the arrow keys. Up to 4 on Premium.</FieldDescription>
    </Field>
  );
}
