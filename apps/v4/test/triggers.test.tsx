import { alertDialog } from "@ui-sdk/core/alert-dialog";
import { dialog } from "@ui-sdk/core/dialog";
import { drawer } from "@ui-sdk/core/drawer";
import { menu } from "@ui-sdk/core/menu";
import { popover } from "@ui-sdk/core/popover";
import { checkServer } from "@ui-sdk/core/testing";
import { tooltip } from "@ui-sdk/core/tooltip";
import * as sdkAlertDialog from "@ui-sdk/react/alert-dialog";
import * as sdkDialog from "@ui-sdk/react/dialog";
import * as sdkDrawer from "@ui-sdk/react/drawer";
import * as sdkMenu from "@ui-sdk/react/menu";
import * as sdkPopover from "@ui-sdk/react/popover";
import * as sdkTooltip from "@ui-sdk/react/tooltip";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactElement, ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import * as alertDialogEntry from "../vega/ui/alert-dialog";
import * as dialogEntry from "../vega/ui/dialog";
import * as drawerEntry from "../vega/ui/drawer";
import * as menuEntry from "../vega/ui/menu";
import * as popoverEntry from "../vega/ui/popover";
import * as tooltipEntry from "../vega/ui/tooltip";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "../vega/ui/alert-dialog";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "../vega/ui/dialog";
import type { DialogTriggerProps } from "../vega/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "../vega/ui/drawer";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../vega/ui/menu";
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from "../vega/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "../vega/ui/tooltip";
import type { DialogTriggerProps as CoreDialogTriggerProps } from "@ui-sdk/core/dialog";

type Look = { variant?: string; size?: string; iconOnly?: boolean; [key: `data-${string}`]: string | undefined };

type Case = {
  name: string;
  wrap: (part: ReactElement) => ReactElement;
  Part: ComponentType<Look & { children?: ReactNode }>;
  slot: string;
  variants: string[];
  sizes: string[];
};

// The table feeds every wrapper the same loose props; the type tests below check each one's own.
const loose = (part: unknown) => part as Case["Part"];

const buttonVariants = ["secondary", "solid", "ghost", "outline", "link", "destructive"];
const sizes = ["sm", "md", "lg"];

