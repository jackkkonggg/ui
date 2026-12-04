import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { Stat, StatDescription, StatGroup, StatLabel, StatUnit, StatValue } from "../vega/ui/vega/parts/stat";

describe("stat", () => {
  test("a stat can be a link with a toned value", () => {
    render(
      <StatGroup>
        <Stat render={<a href="/q" />}>
          <StatValue tone="warning">
            15%<StatUnit>left</StatUnit>
          </StatValue>
        </Stat>
      </StatGroup>,
    );
    const link = screen.getByRole("link", { name: /15%/ });
    expect(link.getAttribute("data-slot")).toBe("stat");
    expect(link.getAttribute("href")).toBe("/q");
    expect(link.parentElement?.getAttribute("data-slot")).toBe("stat-group");
    const value = link.querySelector('[data-slot="stat-value"]');
    expect(value?.getAttribute("data-tone")).toBe("warning");
    expect(value?.querySelector('span[data-slot="stat-unit"]')?.textContent).toBe("left");
  });

  test("renders on the server, with no tone unless one is set", () => {
    const html = renderToString(
      <StatGroup>
        <Stat>
          <StatLabel>Routing</StatLabel>
          <StatValue>3</StatValue>
          <StatDescription>2 paused</StatDescription>
        </Stat>
      </StatGroup>,
    );
    expect(html).toContain('<div data-slot="stat-group"><div data-slot="stat">');
    expect(html).toContain('<div data-slot="stat-label">Routing</div>');
    expect(html).toContain('<div data-slot="stat-value">3</div>');
    expect(html).toContain('<p data-slot="stat-description">2 paused</p>');
  });
});
