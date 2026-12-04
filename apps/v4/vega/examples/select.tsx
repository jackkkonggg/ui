import { X } from "@phosphor-icons/react/dist/ssr/X";
import { Field, FieldLabel } from "../ui/field";
import {
  Select,
  SelectClear,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIndicator,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type ListData,
} from "../ui/select";

const automatic = [{ value: "auto", label: "Auto (recommended)" }];

const fixed = [
  { value: "2160p", label: "4K Ultra HD" },
  { value: "1080p", label: "1080p" },
  { value: "720p", label: "720p" },
  { value: "480p", label: "480p", disabled: true },
];

const items: ListData = [...automatic, { type: "separator" }, { type: "group", label: "Fixed", items: fixed }];

function QualityContent({ size }: { size?: "sm" }) {
  return (
    <SelectContent size={size}>
      {automatic.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
          <SelectItemIndicator keepMounted />
        </SelectItem>
      ))}
      <SelectSeparator />
      <SelectGroup>
        <SelectGroupLabel>Fixed</SelectGroupLabel>
        {fixed.map((option) => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
            <SelectItemIndicator keepMounted />
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  );
}

export default function SelectDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(18rem, 100%)" }}>
      <Field>
        <FieldLabel>Streaming quality</FieldLabel>
        <Select items={items} defaultValue="auto">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <QualityContent />
        </Select>
      </Field>
      <Select items={items} defaultValue="1080p" placeholder="Any quality">
        <div data-slot="row">
          <SelectTrigger size="sm" aria-label="Download quality">
            <SelectValue />
          </SelectTrigger>
          <SelectClear aria-label="Clear download quality">
            <X aria-hidden="true" />
          </SelectClear>
        </div>
        <QualityContent size="sm" />
      </Select>
    </div>
  );
}
