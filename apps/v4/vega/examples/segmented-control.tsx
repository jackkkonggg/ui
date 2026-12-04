import { Field, FieldLabel } from "../ui/field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "../ui/segmented-control";

export default function SegmentedControlDemo() {
  return (
    <div data-slot="stack">
      <Field>
        <FieldLabel>Browse</FieldLabel>
        <SegmentedControl defaultValue="series">
          <SegmentedControlIndicator />
          <SegmentedControlItem value="films">Films</SegmentedControlItem>
          <SegmentedControlItem value="series">Series</SegmentedControlItem>
          <SegmentedControlItem value="documentaries">Documentaries</SegmentedControlItem>
          <SegmentedControlItem value="live">Live</SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <Field>
        <FieldLabel>Quality</FieldLabel>
        <SegmentedControl size="sm" defaultValue="all" style={{ alignSelf: "flex-start" }}>
          <SegmentedControlIndicator />
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          <SegmentedControlItem value="hd">HD</SegmentedControlItem>
          <SegmentedControlItem value="4k">4K</SegmentedControlItem>
          <SegmentedControlItem value="hdr">HDR</SegmentedControlItem>
        </SegmentedControl>
      </Field>
    </div>
  );
}
