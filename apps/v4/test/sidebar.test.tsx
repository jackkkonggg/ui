import { createAgent } from "@ui-sdk/react/agent";
import { checkServer, mount } from "@ui-sdk/core/testing";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { sidebar } from "../vega/ui/vega/parts/primitives/sidebar";
import {
  Sidebar,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "../vega/ui/vega/parts/sidebar";

const markup = `<root><panel aria-label="Main"><trigger></trigger></panel><inset></inset></root>`;

describe("sidebar primitive", () => {
  test("the trigger collapses and expands it, by click and by keyboard", async () => {
    const view = mount(sidebar, {}, markup);
    try {
      const trigger = view.part("trigger")!;
      const panel = view.part("panel")!;
      expect(view.state.open).toBe(true);
      expect(trigger.getAttribute("aria-label")).toBe("Collapse sidebar");
      expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
      expect(panel.hasAttribute("data-open")).toBe(true);

      await view.click(trigger);
      expect(view.state.open).toBe(false);
      expect(view.changes.at(-1)).toMatchObject({ key: "open", value: false, reason: "press", source: "mouse" });
      expect(trigger.getAttribute("aria-label")).toBe("Expand sidebar");
      expect(panel.hasAttribute("data-closed")).toBe(true);
      expect(view.root.hasAttribute("data-closed")).toBe(true);

      trigger.focus();
      await view.keys("Enter");
      expect(view.state.open).toBe(true);
      await view.keys("Space");
      expect(view.state.open).toBe(false);
    } finally {
      view.unmount();
    }
  });

  test("starts collapsed with defaultOpen={false}, and onOpenChange can cancel", async () => {
    const onOpenChange = vi.fn((_open: boolean, details: { cancel: () => void }) => details.cancel());
    const view = mount(sidebar, { defaultOpen: false, onOpenChange }, markup);
    try {
      expect(view.state.open).toBe(false);
      await view.click(view.part("trigger")!);
      expect(onOpenChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: "press" }));
      expect(view.state.open).toBe(false);
    } finally {
      view.unmount();
    }
  });

  test("renders the same on the server, without reading the browser", () => {
    const html = checkServer(sidebar, { defaultOpen: false }, markup);
    expect(html).toContain('data-slot="sidebar-panel"');
    expect(html).toContain('aria-label="Expand sidebar"');
  });
});

describe("sidebar parts", () => {
  function Status() {
    const { open } = useSidebar();
    return <output aria-label="Sidebar state">{open ? "open" : "closed"}</output>;
  }

  function App(props: { open?: boolean; onOpenChange?: (open: boolean) => void }) {
    return (
      <SidebarProvider {...props}>
        <Sidebar aria-label="Main">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href="/usage" />} aria-current="page" active tooltip="Usage">
                <span>Usage</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings">
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarTrigger />
        </Sidebar>
        <Status />
      </SidebarProvider>
    );
  }

  test("menu buttons render as links or buttons, keep their names, and useSidebar follows the state", async () => {
    render(<App />);
    const link = screen.getByRole("link", { name: "Usage" });
    expect(link.getAttribute("href")).toBe("/usage");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(link.getAttribute("data-slot")).toBe("sidebar-menu-button");
    expect(link.hasAttribute("data-active")).toBe(true);
    const button = screen.getByRole("button", { name: "Settings" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.hasAttribute("data-active")).toBe(false);
    expect(screen.getByRole("status", { name: "Sidebar state" }).textContent).toBe("open");

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" })));
    expect(screen.getByRole("status", { name: "Sidebar state" }).textContent).toBe("closed");
    expect(screen.getByRole("complementary", { name: "Main" }).hasAttribute("data-closed")).toBe(true);
    expect(screen.getByRole("link", { name: "Usage" })).toBeTruthy();
  });

  test("a parent can control it", async () => {
    const onOpenChange = vi.fn();
    render(<App open onOpenChange={onOpenChange} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" })));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    expect(screen.getByRole("status", { name: "Sidebar state" }).textContent).toBe("open");
  });

  test("an agent can collapse it", async () => {
    const agent = createAgent();
    render(<App />);
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    const entry = agent.snapshot().find((component) => component.component === "sidebar");
    expect(entry).toMatchObject({ open: true, actions: expect.arrayContaining(["setOpen", "toggle"]) });
    let result: Awaited<ReturnType<typeof agent.act>> | undefined;
    await act(async () => {
      result = await agent.act({ steps: [{ ref: entry!.ref, action: "setOpen", args: [false] }] });
    });
    expect(result?.ok).toBe(true);
    expect(screen.getByRole("status", { name: "Sidebar state" }).textContent).toBe("closed");
  });
});

describe("sidebar trigger looks", () => {
  const trigger = (html: string) => html.match(/<button[^>]*data-slot="sidebar-trigger"[^>]*>/)![0];

  test("markup's variant and size attributes reach the trigger's slot props", () => {
    const view = mount(sidebar, {}, `<root><panel><trigger size="lg" variant="secondary"></trigger></panel></root>`);
    try {
      const el = view.part("trigger")!;
      expect(el.getAttribute("data-size")).toBe("lg");
      expect(el.getAttribute("data-variant")).toBe("secondary");
    } finally {
      view.unmount();
    }
    expect(checkServer(sidebar, {}, `<root><panel><trigger size="lg"></trigger></panel></root>`)).toContain('data-size="lg"');
  });

  test("bare markup keeps the small ghost default", () => {
    const view = mount(sidebar, {}, `<root><panel><trigger></trigger></panel></root>`);
    try {
      const el = view.part("trigger")!;
      expect(el.getAttribute("data-variant")).toBe("ghost");
      expect(el.getAttribute("data-size")).toBe("sm");
      expect(el.hasAttribute("data-icon-only")).toBe(false);
    } finally {
      view.unmount();
    }
  });

  test("the React trigger defaults to ghost and sm, from the primitive", () => {
    const html = trigger(renderToString(<SidebarProvider><SidebarTrigger /></SidebarProvider>));
    expect(html).toContain('data-variant="ghost"');
    expect(html).toContain('data-size="sm"');
    expect(html).not.toContain("data-icon-only");
  });

  test("props override the defaults, and a raw data attribute beats the prop", () => {
    const html = trigger(
      renderToString(
        <SidebarProvider>
          <SidebarTrigger variant="secondary" size="md" iconOnly />
        </SidebarProvider>,
      ),
    );
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-icon-only=""');
    const raw = trigger(
      renderToString(
        <SidebarProvider>
          <SidebarTrigger size="lg" data-size="sm" data-variant="outline" />
        </SidebarProvider>,
      ),
    );
    expect(raw).toContain('data-size="sm"');
    expect(raw).toContain('data-variant="outline"');
  });

  test("a sized trigger still toggles the sidebar", async () => {
    render(
      <SidebarProvider>
        <Sidebar aria-label="Main">
          <SidebarTrigger size="lg" variant="outline" />
        </Sidebar>
      </SidebarProvider>,
    );
    const el = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(el.getAttribute("data-size")).toBe("lg");
    await act(async () => fireEvent.click(el));
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBe(el);
  });

  test("types narrow to the scale", () => {
    const ok = <SidebarTrigger size="lg" variant="outline" iconOnly />;
    // @ts-expect-error not a step
    const xl = <SidebarTrigger size="xl" />;
    expect([ok, xl]).toHaveLength(2);
  });
});