function inDialog(part: ReactElement) {
  return (
    <Dialog>
      {part}
      <DialogContent keepMounted>
        <DialogTitle>Party</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}
function inAlert(part: ReactElement) {
  return (
    <AlertDialog>
      {part}
      <AlertDialogContent keepMounted>
        <AlertDialogTitle>Clear?</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>
  );
}
function inDrawer(part: ReactElement) {
  return (
    <Drawer>
      {part}
      <DrawerContent keepMounted>
        <DrawerTitle>Playback</DrawerTitle>
      </DrawerContent>
    </Drawer>
  );
}
function inPopover(part: ReactElement) {
  return (
    <Popover>
      {part}
      <PopoverContent keepMounted>
        <PopoverTitle>Share</PopoverTitle>
      </PopoverContent>
    </Popover>
  );
}
function inTooltip(part: ReactElement) {
  return (
    <Tooltip>
      {part}
      <TooltipContent>Hint</TooltipContent>
    </Tooltip>
  );
}
function inMenu(part: ReactElement) {
  return (
    <Menu>
      {part}
      <MenuContent keepMounted>
        <MenuItem value="a">A</MenuItem>
      </MenuContent>
    </Menu>
  );
}

const cases: Case[] = [
  { name: "DialogTrigger", wrap: inDialog, Part: loose(DialogTrigger), slot: "dialog-trigger", variants: buttonVariants, sizes },
  { name: "DialogClose", wrap: inDialog, Part: loose(DialogClose), slot: "dialog-close", variants: buttonVariants, sizes },
  {
    name: "AlertDialogTrigger",
    wrap: inAlert,
    Part: loose(AlertDialogTrigger),
    slot: "alert-dialog-trigger",
    variants: buttonVariants,
    sizes,
  },
  { name: "AlertDialogClose", wrap: inAlert, Part: loose(AlertDialogClose), slot: "alert-dialog-close", variants: buttonVariants, sizes },
  { name: "DrawerTrigger", wrap: inDrawer, Part: loose(DrawerTrigger), slot: "drawer-trigger", variants: buttonVariants, sizes },
  { name: "DrawerClose", wrap: inDrawer, Part: loose(DrawerClose), slot: "drawer-close", variants: buttonVariants, sizes },
  { name: "PopoverTrigger", wrap: inPopover, Part: loose(PopoverTrigger), slot: "popover-trigger", variants: buttonVariants, sizes },
  { name: "PopoverClose", wrap: inPopover, Part: loose(PopoverClose), slot: "popover-close", variants: buttonVariants, sizes },
  { name: "TooltipTrigger", wrap: inTooltip, Part: loose(TooltipTrigger), slot: "tooltip-trigger", variants: buttonVariants, sizes },
  {
    name: "MenuTrigger",
    wrap: inMenu,
    Part: loose(MenuTrigger),
    slot: "menu-trigger",
    variants: buttonVariants.filter((v) => v !== "link"),
    sizes,
  },
];

function slotIn(container: ParentNode, slot: string) {
  const el = container.querySelector(`[data-slot="${slot}"]`);
  if (!el) throw new Error(`no ${slot}`);
  return el;
}

function serverSlot(html: string, slot: string) {
  const host = document.createElement("div");
  host.innerHTML = html;
  return slotIn(host, slot);
}

describe.each(cases)("$name", ({ wrap, Part, slot, variants, sizes }) => {
  test("writes no look attribute without props, in the client and on the server", () => {
    const { container } = render(wrap(<Part>Go</Part>));
    const el = slotIn(container, slot);
    const server = serverSlot(renderToString(wrap(<Part>Go</Part>)), slot);
    for (const node of [el, server]) {
      expect(node.hasAttribute("data-variant")).toBe(false);
      expect(node.hasAttribute("data-size")).toBe(false);
      expect(node.hasAttribute("data-icon-only")).toBe(false);
    }
  });

  test("writes every value it's given, including the defaults", () => {
    for (const variant of variants) {
      const { container, unmount } = render(wrap(<Part variant={variant}>Go</Part>));
      expect(slotIn(container, slot).getAttribute("data-variant")).toBe(variant);
      unmount();
      expect(serverSlot(renderToString(wrap(<Part variant={variant}>Go</Part>)), slot).getAttribute("data-variant")).toBe(
        variant,
      );
    }
    for (const size of sizes) {
      const { container, unmount } = render(wrap(<Part size={size}>Go</Part>));
      expect(slotIn(container, slot).getAttribute("data-size")).toBe(size);
      unmount();
      expect(serverSlot(renderToString(wrap(<Part size={size}>Go</Part>)), slot).getAttribute("data-size")).toBe(size);
    }
    const { container } = render(wrap(<Part iconOnly aria-label="Go" />));
    expect(slotIn(container, slot).getAttribute("data-icon-only")).toBe("");
    expect(serverSlot(renderToString(wrap(<Part iconOnly aria-label="Go" />)), slot).getAttribute("data-icon-only")).toBe("");
  });

  test("a raw data-* beats the prop", () => {
    const part = (
      <Part variant="solid" size="lg" data-variant="ghost" data-size="sm">
        Go
      </Part>
    );
    const { container } = render(wrap(part));
    const el = slotIn(container, slot);
    expect(el.getAttribute("data-variant")).toBe("ghost");
    expect(el.getAttribute("data-size")).toBe("sm");
    const server = serverSlot(renderToString(wrap(part)), slot);
    expect(server.getAttribute("data-variant")).toBe("ghost");
    expect(server.getAttribute("data-size")).toBe("sm");
  });
});

describe("the core primitives keep an author's look attributes", () => {
  const attrs = 'data-variant="ghost" data-size="sm" data-icon-only=""';
  test.each([
    ["dialog", () => checkServer(dialog, {}, `<root><trigger ${attrs}>Go</trigger><close ${attrs}>X</close></root>`)],
    [
      "alert dialog",
      () => checkServer(alertDialog, {}, `<root><trigger ${attrs}>Go</trigger><close ${attrs}>X</close></root>`),
    ],
    ["drawer", () => checkServer(drawer, {}, `<root><trigger ${attrs}>Go</trigger><close ${attrs}>X</close></root>`)],
    ["popover", () => checkServer(popover, {}, `<root><trigger ${attrs}>Go</trigger><close ${attrs}>X</close></root>`)],
    ["tooltip", () => checkServer(tooltip, {}, `<root><trigger ${attrs}>Go</trigger></root>`)],
    ["menu", () => checkServer(menu, {}, `<root><trigger ${attrs}>Go</trigger></root>`)],
  ])("%s", (_name, run) => {
    const host = document.createElement("div");
    host.innerHTML = run();
    const triggers = host.querySelectorAll('[data-slot$="-trigger"], [data-slot$="-close"]');
    expect(triggers.length).toBeGreaterThan(0);
    for (const el of triggers) {
      expect(el.getAttribute("data-variant")).toBe("ghost");
      expect(el.getAttribute("data-size")).toBe("sm");
      expect(el.getAttribute("data-icon-only")).toBe("");
    }
  });
});

describe("the wrapped parts keep ui-sdk's behaviour", () => {
  test("Dialog: the sized trigger opens it and the sized close closes it", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog onOpenChange={onOpenChange}>
        <DialogTrigger variant="solid" size="sm">
          Open
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Party</DialogTitle>
          <DialogClose variant="ghost" size="sm" iconOnly aria-label="Close">
            <svg />
          </DialogClose>
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Open" });
    fireEvent.click(trigger);
    await waitFor(() => expect(trigger.hasAttribute("data-open")).toBe(true));
    const close = screen.getByRole("button", { name: "Close", hidden: true });
    expect(close.getAttribute("data-icon-only")).toBe("");
    fireEvent.click(close);
    await waitFor(() => expect(trigger.hasAttribute("data-closed")).toBe(true));
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false]);
  });

  test("AlertDialog: a close with a value and a pending action keeps it open until the action settles", async () => {
    let settle!: () => void;
    const action = vi.fn(() => new Promise<void>((resolve) => (settle = resolve)));
    const onOpenChange = vi.fn();
    render(
      <AlertDialog onOpenChange={onOpenChange}>
        <AlertDialogTrigger variant="destructive">Clear</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Clear?</AlertDialogTitle>
          <AlertDialogClose variant="destructive" size="lg" value="confirm" action={action}>
            Clear history
          </AlertDialogClose>
        </AlertDialogContent>
      </AlertDialog>,
    );
    const trigger = screen.getByRole("button", { name: "Clear" });
    fireEvent.click(trigger);
    await waitFor(() => expect(trigger.hasAttribute("data-open")).toBe(true));
    const close = screen.getByRole("button", { name: "Clear history", hidden: true });
    expect(close.getAttribute("data-size")).toBe("lg");
    fireEvent.click(close);
    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    expect(close.hasAttribute("data-pending")).toBe(true);
    expect(trigger.hasAttribute("data-open")).toBe(true);
    await act(async () => settle());
    await waitFor(() => expect(trigger.hasAttribute("data-closed")).toBe(true));
  });

  test("Drawer: the sized trigger opens it and the sized close closes it", async () => {
    render(
      <Drawer>
        <DrawerTrigger size="lg">Settings</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Playback</DrawerTitle>
          <DrawerClose variant="solid" size="lg">
            Done
          </DrawerClose>
        </DrawerContent>
      </Drawer>,
    );
    const trigger = screen.getByRole("button", { name: "Settings" });
    fireEvent.click(trigger);
    await waitFor(() => expect(trigger.hasAttribute("data-open")).toBe(true));
    fireEvent.click(screen.getByRole("button", { name: "Done", hidden: true }));
    await waitFor(() => expect(trigger.hasAttribute("data-closed")).toBe(true));
  });

  test("Popover: the sized trigger opens it and the sized close closes it", async () => {
    render(
      <Popover>
        <PopoverTrigger variant="outline" size="sm">
          Share
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Share</PopoverTitle>
          <PopoverClose variant="ghost">Cancel</PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Share" });
    fireEvent.click(trigger);
    await waitFor(() => expect(trigger.hasAttribute("data-open")).toBe(true));
    fireEvent.click(screen.getByRole("button", { name: "Cancel", hidden: true }));
    await waitFor(() => expect(trigger.hasAttribute("data-closed")).toBe(true));
  });

  test("Tooltip: the sized trigger opens it on focus, and a link trigger with no props writes nothing", async () => {
    const onOpenChange = vi.fn();
    render(
      <>
        <Tooltip onOpenChange={onOpenChange} delay={0}>
          <TooltipTrigger variant="ghost" size="sm" iconOnly aria-label="Subtitles">
            <svg />
          </TooltipTrigger>
          <TooltipContent>Subtitles</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<a href="/help" />}>Help</TooltipTrigger>
          <TooltipContent>Help</TooltipContent>
        </Tooltip>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Subtitles" });
    fireEvent.pointerEnter(trigger);
    fireEvent.mouseEnter(trigger);
    act(() => trigger.focus());
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything()), { timeout: 3000 });
    const link = screen.getByRole("link", { name: "Help" });
    expect(link.hasAttribute("data-variant")).toBe(false);
    expect(link.hasAttribute("data-size")).toBe(false);
    expect(link.hasAttribute("data-icon-only")).toBe(false);
  });

  test("Menu: the sized trigger opens compact content", async () => {
    render(
      <Menu>
        <MenuTrigger variant="ghost" size="sm">
          More
        </MenuTrigger>
        <MenuContent size="sm">
          <MenuItem value="play">Play</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const trigger = screen.getByRole("button", { name: "More" });
    fireEvent.click(trigger);
    await waitFor(() => expect(trigger.hasAttribute("data-open")).toBe(true));
    expect(document.querySelector('[data-slot="menu-content"]')?.getAttribute("data-size")).toBe("sm");
  });
});

