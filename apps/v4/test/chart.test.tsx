import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { ChartContainer, type ChartConfig } from "../vega/ui/chart";

const twoSeries = { a: { label: "A" }, b: { label: "B" } } satisfies ChartConfig;

function chart() {
  return screen.getByTestId("chart");
}

describe("chart", () => {
  test("series take Vega's chart hues by default", () => {
    render(<ChartContainer config={twoSeries} data-testid="chart" />);
    expect(chart().style.getPropertyValue("--color-a")).toBe("var(--vega-color-chart-1)");
    expect(chart().style.getPropertyValue("--color-b")).toBe("var(--vega-color-chart-2)");
    expect(chart().hasAttribute("data-palette")).toBe(false);
  });

  test("the mono palette takes shades of the foreground and cycles every four", () => {
    const five = { a: {}, b: {}, c: {}, d: {}, e: {} } satisfies ChartConfig;
    render(<ChartContainer config={five} palette="mono" data-testid="chart" />);
    expect(chart().getAttribute("data-palette")).toBe("mono");
    expect(chart().style.getPropertyValue("--color-a")).toBe("var(--vega-color-foreground)");
    expect(chart().style.getPropertyValue("--color-b")).toBe("var(--vega-color-muted-foreground)");
    expect(chart().style.getPropertyValue("--color-c")).toBe("var(--vega-color-subtle-foreground)");
    expect(chart().style.getPropertyValue("--color-d")).toBe("oklch(1 0 0 / 0.24)");
    expect(chart().style.getPropertyValue("--color-e")).toBe("var(--vega-color-foreground)");
  });

  test.each([
    ["hues", "var(--vega-color-chart-1)"],
    ["mono", "var(--vega-color-foreground)"],
  ] as const)("the %s palette supplies the default alongside an explicit color", (palette, defaultColor) => {
    const config = {
      success: { label: "Succeeded" },
      failure: { label: "Failed", color: "var(--vega-color-tone-critical)" },
    } satisfies ChartConfig;
    render(<ChartContainer config={config} palette={palette} data-testid="chart" />);
    expect(chart().style.getPropertyValue("--color-success")).toBe(defaultColor);
    expect(chart().style.getPropertyValue("--color-failure")).toBe("var(--vega-color-tone-critical)");
  });

  test("renders on the server with its palette", () => {
    const html = renderToString(<ChartContainer config={twoSeries} palette="mono" />);
    const document = new DOMParser().parseFromString(html, "text/html");
    const container = document.querySelector<HTMLElement>('[data-slot="chart"][data-palette="mono"]');
    expect(container?.style.getPropertyValue("--color-a")).toBe("var(--vega-color-foreground)");
  });
});
