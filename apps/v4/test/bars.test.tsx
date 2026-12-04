import { checkServer } from "@ui-sdk/core/testing";
import { menubar } from "@ui-sdk/core/menubar";
import { tabs } from "@ui-sdk/core/tabs";
import { toolbar } from "@ui-sdk/core/toolbar";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu";
import * as sdkMenubar from "@ui-sdk/react/menubar";
import * as sdkTabs from "@ui-sdk/react/tabs";
import { Tabs, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import * as sdkToolbar from "@ui-sdk/react/toolbar";
import { ToolbarButton } from "@ui-sdk/react/toolbar";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import * as menubarEntry from "../vega/ui/menubar";
import * as tabsEntry from "../vega/ui/tabs";
import * as toolbarEntry from "../vega/ui/toolbar";
import { Menubar } from "../vega/ui/vega/parts/menubar";
import { TabsList } from "../vega/ui/vega/parts/tabs";
import { Toolbar } from "../vega/ui/vega/parts/toolbar";
import type { ControlSize } from "../vega/ui/vega/parts/variants";

const sizes: ControlSize[] = ["sm", "md", "lg"];
const look = ["data-size", "data-variant", "data-icon-only"];

function expectNoLook(element: Element) {
  for (const name of look) expect(element.hasAttribute(name)).toBe(false);
}

function TabsApp({ size, raw }: { size?: ControlSize; raw?: string }) {
  return (
    <Tabs defaultValue="a">
      <TabsList aria-label="Sections" size={size} {...(raw ? { "data-size": raw } : {})}>
        <TabsTab value="a">A</TabsTab>
        <TabsTab value="b">B</TabsTab>
      </TabsList>
      <TabsPanel value="a">Panel A</TabsPanel>
      <TabsPanel value="b">Panel B</TabsPanel>
    </Tabs>
  );
}

function ToolbarApp({ size, raw }: { size?: ControlSize; raw?: string }) {
  return (
    <Toolbar aria-label="Format" size={size} {...(raw ? { "data-size": raw } : {})}>
      <ToolbarButton>Bold</ToolbarButton>
      <ToolbarButton>Italic</ToolbarButton>
    </Toolbar>
  );
}

function MenubarApp({ size, raw }: { size?: ControlSize; raw?: string }) {
  return (
    <Menubar aria-label="App" size={size} {...(raw ? { "data-size": raw } : {})}>
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuItem value="new">New</MenuItem>
        </MenuContent>
      </Menu>
    </Menubar>
  );
}

const cases = [
  { name: "TabsList", App: TabsApp, role: "tablist" },
  { name: "Toolbar", App: ToolbarApp, role: "toolbar" },
  { name: "Menubar", App: MenubarApp, role: "menubar" },
] as const;

describe.each(cases)("$name", ({ App, role }) => {
  test("writes no look attribute without props", () => {
    render(<App />);
    expectNoLook(screen.getByRole(role));
  });

  test("writes every size, including the default md", () => {
    for (const size of sizes) {
      const { unmount } = render(<App size={size} />);
      expect(screen.getByRole(role).getAttribute("data-size")).toBe(size);
      unmount();
    }
  });

  test("a raw data-size beats the prop", () => {
    render(<App size="lg" raw="sm" />);
    expect(screen.getByRole(role).getAttribute("data-size")).toBe("sm");
  });

  test("renders on the server with the same attributes", () => {
    expect(renderToString(<App />)).not.toContain("data-size");
    expect(renderToString(<App size="md" />)).toContain('data-size="md"');
    expect(renderToString(<App size="lg" raw="sm" />)).toContain('data-size="sm"');
  });
});

describe("behaviour through the wrappers", () => {
  test("TabsList: clicking a tab shows its panel", async () => {
    render(<TabsApp size="sm" />);
    await act(async () => fireEvent.click(screen.getByRole("tab", { name: "B" })));
    expect(screen.getByRole("tab", { name: "B" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Panel B");
  });

  test("Toolbar: arrow keys rove between items", async () => {
    render(<ToolbarApp size="sm" />);
    const bold = screen.getByRole("button", { name: "Bold" });
    act(() => bold.focus());
    await act(async () => fireEvent.keyDown(bold, { key: "ArrowRight" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Italic" }));
  });

  test("Menubar: clicking a trigger opens its menu", async () => {
    render(<MenubarApp size="lg" />);
    const trigger = screen.getByRole("menuitem", { name: "File" });
    await act(async () => fireEvent.click(trigger));
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("the attribute path without React", () => {
  test("core keeps an author's data-size on the tab list, toolbar and menubar", () => {
    expect(
      checkServer(tabs, { defaultValue: "a" }, `<root><list data-size="sm"><tab value="a">A</tab></list></root>`),
    ).toContain('data-size="sm"');
    expect(checkServer(toolbar, {}, `<root data-size="lg"><button>Bold</button></root>`)).toContain('data-size="lg"');
    expect(checkServer(menubar, {}, `<root data-size="sm"></root>`)).toContain('data-size="sm"');
  });
});

describe("entries", () => {
  test.each([
    ["tabs", tabsEntry, sdkTabs, "TabsList"],
    ["toolbar", toolbarEntry, sdkToolbar, "Toolbar"],
    ["menubar", menubarEntry, sdkMenubar, "Menubar"],
  ] as const)("%s shadows only its wrapper", (_, entry, sdk, name) => {
    const wrapped = entry as Record<string, unknown>;
    const original = sdk as Record<string, unknown>;
    expect(wrapped[name]).not.toBe(original[name]);
    for (const key of Object.keys(original).filter((key) => key !== name)) {
      expect(wrapped[key], key).toBe(original[key]);
    }
  });

  test("types narrow size to the scale", () => {
    const ok = [<TabsList key="t" size="sm" />, <Toolbar key="b" size="lg" />, <Menubar key="m" size="md" />];
    // @ts-expect-error not a step
    const tabsXl = <TabsList size="xl" />;
    // @ts-expect-error not a step
    const toolbarXl = <Toolbar size="xl" />;
    // @ts-expect-error not a step
    const menubarXl = <Menubar size="xl" />;
    // @ts-expect-error a bar's size isn't a number
    const numeric = <Toolbar size={2} />;
    expect([...ok, tabsXl, toolbarXl, menubarXl, numeric]).toHaveLength(7);
  });
});
