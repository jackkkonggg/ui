import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { Input, InputClear, InputGroup } from "../ui/input";

export default function InputDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(22rem, 100%)" }}>
      <Field name="search">
        <FieldLabel>Search</FieldLabel>
        <InputGroup>
          <MagnifyingGlass aria-hidden="true" />
          <Input type="search" placeholder="Titles, people, genres" defaultValue="Dune" />
          <InputClear aria-label="Clear search">
            <X aria-hidden="true" />
          </InputClear>
        </InputGroup>
      </Field>
      <Field name="nickname">
        <FieldLabel>Profile nickname</FieldLabel>
        <Input placeholder="Ada" />
        <FieldDescription>Shown on shared watchlists.</FieldDescription>
      </Field>
      <div data-slot="row">
        <InputGroup size="sm" style={{ flex: "1 1 0" }}>
          <MagnifyingGlass aria-hidden="true" />
          <Input type="search" aria-label="Filter" placeholder="Filter" defaultValue="4K" />
          <InputClear aria-label="Clear filter">
            <X aria-hidden="true" />
          </InputClear>
        </InputGroup>
        <Input size="sm" aria-label="Region" placeholder="Region" style={{ flex: "1 1 0", minWidth: 0 }} />
      </div>
      <Field name="plan" disabled>
        <FieldLabel>Plan</FieldLabel>
        <Input defaultValue="Premium 4K" />
      </Field>
    </div>
  );
}
