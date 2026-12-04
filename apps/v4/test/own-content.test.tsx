import * as sdkAutocomplete from "@ui-sdk/react/autocomplete";
import * as sdkCombobox from "@ui-sdk/react/combobox";
import * as sdkMenu from "@ui-sdk/react/menu";
import * as sdkSelect from "@ui-sdk/react/select";
import type * as sdkAlertDialog from "@ui-sdk/react/alert-dialog";
import type * as sdkDialog from "@ui-sdk/react/dialog";
import type * as sdkDrawer from "@ui-sdk/react/drawer";
import type * as sdkPopover from "@ui-sdk/react/popover";
import type * as sdkTooltip from "@ui-sdk/react/tooltip";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { Autocomplete, AutocompleteContent, AutocompleteInput } from "../vega/ui/autocomplete";
import { Combobox, ComboboxContent, ComboboxInput } from "../vega/ui/combobox";
import type { AlertDialogCloseProps, AlertDialogTriggerProps } from "../vega/ui/alert-dialog";
import type { DatePickerInputProps } from "../vega/ui/date-picker";
import type { DialogCloseProps, DialogTriggerProps } from "../vega/ui/dialog";
import type { DrawerCloseProps, DrawerTriggerProps } from "../vega/ui/drawer";
import type { InputProps } from "../vega/ui/input";
import { Menu, MenuContent, MenuTrigger, type MenuContentProps, type MenuTriggerProps } from "../vega/ui/menu";
import type { PopoverCloseProps, PopoverTriggerProps } from "../vega/ui/popover";
import type { TooltipTriggerProps } from "../vega/ui/tooltip";
import { Select, SelectContent, SelectTrigger } from "../vega/ui/select";

const items = ["Alpha", "Beta"];

function count(html: string, pattern: RegExp) {
  return html.match(pattern)?.length ?? 0;
}

type Case = {
  name: string;
  slot: string;
  option: RegExp;
  vega: (content: "vega" | "nested" | "none") => ReactElement;
  sdk: () => ReactElement;
};

const cases: Case[] = [
  {
    name: "Select",
    slot: "select-content",
    option: /role="option"/g,
    vega: (content) => (
      <Select items={items} defaultOpen>
        <SelectTrigger aria-label="Pick" />
        {content === "vega" && <SelectContent size="sm" />}
        {content === "nested" && (
          <>
            <SelectContent size="sm" />
          </>
        )}
      </Select>
    ),
    sdk: () => (
      <sdkSelect.Select items={items} defaultOpen>
        <sdkSelect.SelectTrigger aria-label="Pick" />
        <sdkSelect.SelectContent />
      </sdkSelect.Select>
    ),
  },
  {
    name: "Combobox",
    slot: "combobox-content",
    option: /role="option"/g,
    vega: (content) => (
      <Combobox items={items} defaultOpen>
        <ComboboxInput aria-label="Pick" />
        {content === "vega" && <ComboboxContent size="sm" />}
        {content === "nested" && (
          <>
            <ComboboxContent size="sm" />
          </>
        )}
      </Combobox>
    ),
    sdk: () => (
      <sdkCombobox.Combobox items={items} defaultOpen>
        <sdkCombobox.ComboboxInput aria-label="Pick" />
        <sdkCombobox.ComboboxContent />
      </sdkCombobox.Combobox>
    ),
  },
  {
    name: "Autocomplete",
    slot: "autocomplete-content",
    option: /role="option"/g,
    vega: (content) => (
      <Autocomplete items={items} defaultOpen>
        <AutocompleteInput aria-label="Pick" />
        {content === "vega" && <AutocompleteContent size="sm" />}
        {content === "nested" && (
          <>
            <AutocompleteContent size="sm" />
          </>
        )}
      </Autocomplete>
    ),
    sdk: () => (
      <sdkAutocomplete.Autocomplete items={items} defaultOpen>
        <sdkAutocomplete.AutocompleteInput aria-label="Pick" />
        <sdkAutocomplete.AutocompleteContent />
      </sdkAutocomplete.Autocomplete>
    ),
  },
  {
    name: "Menu",
    slot: "menu-content",
    option: /role="menuitem"/g,
    vega: (content) => (
      <Menu items={items} defaultOpen>
        <MenuTrigger>Open</MenuTrigger>
        {content === "vega" && <MenuContent size="sm" />}
        {content === "nested" && (
          <>
            <MenuContent size="sm" />
          </>
        )}
      </Menu>
    ),
    sdk: () => (
      <sdkMenu.Menu items={items} defaultOpen>
        <sdkMenu.MenuTrigger>Open</sdkMenu.MenuTrigger>
        <sdkMenu.MenuContent />
      </sdkMenu.Menu>
    ),
  },
];