describe("MenuContent", () => {
  test("writes data-size only when set, and a raw data-size wins", () => {
    const content = (props: { size?: "sm" | "md"; "data-size"?: string }) =>
      renderToString(
        <Menu defaultOpen>
          <MenuTrigger>More</MenuTrigger>
          <MenuContent keepMounted {...props}>
            <MenuItem value="a">A</MenuItem>
          </MenuContent>
        </Menu>,
      );
    const read = (html: string) => serverSlot(html, "menu-content").getAttribute("data-size");
    expect(read(content({}))).toBeNull();
    expect(read(content({ size: "sm" }))).toBe("sm");
    expect(read(content({ size: "md" }))).toBe("md");
    expect(read(content({ size: "md", "data-size": "sm" }))).toBe("sm");

    const { container } = render(
      <Menu defaultOpen>
        <MenuTrigger>More</MenuTrigger>
        <MenuContent keepMounted size="md">
          <MenuItem value="a">A</MenuItem>
        </MenuContent>
      </Menu>,
    );
    expect(document.querySelector('[data-slot="menu-content"]')?.getAttribute("data-size")).toBe("md");
    expect(container).toBeTruthy();
  });
});

describe("entries", () => {
  test.each([
    ["dialog", dialogEntry, sdkDialog, ["DialogTrigger", "DialogClose"]],
    ["alert-dialog", alertDialogEntry, sdkAlertDialog, ["AlertDialogTrigger", "AlertDialogClose"]],
    ["drawer", drawerEntry, sdkDrawer, ["DrawerTrigger", "DrawerClose"]],
    ["popover", popoverEntry, sdkPopover, ["PopoverTrigger", "PopoverClose"]],
    ["tooltip", tooltipEntry, sdkTooltip, ["TooltipTrigger"]],
    ["menu", menuEntry, sdkMenu, ["Menu", "MenuTrigger", "MenuContent"]],
  ] as const)("%s shadows only its wrapped parts", (name, entry, sdk, wrapped) => {
    const e = entry as Record<string, unknown>;
    const s = sdk as Record<string, unknown>;
    for (const key of wrapped) {
      expect(typeof e[key]).toBe("function");
      expect(e[key]).not.toBe(s[key]);
    }
    for (const key of Object.keys(s)) {
      if ((wrapped as readonly string[]).includes(key)) continue;
      expect(e[key], key).toBe(s[key]);
    }
    const additions = name === "dialog" ? ["DialogFooter", "DialogHeader", "DialogOverlay"] : [];
    expect(Object.keys(e).sort()).toEqual([...Object.keys(s), ...additions].sort());
  });

  test("the helpers and controllers still come through", () => {
    expect(alertDialogEntry.confirm).toBe(sdkAlertDialog.confirm);
    expect(alertDialogEntry.createConfirm).toBe(sdkAlertDialog.createConfirm);
    expect(alertDialogEntry.createAlertDialogController).toBe(sdkAlertDialog.createAlertDialogController);
    expect(dialogEntry.createDialogController).toBe(sdkDialog.createDialogController);
    expect(drawerEntry.sheetPhysics).toBe(sdkDrawer.sheetPhysics);
    expect(drawerEntry.createDrawerController).toBe(sdkDrawer.createDrawerController);
    expect(popoverEntry.createPopoverController).toBe(sdkPopover.createPopoverController);
    expect(tooltipEntry.createTooltipController).toBe(sdkTooltip.createTooltipController);
    expect(menuEntry.createMenuController).toBe(sdkMenu.createMenuController);
    expect(menuEntry.MenuSubContent).toBe(sdkMenu.MenuSubContent);
  });
});

