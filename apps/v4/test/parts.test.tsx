import { renderToString } from "react-dom/server";
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { Alert, Badge, Card, CardTitle, Kbd, Skeleton, Spinner, Table, TableBody, TableCell, TableRow } from "../vega/ui/vega/parts/parts";
import type { CardDensity } from "../vega/ui/card";

describe("plain parts", () => {
  test("render on the server with their slots", () => {
    const html = renderToString(
      <Card size="sm">
        <CardTitle>Downloads</CardTitle>
        <Badge variant="outline">New</Badge>
      </Card>,
    );
    expect(html).toContain('data-slot="card" data-size="sm"');
    expect(html).toContain('<h3 data-slot="card-title">Downloads</h3>');
    expect(html).toContain('data-slot="badge" data-variant="outline"');
  });

  test("a card's density writes data-density, and the deprecated size keeps data-size", () => {
    expect(renderToString(<Card />)).toBe('<div data-slot="card"></div>');
    expect(renderToString(<Card density="sm" />)).toBe('<div data-slot="card" data-density="sm"></div>');
    expect(renderToString(<Card density="md" />)).toBe('<div data-slot="card" data-density="md"></div>');
    expect(renderToString(<Card size="md" />)).toBe('<div data-slot="card"></div>');
    expect(renderToString(<Card density="md" size="sm" />)).toBe('<div data-slot="card" data-density="md"></div>');
    expect(renderToString(<Card density="sm" data-density="md" />)).toBe('<div data-slot="card" data-density="md"></div>');
  });

  test("a card mounts with its density and takes render", () => {
    render(
      <Card density="sm" render={<section aria-label="Downloads" />}>
        <CardTitle>Downloads</CardTitle>
      </Card>,
    );
    const card = screen.getByRole("region", { name: "Downloads" });
    expect(card.getAttribute("data-slot")).toBe("card");
    expect(card.getAttribute("data-density")).toBe("sm");
    expect(card.hasAttribute("data-size")).toBe(false);
  });

  test("density types", () => {
    const sm: CardDensity = "sm";
    void (<Card density={sm} />);
    void (<Card size="sm" />);
    // @ts-expect-error A card has no lg density.
    void (<Card density="lg" />);
  });

  test("a badge carries its tone, dot, pulse and size", () => {
    const html = renderToString(
      <>
        <Badge tone="warning" dot live size="lg">
          Degraded
        </Badge>
        <Badge dot={false} variant="secondary" size="default">
          Idle
        </Badge>
      </>,
    );
    expect(html).toContain('data-slot="badge" data-tone="warning" data-dot="" data-live="" data-size="lg"');
    expect(html).toContain('<span data-slot="badge">Idle</span>');
  });

  test("a quiet kbd says so", () => {
    expect(renderToString(<Kbd variant="quiet">/</Kbd>)).toBe('<kbd data-slot="kbd" data-variant="quiet">/</kbd>');
    expect(renderToString(<Kbd variant="default">/</Kbd>)).toBe('<kbd data-slot="kbd">/</kbd>');
  });

  test("a table's size goes on its container", () => {
    const compact = renderToString(<Table size="sm" />);
    expect(compact).toBe('<div data-slot="table-container" data-size="sm"><table data-slot="table"></table></div>');
    expect(renderToString(<Table />)).toBe('<div data-slot="table-container"><table data-slot="table"></table></div>');
  });

  test("take render, like ui-sdk's parts", () => {
    render(<CardTitle render={<h2 />}>Downloads</CardTitle>);
    const heading = screen.getByRole("heading", { level: 2, name: "Downloads" });
    expect(heading.getAttribute("data-slot")).toBe("card-title");
  });

  test("a table scrolls in its container", () => {
    render(
      <Table aria-label="Episodes">
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole("table", { name: "Episodes" });
    expect(table.parentElement?.getAttribute("data-slot")).toBe("table-container");
  });

  test("alerts announce unless told otherwise", () => {
    render(
      <>
        <Alert variant="destructive">Playback stopped</Alert>
        <Alert role="status">New episodes Friday</Alert>
      </>,
    );
    expect(screen.getByRole("alert").getAttribute("data-variant")).toBe("destructive");
    expect(screen.getByRole("status").textContent).toBe("New episodes Friday");
  });

  test("a spinner names itself, takes a label, or stays silent", () => {
    render(
      <>
        <Spinner />
        <Spinner aria-label="Loading episodes" />
        <Spinner aria-hidden="true" data-testid="silent" />
        <Skeleton data-testid="skeleton" />
      </>,
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
    expect(screen.getByRole("status", { name: "Loading episodes" })).toBeTruthy();
    const silent = screen.getByTestId("silent");
    expect(silent.hasAttribute("role")).toBe(false);
    expect(silent.hasAttribute("aria-label")).toBe(false);
    expect(screen.getByTestId("skeleton").getAttribute("aria-hidden")).toBe("true");
  });
});
