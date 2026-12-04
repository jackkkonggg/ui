import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "../ui/combobox";

const genres = [
  "Action",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Thriller",
];

function GenreCombobox({ size, defaultValue }: { size?: "sm"; defaultValue?: string }) {
  return (
    <Combobox defaultValue={defaultValue}>
      <div data-slot="stack" style={{ width: "min(18rem, 100%)" }}>
        <ComboboxLabel>{size ? "Genre (small)" : "Genre"}</ComboboxLabel>
        <div data-slot="row" style={{ flexWrap: "nowrap", gap: 0 }}>
          <ComboboxInput placeholder="Search genres" size={size} />
          {size ? <ComboboxClear aria-label="Clear genre" /> : null}
          <ComboboxTrigger aria-label="Show genres" />
        </div>
      </div>
      <ComboboxContent size={size}>
        <ComboboxEmpty>No genres match.</ComboboxEmpty>
        <ComboboxList>
          {genres.map((genre) => (
            <ComboboxItem key={genre} value={genre} label={genre}>
              {genre}
              <ComboboxItemIndicator keepMounted />
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export default function ComboboxDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(18rem, 100%)" }}>
      <GenreCombobox />
      <GenreCombobox size="sm" defaultValue="Drama" />
    </div>
  );
}
