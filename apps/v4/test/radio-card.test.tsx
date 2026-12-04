import { act, fireEvent, render, screen } from "@testing-library/react";
import { radioGroup } from "@ui-sdk/core/radio";
import { checkServer, mount } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { RadioCard, RadioGroup } from "../vega/ui/radio";

describe("RadioCard", () => {
  test("selecting a card's details changes the submitted group value", () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <RadioGroup name="grant" defaultValue="session" aria-label="Grant" onValueChange={onChange}>
          <RadioCard value="session" label="Session" />
          <RadioCard value="weekly" label="Weekly" description="Restore the weekly limit." aria-describedby="expiry">
            <span>2 uses left</span>
          </RadioCard>
        </RadioGroup>
        <span id="expiry">Expires Friday.</span>
      </form>,
    );
    const session = screen.getByRole("radio", { name: "Session", checked: true });
    const weekly = screen.getByRole("radio", {
      name: "Weekly", description: "Restore the weekly limit. 2 uses left Expires Friday.",
    });
    expect(session.hasAttribute("aria-describedby")).toBe(false);
    fireEvent.click(screen.getByText("2 uses left"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("weekly", expect.anything());
    expect(weekly.getAttribute("aria-checked")).toBe("true");
    expect(session.getAttribute("aria-checked")).toBe("false");
    expect(new FormData(container.querySelector("form")!).get("grant")).toBe("weekly");
  });

  test("keeps read-only and disabled choices selected without changing the group", () => {
    const onChange = vi.fn();
    for (const state of ["disabled", "readOnly"] as const) {
      const { unmount } = render(
        <RadioGroup aria-label="Grant" defaultValue="session" onValueChange={onChange} {...{ [state]: true }}>
          <RadioCard value="session" label="Session" />
          <RadioCard value="weekly" label="Weekly" />
        </RadioGroup>,
      );
      fireEvent.click(screen.getByText("Weekly"));
      const checked = screen.getByRole("radio", { name: "Session", checked: true });
      expect(checked.hasAttribute(`data-${state.toLowerCase()}`)).toBe(true);
      expect(checked.querySelector('[data-slot="radio-indicator"]')).toBeNull();
      expect(onChange).not.toHaveBeenCalled();
      unmount();
    }
  });

  test("keeps the group keyboard behavior and skips a disabled card", () => {
    render(
      <RadioGroup aria-label="Quality" defaultValue="standard">
        <RadioCard value="standard" label="Standard" />
        <RadioCard value="ultra" label="Ultra HD" disabled />
        <RadioCard value="high" label="High" />
      </RadioGroup>,
    );
    const standard = screen.getByRole("radio", { name: "Standard" });
    const high = screen.getByRole("radio", { name: "High" });
    act(() => standard.focus());
    fireEvent.keyDown(standard, { key: "ArrowDown" });
    expect(document.activeElement).toBe(high);
    expect(high.getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(high, { key: "ArrowUp" });
    expect(document.activeElement).toBe(standard);
    expect(standard.getAttribute("aria-checked")).toBe("true");
  });

  test("the native form and accessible details survive server rendering", () => {
    const html = renderToString(
      <Field invalid>
        <FieldLabel>Grant</FieldLabel>
        <RadioGroup name="grant" defaultValue="a">
          <RadioCard value="a" label="Session" description="Restore the session." size="lg" />
        </RadioGroup>
      </Field>,
    );
    const document = new DOMParser().parseFromString(html, "text/html");
    const card = document.querySelector('[role="radio"]')!;
    expect(card.closest('[data-slot="field"][data-invalid]')).toBeTruthy();
    expect(card.getAttribute("aria-label")).toBe("Session");
    expect(card.getAttribute("data-size")).toBe("lg");
    expect(card.getAttribute("data-variant")).toBe("card");
    expect(document.getElementById(card.getAttribute("aria-describedby")!)?.textContent?.trim()).toBe("Restore the session.");
    expect(document.querySelector('input[type="radio"][name="grant"]:checked')?.getAttribute("value")).toBe("a");
  });

  test("the core renderer keeps the card variant through server rendering and mounting", async () => {
    const markup = '<group aria-label="Quality"><root value="high" data-variant="card">High</root></group>';
    expect(checkServer(radioGroup, {}, markup)).toContain('data-variant="card"');
    const view = mount(radioGroup, {}, markup);
    try {
      const card = view.root.querySelector<HTMLElement>('[data-variant="card"]')!;
      await view.click(card);
      expect(view.state.value).toBe("high");
    } finally {
      view.unmount();
    }
  });

  test("the agent can choose an option from the named group", async () => {
    const agent = createAgent();
    render(
      <RadioGroup aria-label="Download quality" defaultValue="standard">
        <RadioCard value="standard" label="Standard" />
        <RadioCard value="high" label="High" description="For offline viewing." />
      </RadioGroup>,
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    const snapshot = agent.snapshot();
    const group = snapshot.find((entry) => entry.label === "Download quality" && !entry.offPage);
    const high = group?.items?.find((item) => item.label === "High For offline viewing.");
    expect(high).toBeTruthy();
    await act(async () => {
      const result = await agent.act({ steps: [{ ref: group!.ref, action: "setValue", args: [high!.value] }] });
      expect(result.ok, result.error?.message).toBe(true);
    });
    expect(screen.getByRole("radio", { name: "High" }).getAttribute("aria-checked")).toBe("true");
  });
});
