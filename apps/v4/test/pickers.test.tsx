import { autocomplete } from "@ui-sdk/core/autocomplete";
import { combobox } from "@ui-sdk/core/combobox";
import { listbox } from "@ui-sdk/core/listbox";
import { select } from "@ui-sdk/core/select";
import { checkServer } from "@ui-sdk/core/testing";
import * as sdkAutocomplete from "@ui-sdk/react/autocomplete";
import * as sdkCombobox from "@ui-sdk/react/combobox";
import * as sdkListbox from "@ui-sdk/react/listbox";
import * as sdkSelect from "@ui-sdk/react/select";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import * as autocompleteEntry from "../vega/ui/autocomplete";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "../vega/ui/autocomplete";
import * as comboboxEntry from "../vega/ui/combobox";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../vega/ui/combobox";
import * as listboxEntry from "../vega/ui/listbox";
import { Listbox, ListboxItem } from "../vega/ui/listbox";
import * as selectEntry from "../vega/ui/select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../vega/ui/select";

const look = ["data-size", "data-variant", "data-icon-only"];

function expectBare(el: Element | null) {
  expect(el).not.toBeNull();
  for (const name of look) expect(el!.hasAttribute(name)).toBe(false);
}

function slot(name: string) {
  return document.querySelector(`[data-slot="${name}"]`);
}

/** Every allowed size writes its attribute, and a raw data-size beats the prop. */
function checkSizes(slotName: string, sizes: readonly string[], view: (size?: string, raw?: string) => ReactElement) {
  const bare = render(view());
  expectBare(slot(slotName));
  bare.unmount();

  for (const size of sizes) {
    const sized = render(view(size));
    expect(slot(slotName)?.getAttribute("data-size")).toBe(size);
    sized.unmount();
  }

  const raw = render(view("md", "sm"));
  expect(slot(slotName)?.getAttribute("data-size")).toBe("sm");
  raw.unmount();

  expect(renderToString(view())).not.toMatch(/data-size/);
  for (const size of sizes) expect(renderToString(view(size))).toContain(`data-size="${size}"`);
  expect(renderToString(view("md", "sm"))).toContain('data-size="sm"');
}

/** The entry's named part is Vega's wrapper; everything else is ui-sdk's, unchanged. */
function checkEntry(entry: Record<string, unknown>, sdk: Record<string, unknown>, wrapped: string[]) {
  for (const name of wrapped) {
    expect(typeof entry[name]).toBe("function");
    expect(entry[name]).not.toBe(sdk[name]);
  }
  for (const name of Object.keys(sdk)) {
    if (!wrapped.includes(name)) expect(entry[name], name).toBe(sdk[name]);
  }
}

const controlSizes = ["sm", "md", "lg"] as const;
const densities = ["sm", "md"] as const;