export function TypeChecks() {
  const coreProps: CoreDialogTriggerProps = {};
  const entryProps: DialogTriggerProps = coreProps;
  return (
    <>
      {entryProps && null}
      <DialogTrigger size="sm" variant="outline" iconOnly aria-label="Add" />
      {/* @ts-expect-error: not a size step */}
      <DialogTrigger size="xl" />
      <DialogClose variant="link" />
      {/* @ts-expect-error: not a button look */}
      <DialogClose variant="primary" />
      <AlertDialogTrigger variant="destructive" size="lg" />
      {/* @ts-expect-error: not a size step */}
      <AlertDialogTrigger size={32} />
      <AlertDialogClose value="confirm" action={async () => {}} size="sm" />
      {/* @ts-expect-error: iconOnly is a boolean */}
      <AlertDialogClose iconOnly="yes" />
      <DrawerTrigger variant="ghost" size="md" />
      {/* @ts-expect-error: not a size step */}
      <DrawerTrigger size="xs" />
      <DrawerClose variant="solid" size="lg" />
      {/* @ts-expect-error: not a button look */}
      <DrawerClose variant="danger" />
      <PopoverTrigger variant="outline" />
      {/* @ts-expect-error: not a size step */}
      <PopoverTrigger size="large" />
      <PopoverClose variant="ghost" size="sm" />
      {/* @ts-expect-error: not a button look */}
      <PopoverClose variant="primary" />
      <TooltipTrigger iconOnly size="sm" aria-label="Save" />
      {/* @ts-expect-error: not a size step */}
      <TooltipTrigger size="xl" />
      <MenuTrigger variant="ghost" size="sm" />
      {/* @ts-expect-error: a menu trigger has no link look */}
      <MenuTrigger variant="link" />
      <MenuContent<{ id: number }> size="sm" />
      {/* @ts-expect-error: option lists are sm or md */}
      <MenuContent size="lg" />
    </>
  );
}
