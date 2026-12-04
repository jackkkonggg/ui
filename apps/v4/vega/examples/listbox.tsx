import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { Listbox, ListboxItem, ListboxItemIndicator } from "../ui/listbox";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "ja", label: "Japanese" },
  { value: "es", label: "Spanish" },
  { value: "ko", label: "Korean" },
];

export default function ListboxDemo() {
  return (
    <Field style={{ width: "min(18rem, 100%)" }}>
      <FieldLabel>Subtitle languages</FieldLabel>
      <Listbox multiple defaultValue={["en", "ja"]}>
        {languages.map((language) => (
          <ListboxItem key={language.value} value={language.value}>
            {language.label}
            <ListboxItemIndicator keepMounted />
          </ListboxItem>
        ))}
      </Listbox>
      <FieldDescription>Shown first in the player&apos;s subtitle menu.</FieldDescription>
    </Field>
  );
}