describe("SelectTrigger and SelectContent", () => {
  function view(part: "trigger" | "content", size?: string, raw?: string) {
    const attrs = { size: size as "sm", ...(raw ? { "data-size": raw } : {}) };
    return (
      <Select defaultValue="a" defaultOpen={part === "content"}>
        {part === "trigger" ? (
          <SelectTrigger aria-label="Quality" {...attrs}>
            <SelectValue />
          </SelectTrigger>
        ) : (
          <SelectTrigger aria-label="Quality">
            <SelectValue />
          </SelectTrigger>
        )}
        <SelectContent {...(part === "content" ? attrs : {})}>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
  }

  test("the trigger writes its size", () => checkSizes("select-trigger", controlSizes, (size, raw) => view("trigger", size, raw)));
  test("the content writes its row density", () => checkSizes("select-content", densities, (size, raw) => view("content", size, raw)));

  test("the trigger still opens the list", () => {
    render(
      <Select defaultValue="a">
        <SelectTrigger size="lg" aria-label="Quality">
          <SelectValue />
        </SelectTrigger>
        <SelectContent size="sm">
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole("combobox", { name: "Quality" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(slot("select-content")?.getAttribute("data-size")).toBe("sm");
  });

  test("the core primitive keeps the author's attributes", () => {
    const html = checkServer(select, { defaultOpen: true }, `<root><trigger data-size="lg"></trigger><content data-size="sm"></content></root>`);
    expect(html).toMatch(/<button data-size="lg" data-slot="select-trigger"/);
    expect(html).toMatch(/<div data-size="sm" data-slot="select-content"/);
  });

  test("the entry wraps only the root, the trigger and the content", () => {
    checkEntry(selectEntry, sdkSelect, ["Select", "SelectTrigger", "SelectContent"]);
  });
});

describe("ComboboxInput, ComboboxChips and ComboboxContent", () => {
  test("the input writes its size", () =>
    checkSizes("combobox-input", controlSizes, (size, raw) => (
      <Combobox>
        <ComboboxInput aria-label="Genre" size={size as "sm"} {...(raw ? { "data-size": raw } : {})} />
      </Combobox>
    )));

  test("the chips write their size", () =>
    checkSizes("combobox-chips", controlSizes, (size, raw) => (
      <Combobox multiple>
        <ComboboxChips size={size as "sm"} {...(raw ? { "data-size": raw } : {})}>
          <ComboboxInput aria-label="Genres" />
        </ComboboxChips>
      </Combobox>
    )));

  test("the content writes its row density", () =>
    checkSizes("combobox-content", densities, (size, raw) => (
      <Combobox defaultOpen>
        <ComboboxInput aria-label="Genre" />
        <ComboboxContent size={size as "sm"} {...(raw ? { "data-size": raw } : {})}>
          <ComboboxList>
            <ComboboxItem value="a">A</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    )));

  test("htmlSize is the native size, beside data-size", () => {
    render(
      <Combobox>
        <ComboboxInput aria-label="Genre" size="sm" htmlSize={12} />
      </Combobox>,
    );
    const input = screen.getByRole("combobox", { name: "Genre" });
    expect(input.getAttribute("size")).toBe("12");
    expect(input.getAttribute("data-size")).toBe("sm");
  });

  test("typing still filters and opens the list", () => {
    render(
      <Combobox multiple>
        <ComboboxChips size="sm">
          <ComboboxInput aria-label="Genres" size="sm" />
        </ComboboxChips>
        <ComboboxContent size="sm">
          <ComboboxList>
            <ComboboxItem value="Drama">Drama</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    const input = screen.getByRole("combobox", { name: "Genres" }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Dr" } });
    expect(input.value).toBe("Dr");
    expect(input.getAttribute("aria-expanded")).toBe("true");
  });

  test("the core primitive keeps the author's attributes", () => {
    const html = checkServer(combobox, { defaultOpen: true }, `<root><input data-size="lg"><trigger></trigger><content data-size="sm"></content></root>`);
    expect(html).toMatch(/<input data-size="lg" data-slot="combobox-input"/);
    expect(html).toMatch(/<div data-size="sm" data-slot="combobox-content"/);
  });

  test("core's base primitive leaves chips unrendered, keeping the author's size", () => {
    // Chips are a feature the React parts register; the bare primitive passes the element through.
    const html = checkServer(combobox, { multiple: true }, `<root><chips data-size="sm"><input></chips></root>`);
    expect(html).toContain('<chips data-size="sm">');
  });

  test("the entry wraps only the root, the input, the chips and the content", () => {
    checkEntry(comboboxEntry, sdkCombobox, ["Combobox", "ComboboxInput", "ComboboxChips", "ComboboxContent"]);
  });
});

describe("AutocompleteInput and AutocompleteContent", () => {
  test("the input writes its size", () =>
    checkSizes("autocomplete-input", controlSizes, (size, raw) => (
      <Autocomplete>
        <AutocompleteInput aria-label="Title" size={size as "sm"} {...(raw ? { "data-size": raw } : {})} />
      </Autocomplete>
    )));

  test("the content writes its row density", () =>
    checkSizes("autocomplete-content", densities, (size, raw) => (
      <Autocomplete defaultOpen>
        <AutocompleteInput aria-label="Title" />
        <AutocompleteContent size={size as "sm"} {...(raw ? { "data-size": raw } : {})}>
          <AutocompleteList>
            <AutocompleteItem value="Dune">Dune</AutocompleteItem>
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    )));

  test("htmlSize is the native size, and typing still updates the value", () => {
    render(
      <Autocomplete>
        <AutocompleteInput aria-label="Title" size="lg" htmlSize={20} />
      </Autocomplete>,
    );
    const input = screen.getByRole("combobox", { name: "Title" }) as HTMLInputElement;
    expect(input.getAttribute("size")).toBe("20");
    expect(input.getAttribute("data-size")).toBe("lg");
    fireEvent.change(input, { target: { value: "Du" } });
    expect(input.value).toBe("Du");
  });

  test("the core primitive keeps the author's attributes", () => {
    const html = checkServer(autocomplete, { defaultOpen: true }, `<input data-size="lg"><content data-size="sm"></content>`);
    expect(html).toMatch(/data-size="lg" data-slot="autocomplete-input"/);
    expect(html).toMatch(/<div data-size="sm" data-slot="autocomplete-content"/);
  });

  test("the entry wraps only the root, the input and the content", () => {
    checkEntry(autocompleteEntry, sdkAutocomplete, ["Autocomplete", "AutocompleteInput", "AutocompleteContent"]);
  });
});

describe("Listbox", () => {
  test("writes its row density", () =>
    checkSizes("listbox", densities, (size, raw) => (
      <Listbox aria-label="Language" size={size as "sm"} {...(raw ? { "data-size": raw } : {})}>
        <ListboxItem value="en">English</ListboxItem>
      </Listbox>
    )));

  test("pressing an item still selects it", () => {
    render(
      <Listbox aria-label="Language" size="sm" multiple defaultValue={["en"]}>
        <ListboxItem value="en">English</ListboxItem>
        <ListboxItem value="ja">Japanese</ListboxItem>
      </Listbox>,
    );
    const ja = screen.getByRole("option", { name: "Japanese" });
    expect(ja.getAttribute("aria-selected")).toBe("false");
    fireEvent.click(ja);
    expect(ja.getAttribute("aria-selected")).toBe("true");
  });

  test("the core primitive keeps the author's attributes", () => {
    expect(checkServer(listbox, {}, `<root data-size="sm"></root>`)).toMatch(/<div data-size="sm" data-slot="listbox"/);
  });

  test("the entry wraps only the root", () => {
    checkEntry(listboxEntry, sdkListbox, ["Listbox"]);
  });
});

describe("types", () => {
  test("sizes narrow to each part's scale, and generics still infer", () => {
    const valid = [
      <SelectTrigger key="1" size="lg" />,
      <SelectContent key="2" size="sm" />,
      <ComboboxInput key="3" size="sm" htmlSize={12} />,
      <ComboboxChips key="4" size="lg" />,
      <ComboboxContent key="5" size="md" />,
      <AutocompleteInput key="6" size="lg" htmlSize={8} />,
      <AutocompleteContent key="7" size="sm" />,
      <Listbox key="8" size="sm" />,
      <Listbox key="9" defaultValue={2} onValueChange={(value) => { const n: number | null = value; return n; }} />,
      <Listbox key="10" multiple defaultValue={["a" as const]} onValueChange={(value) => { const list: "a"[] = value; return list; }} />,
    ];
    const invalid = [
      // @ts-expect-error not a step
      <SelectTrigger key="1" size="xl" />,
      // @ts-expect-error option lists are sm or md
      <SelectContent key="2" size="lg" />,
      // @ts-expect-error the native size is htmlSize
      <ComboboxInput key="3" size={12} />,
      // @ts-expect-error not a step
      <ComboboxChips key="4" size="xs" />,
      // @ts-expect-error option lists are sm or md
      <ComboboxContent key="5" size="lg" />,
      // @ts-expect-error the native size is htmlSize
      <AutocompleteInput key="6" size={12} />,
      // @ts-expect-error option lists are sm or md
      <AutocompleteContent key="7" size="lg" />,
      // @ts-expect-error option lists are sm or md
      <Listbox key="8" size="lg" />,
      // @ts-expect-error a multiple listbox's value is a list
      <Listbox key="9" multiple onValueChange={(value) => { const one: string | null = value; return one; }} />,
    ];
    const sdkProps = {
      selectTrigger: {} as sdkSelect.SelectTriggerProps,
      selectContent: { alignItemWithTrigger: true } as sdkSelect.SelectContentProps,
      comboboxContent: {} as sdkCombobox.ComboboxContentProps,
      autocompleteContent: {} as sdkAutocomplete.AutocompleteContentProps,
    };
    const ours: [
      selectEntry.SelectTriggerProps,
      selectEntry.SelectContentProps,
      comboboxEntry.ComboboxContentProps,
      autocompleteEntry.AutocompleteContentProps,
    ] = [sdkProps.selectTrigger, sdkProps.selectContent, sdkProps.comboboxContent, sdkProps.autocompleteContent];
    expect([valid.length, invalid.length, ours.length]).toEqual([10, 9, 4]);
  });
});
