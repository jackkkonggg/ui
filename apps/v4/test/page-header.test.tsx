import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { PageHeader, PageHeaderActions, PageHeaderDescription, PageHeaderTitle } from "../vega/ui/vega/parts/page-header";

describe("page header", () => {
  test("is a title row with an h1 by default", () => {
    render(
      <PageHeader data-testid="header">
        <PageHeaderTitle>Overview</PageHeaderTitle>
        <PageHeaderDescription>All accounts</PageHeaderDescription>
        <PageHeaderActions>
          <button type="button">Refresh</button>
        </PageHeaderActions>
      </PageHeader>,
    );
    const header = screen.getByTestId("header");
    expect(header.tagName).toBe("DIV");
    expect(header.getAttribute("data-slot")).toBe("page-header");
    expect(header.hasAttribute("data-size")).toBe(false);
    const title = screen.getByRole("heading", { level: 1, name: "Overview" });
    expect(title.getAttribute("data-slot")).toBe("page-header-title");
    expect(screen.getByText("All accounts").tagName).toBe("SPAN");
    expect(screen.getByRole("button").parentElement?.getAttribute("data-slot")).toBe("page-header-actions");
  });

  test("a section header is sm with an h2 title", () => {
    render(
      <PageHeader size="sm" data-testid="section">
        <PageHeaderTitle render={<h2 />}>Capacity</PageHeaderTitle>
      </PageHeader>,
    );
    const section = screen.getByTestId("section");
    expect(section.getAttribute("data-size")).toBe("sm");
    const title = screen.getByRole("heading", { level: 2, name: "Capacity" });
    expect(title.getAttribute("data-slot")).toBe("page-header-title");
    expect(section.contains(title)).toBe(true);
  });

  test("size default sets no data-size", () => {
    render(<PageHeader size="default" data-testid="header" />);
    expect(screen.getByTestId("header").hasAttribute("data-size")).toBe(false);
  });

  test("renders on the server", () => {
    const html = renderToString(
      <PageHeader size="sm">
        <PageHeaderTitle render={<h2 />}>Throughput</PageHeaderTitle>
      </PageHeader>,
    );
    expect(html).toContain('data-slot="page-header"');
    expect(html).toContain('data-size="sm"');
    expect(html).toMatch(/<h2[^>]*data-slot="page-header-title"/);
  });
});
