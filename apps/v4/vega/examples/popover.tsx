import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../ui/popover";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger>Share</PopoverTrigger>
      <PopoverContent sideOffset={8}>
        <PopoverTitle>Share Arrival</PopoverTitle>
        <PopoverDescription>Anyone with the link can open this title.</PopoverDescription>
        <Field>
          <FieldLabel>Link</FieldLabel>
          <Input readOnly defaultValue="vega.tv/t/arrival-2016" />
        </Field>
        <div data-slot="row">
          <PopoverClose variant="solid">Copy link</PopoverClose>
          <PopoverClose variant="ghost">Cancel</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
