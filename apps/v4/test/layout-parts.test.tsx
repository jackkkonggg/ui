import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../vega/ui/vega/parts/breadcrumb";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../vega/ui/vega/parts/button-group";
import { Item, ItemContent, ItemMedia, ItemSeparator, ItemTitle } from "../vega/ui/vega/parts/item";
import type { ItemDensity } from "../vega/ui/item";
import { Typeset } from "../vega/ui/vega/parts/typography";

describe("breadcrumb", () => {
  test("is a named trail with the current page marked", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Settings</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(screen.getByText("Settings").getAttribute("aria-current")).toBe("page");
    // Separators and the ellipsis are hidden, so the list reads as its three items only.
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(nav.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
  });

  test("links take your router's link", () => {
    render(<BreadcrumbLink render={<a href="/docs" data-router="" />}>Docs</BreadcrumbLink>);
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.getAttribute("data-slot")).toBe("breadcrumb-link");
    expect(link.hasAttribute("data-router")).toBe(true);
  });
});

describe("button group", () => {
  test("is a named group with its orientation", () => {
    render(
      <ButtonGroup aria-label="History" orientation="vertical">
        <button type="button">Undo</button>
        <ButtonGroupSeparator />
        <ButtonGroupText>3</ButtonGroupText>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "History" });
    expect(group.getAttribute("data-orientation")).toBe("vertical");
    expect(group.querySelector("[data-button-group-separator]")?.getAttribute("data-orientation")).toBe("vertical");
    expect(screen.queryByRole("separator")).toBeNull();
  });
});

describe("item and typeset", () => {
  test("render on the server and take render", () => {
    const html = renderToString(
      <Typeset>
        <Item variant="outline" size="sm" render={<a href="/profile" />}>
          <ItemMedia variant="icon" />
          <ItemContent>
            <ItemTitle>Profile</ItemTitle>
          </ItemContent>
        </Item>
        <ItemSeparator />
      </Typeset>,
    );
    expect(html).toContain('data-slot="typeset"');
    expect(html).toMatch(/<a [^>]*data-slot="item"[^>]*data-variant="outline"[^>]*data-size="sm"/);
    expect(html).toContain('data-slot="item-media" data-variant="icon"');
    expect(html).toContain("data-item-separator");
  });

  test("an item's density writes data-density, and the deprecated size keeps data-size", () => {
    expect(renderToString(<Item />)).toBe('<div data-slot="item"></div>');
    expect(renderToString(<Item density="xs" />)).toBe('<div data-slot="item" data-density="xs"></div>');
    expect(renderToString(<Item density="md" />)).toBe('<div data-slot="item" data-density="md"></div>');
    expect(renderToString(<Item size="default" />)).toBe('<div data-slot="item"></div>');
    expect(renderToString(<Item size="xs" />)).toBe('<div data-slot="item" data-size="xs"></div>');
    expect(renderToString(<Item density="sm" size="xs" />)).toBe('<div data-slot="item" data-density="sm"></div>');
    expect(renderToString(<Item density="sm" data-density="xs" />)).toBe('<div data-slot="item" data-density="xs"></div>');
  });

  test("an item mounts with its density", () => {
    render(<Item density="sm" variant="muted" data-testid="item" />);
    const item = screen.getByTestId("item");
    expect(item.getAttribute("data-density")).toBe("sm");
    expect(item.getAttribute("data-variant")).toBe("muted");
    expect(item.hasAttribute("data-size")).toBe(false);
  });

  test("density types", () => {
    const xs: ItemDensity = "xs";
    void (<Item density={xs} />);
    void (<Item density="xs" />);
    // @ts-expect-error An item has no lg density.
    void (<Item density="lg" />);
  });
});
