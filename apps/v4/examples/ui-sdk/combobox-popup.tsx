"use client"

import { useState } from "react"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/styles/ui-sdk-vega/ui/combobox"

const countries = [
  {
    code: "ar",
    value: "argentina",
    label: "Argentina",
    continent: "South America",
  },
  { code: "au", value: "australia", label: "Australia", continent: "Oceania" },
  { code: "br", value: "brazil", label: "Brazil", continent: "South America" },
  { code: "ca", value: "canada", label: "Canada", continent: "North America" },
  { code: "cn", value: "china", label: "China", continent: "Asia" },
  {
    code: "co",
    value: "colombia",
    label: "Colombia",
    continent: "South America",
  },
  { code: "eg", value: "egypt", label: "Egypt", continent: "Africa" },
  { code: "fr", value: "france", label: "France", continent: "Europe" },
  { code: "de", value: "germany", label: "Germany", continent: "Europe" },
  { code: "it", value: "italy", label: "Italy", continent: "Europe" },
  { code: "jp", value: "japan", label: "Japan", continent: "Asia" },
  { code: "ke", value: "kenya", label: "Kenya", continent: "Africa" },
  { code: "mx", value: "mexico", label: "Mexico", continent: "North America" },
  {
    code: "nz",
    value: "new-zealand",
    label: "New Zealand",
    continent: "Oceania",
  },
  { code: "ng", value: "nigeria", label: "Nigeria", continent: "Africa" },
  {
    code: "za",
    value: "south-africa",
    label: "South Africa",
    continent: "Africa",
  },
  { code: "kr", value: "south-korea", label: "South Korea", continent: "Asia" },
  {
    code: "gb",
    value: "united-kingdom",
    label: "United Kingdom",
    continent: "Europe",
  },
  {
    code: "us",
    value: "united-states",
    label: "United States",
    continent: "North America",
  },
]

export function ComboboxPopup() {
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  const [query, setQuery] = useState("")

  return (
    <Combobox
      query={query}
      onQueryChange={setQuery}
      onOpenChange={(open) => open && setQuery("")}
      onOpenChangeComplete={(open) => !open && button?.focus()}
    >
      <ComboboxTrigger
        ref={setButton}
        aria-label="Country"
        render={
          <Button
            variant="outline"
            className="w-full max-w-64 justify-between font-normal"
          />
        }
      >
        <ComboboxValue>
          {(value) =>
            countries.find((country) => country.value === value)?.label ??
            "Select country"
          }
        </ComboboxValue>
      </ComboboxTrigger>
      <ComboboxContent anchor={button}>
        <ComboboxInput
          autoFocus
          aria-label="Search countries"
          showTrigger={false}
          placeholder="Search"
        />
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {countries.map((item) => (
            <ComboboxItem key={item.code} value={item.value} label={item.label}>
              {item.label}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
