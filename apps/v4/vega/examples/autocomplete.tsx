import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
} from "../ui/autocomplete";

const titles = [
  "Arrival",
  "Annihilation",
  "Blade Runner 2049",
  "Children of Men",
  "Dune",
  "Ex Machina",
  "Her",
  "Interstellar",
  "Moon",
  "Sicario",
  "The Prestige",
  "Under the Skin",
];

export default function AutocompleteDemo() {
  return (
    <Autocomplete>
      <div data-slot="stack" style={{ width: "min(18rem, 100%)" }}>
        <AutocompleteLabel>Search titles</AutocompleteLabel>
        <AutocompleteInput placeholder="e.g. Arrival" />
      </div>
      <AutocompleteContent>
        <AutocompleteEmpty>No titles found.</AutocompleteEmpty>
        <AutocompleteList>
          {titles.map((title) => (
            <AutocompleteItem key={title} value={title}>
              {title}
            </AutocompleteItem>
          ))}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}