describe.each(cases)("$name with items and a Vega content", ({ slot, option, vega, sdk }) => {
  const contents = new RegExp(`data-slot="${slot}"`, "g");

  test("server HTML holds one content, as ui-sdk's own content gives", () => {
    const expected = renderToString(sdk());
    for (const content of ["vega", "nested"] as const) {
      const html = renderToString(vega(content));
      expect(count(html, contents)).toBe(1);
      expect(count(html, option)).toBe(count(expected, option));
      expect(html).toMatch(new RegExp(`data-size="sm" data-slot="${slot}"|data-slot="${slot}"[^>]*data-size="sm"`));
    }
  });

  test("without a content, the root still renders its default one", () => {
    const html = renderToString(vega("none"));
    expect(count(html, contents)).toBe(1);
    expect(count(html, option)).toBe(items.length);
  });

  test("mounted, one content", () => {
    const view = render(vega("vega"));
    expect(document.querySelectorAll(`[data-slot="${slot}"]`)).toHaveLength(1);
    expect(document.querySelector(`[data-slot="${slot}"]`)?.getAttribute("data-size")).toBe("sm");
    view.unmount();
  });
});

describe("each wrapped entry's Props type is the wrapper's", () => {
  test("the typed props type-check", () => {
    const props: [
      InputProps,
      DatePickerInputProps,
      MenuTriggerProps,
      MenuContentProps,
      DialogTriggerProps,
      DialogCloseProps,
      AlertDialogTriggerProps,
      AlertDialogCloseProps,
      DrawerTriggerProps,
      DrawerCloseProps,
      PopoverTriggerProps,
      PopoverCloseProps,
      TooltipTriggerProps,
    ] = [
      { size: "sm", htmlSize: 12 },
      { size: "lg", htmlSize: 10 },
      { variant: "ghost", size: "sm", iconOnly: true },
      { size: "sm" },
      { iconOnly: true },
      { variant: "outline" },
      { size: "lg" },
      { variant: "destructive" },
      { variant: "solid" },
      { size: "sm" },
      { variant: "ghost" },
      { iconOnly: true },
      { variant: "solid" },
    ];
    expect(props).toHaveLength(13);
  });

  test("a value of ui-sdk's trigger and content types still assigns", () => {
    const ours: [
      MenuTriggerProps,
      MenuContentProps,
      DialogTriggerProps,
      DialogCloseProps,
      AlertDialogTriggerProps,
      AlertDialogCloseProps,
      DrawerTriggerProps,
      PopoverTriggerProps,
      TooltipTriggerProps,
    ] = [
      {} as sdkMenu.MenuTriggerProps,
      {} as sdkMenu.MenuContentProps,
      {} as sdkDialog.DialogTriggerProps,
      {} as sdkDialog.DialogCloseProps,
      {} as sdkAlertDialog.AlertDialogTriggerProps,
      {} as sdkAlertDialog.AlertDialogCloseProps,
      {} as sdkDrawer.DrawerTriggerProps,
      {} as sdkPopover.PopoverTriggerProps,
      {} as sdkTooltip.TooltipTriggerProps,
    ];
    expect(ours).toHaveLength(9);
  });
});
