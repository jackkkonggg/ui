import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import type {} from "vitest/jsdom";
import { DialogBackdrop, DialogFooter, DialogHeader, DialogOverlay } from "../vega/ui/dialog";
import { Slider } from "../vega/ui/slider";
import { RadiusProvider, useRadiusPreference } from "../vega/ui/radius-preference";

const token = "--vega-dimension-radius";
const key = "vega.docs.border-radius";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  jsdom.window.localStorage.clear();
  document.documentElement.style.removeProperty(token);
});

it("composes one thumb per slider value and respects an explicit child", () => {
  const slider = render(<Slider defaultValue={5} aria-label="Volume" />);
  expect(screen.getAllByRole("slider", { name: "Volume" })).toHaveLength(1);
  expect(renderToString(<Slider defaultValue={[10, 80]} />).match(/type="range"/g)).toHaveLength(2);
  slider.rerender(<Slider><span>Custom control</span></Slider>);
  expect(screen.queryAllByRole("slider")).toHaveLength(0);
  expect(screen.getByText("Custom control")).toBeTruthy();
});

it("exports compatible dialog parts that render on the server", () => {
  expect(DialogOverlay).toBe(DialogBackdrop);
  expect(renderToString(<DialogHeader render={<header />}>Header</DialogHeader>)).toContain('<header data-slot="dialog-header"');
  expect(renderToString(<DialogFooter>Footer</DialogFooter>)).toContain('data-slot="dialog-footer"');
});

function RadiusExample() {
  const { radius, setRadius } = useRadiusPreference();
  return <>
    <output>{radius}</output>
    <button onClick={() => setRadius(0)}>Square</button>
    <button onClick={() => setRadius(null)}>Use theme</button>
  </>;
}

it("supports an explicit zero over the consumer default, across remounts and resets", () => {
  vi.stubGlobal("localStorage", jsdom.window.localStorage);
  const root = document.documentElement;
  root.style.setProperty(token, "8px");
  const example = <RadiusProvider><RadiusExample /></RadiusProvider>;
  const first = render(example);
  expect(screen.getByRole("status").textContent).toBe("8");
  fireEvent.click(screen.getByText("Square"));
  expect(root.style.getPropertyValue(token)).toBe("0px");
  expect(window.localStorage.getItem(key)).toBe("0");
  first.unmount();
  expect(root.style.getPropertyValue(token)).toBe("8px");
  render(example);
  expect(screen.getByRole("status").textContent).toBe("0");
  fireEvent.click(screen.getByText("Use theme"));
  expect(screen.getByRole("status").textContent).toBe("8");
  expect(window.localStorage.getItem(key)).toBeNull();
  expect(root.style.getPropertyValue(token)).toBe("8px");
});
