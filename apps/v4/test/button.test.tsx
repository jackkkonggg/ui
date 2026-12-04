import { button } from "@ui-sdk/core/button";
import { checkServer } from "@ui-sdk/core/testing";
import * as sdk from "@ui-sdk/react/button";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { Button, type ButtonProps } from "../vega/ui/vega/parts/button";
import { ButtonGroup } from "../vega/ui/vega/parts/button-group";
import * as entry from "../vega/ui/button";
import type { ButtonVariant, ControlSize, GroupVariant } from "../vega/ui/vega/parts/variants";

const variants: ButtonVariant[] = ["secondary", "solid", "ghost", "outline", "link", "destructive"];
const sizes: ControlSize[] = ["sm", "md", "lg"];
const groupVariants: GroupVariant[] = ["secondary", "solid", "ghost", "outline"];

describe("Button", () => {
  test("writes no look attributes without props, like ui-sdk's", () => {
    render(<Button>Play</Button>);
    const el = screen.getByRole("button", { name: "Play" });
    expect(el.hasAttribute("data-variant")).toBe(false);
    expect(el.hasAttribute("data-size")).toBe(false);
    expect(el.hasAttribute("data-icon-only")).toBe(false);
  });

  test("href renders one named anchor with native link props and Vega's look", () => {
    const ref = createRef<HTMLAnchorElement>();
    const { container } = render(
      <Button
        href="/auth/google?next=%2Flogs"
        target="_blank"
        rel="noopener"
        ref={ref}
        variant="solid"
        onClick={(event) => {
          event.preventDefault();
          expect(event.currentTarget.href).toBe(ref.current?.href);
        }}
      >
        Continue with Google <svg aria-hidden><title>Arrow</title></svg>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Continue with Google" });
    expect(container.querySelectorAll("a, button")).toHaveLength(1);
    expect(ref.current).toBe(link);
    expect(link.getAttribute("href")).toBe("/auth/google?next=%2Flogs");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
    expect(link.getAttribute("data-slot")).toBe("button");
    expect(link.getAttribute("data-variant")).toBe("solid");
    expect(fireEvent.click(link)).toBe(false);
  });

  test("href and render links share server markup and disabled behavior", () => {
    const onClick = vi.fn();
    const shorthand = <Button href="#help" disabled onClick={onClick}>Help</Button>;
    const explicit = <Button render={<a href="#help" />} disabled onClick={onClick}>Help</Button>;
    const serverLink = (html: string) => new DOMParser().parseFromString(html, "text/html").querySelector("a");
    const link = serverLink(renderToString(shorthand));
    expect(link?.getAttribute("href")).toBe("#help");
    expect(link?.isEqualNode(serverLink(renderToString(explicit)))).toBe(true);

    for (const element of [shorthand, explicit]) {
      const { unmount } = render(element);
      const link = screen.getByText("Help");
      expect(link.tagName).toBe("A");
      expect(link.getAttribute("tabindex")).toBe("-1");
      expect(fireEvent.click(link)).toBe(false);
      expect(onClick).not.toHaveBeenCalled();
      unmount();
    }
  });

  test("a native submit button still submits its form through a render callback", () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" render={(props) => <button {...props} />}>Save</Button>
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  test("rejects conflicting render targets", () => {
    // @ts-expect-error href and render each choose the element
    const conflict = <Button href="#one" render={<a href="#two" />}>Go</Button>;
    expect(() => renderToString(conflict)).toThrow("either href or render");
  });

  test("existing typed button wrappers and typed link props can be spread into Button", () => {
    interface SubmitProps extends ButtonProps {
      label: string;
    }
    interface DerivedProps extends ComponentProps<typeof Button> {
      label: string;
    }
    function Submit({ label, ...props }: SubmitProps) {
      return <Button {...props}>{label}</Button>;
    }
    const submit: DerivedProps = { label: "Save", type: "submit" };
    const link: ButtonProps<"a"> = { href: "#logs", children: "Logs" };
    render(<><Submit {...submit} /><Button {...link} /></>);
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("submit");
    expect(screen.getByRole("link", { name: "Logs" }).getAttribute("href")).toBe("#logs");
  });

  test("every value writes its attribute, defaults included", () => {
    for (const variant of variants) {
      render(<Button variant={variant}>{variant}</Button>);
      expect(screen.getByRole("button", { name: variant }).getAttribute("data-variant")).toBe(variant);
    }
    for (const size of sizes) {
      render(<Button size={size}>{size}</Button>);
      expect(screen.getByRole("button", { name: size }).getAttribute("data-size")).toBe(size);
    }
    render(
      <Button iconOnly aria-label="Add">
        <svg />
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Add" }).getAttribute("data-icon-only")).toBe("");
    render(<Button iconOnly={false}>Off</Button>);
    expect(screen.getByRole("button", { name: "Off" }).hasAttribute("data-icon-only")).toBe(false);
  });

  test("a raw data attribute beats the prop", () => {
    render(
      <Button size="lg" data-size="sm" variant="ghost" data-variant="solid">
        Raw
      </Button>,
    );
    const el = screen.getByRole("button", { name: "Raw" });
    expect(el.getAttribute("data-size")).toBe("sm");
    expect(el.getAttribute("data-variant")).toBe("solid");
  });

  test("still clicks, and goes pending on a promise", async () => {
    let finish!: () => void;
    const onClick = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(
      <Button variant="outline" size="sm" onClick={onClick}>
        Save
      </Button>,
    );
    const el = screen.getByRole("button", { name: "Save" });
    await act(async () => fireEvent.click(el));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(el.hasAttribute("data-pending")).toBe(true);
    await act(async () => finish());
    expect(el.hasAttribute("data-pending")).toBe(false);
  });

  test("renders on the server", () => {
    expect(renderToString(<Button>Play</Button>)).not.toMatch(/data-(variant|size|icon-only)/);
    const html = renderToString(
      <Button variant="secondary" size="md" iconOnly aria-label="Add">
        <svg />
      </Button>,
    );
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-icon-only=""');
    expect(renderToString(<Button size="lg" data-size="sm">Raw</Button>)).toContain('data-size="sm"');
  });

  test("ui-sdk's primitive keeps the author's look attributes", () => {
    const html = checkServer(button, {}, `<root data-variant="outline" data-size="lg" data-icon-only="">Go</root>`);
    expect(html).toContain('data-variant="outline"');
    expect(html).toContain('data-size="lg"');
    expect(html).toMatch(/ data-icon-only[ >]/);
  });

  test("the entry swaps in Vega's Button and keeps the rest of ui-sdk's", () => {
    expect(entry.Button).toBe(Button);
    expect(entry.Button).not.toBe(sdk.Button);
    for (const key of Object.keys(sdk)) {
      if (key === "Button") continue;
      expect(entry[key as keyof typeof entry]).toBe(sdk[key as keyof typeof sdk]);
    }
  });

  test("types narrow to the scale", () => {
    const ok = <Button size="sm" variant="link" iconOnly />;
    // @ts-expect-error not a step
    const xl = <Button size="xl" />;
    // @ts-expect-error not a look
    const primary = <Button variant="primary" />;
    expect([ok, xl, primary]).toHaveLength(3);
  });
});

describe("ButtonGroup", () => {
  test("writes no look attributes without props", () => {
    render(<ButtonGroup aria-label="Plain" />);
    const group = screen.getByRole("group", { name: "Plain" });
    expect(group.hasAttribute("data-size")).toBe(false);
    expect(group.hasAttribute("data-variant")).toBe(false);
  });

  test("every value writes its attribute, defaults included", () => {
    for (const size of sizes) {
      render(<ButtonGroup aria-label={size} size={size} />);
      expect(screen.getByRole("group", { name: size }).getAttribute("data-size")).toBe(size);
    }
    for (const variant of groupVariants) {
      render(<ButtonGroup aria-label={variant} variant={variant} />);
      expect(screen.getByRole("group", { name: variant }).getAttribute("data-variant")).toBe(variant);
    }
  });

  test("a raw data attribute beats the prop, and a child keeps its own", () => {
    render(
      <ButtonGroup aria-label="Raw" size="lg" data-size="sm" variant="ghost" data-variant="outline">
        <Button size="md" variant="secondary">
          Child
        </Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Raw" });
    expect(group.getAttribute("data-size")).toBe("sm");
    expect(group.getAttribute("data-variant")).toBe("outline");
    const child = screen.getByRole("button", { name: "Child" });
    expect(child.getAttribute("data-size")).toBe("md");
    expect(child.getAttribute("data-variant")).toBe("secondary");
  });

  test("its buttons still click", async () => {
    const onClick = vi.fn();
    render(
      <ButtonGroup aria-label="Episodes" size="sm">
        <Button onClick={onClick}>Next</Button>
      </ButtonGroup>,
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Next" })));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("renders on the server", () => {
    expect(renderToString(<ButtonGroup aria-label="Plain" />)).not.toMatch(/data-(variant|size)=/);
    const html = renderToString(<ButtonGroup aria-label="Looks" size="md" variant="secondary" />);
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('data-orientation="horizontal"');
  });

  test("types narrow to the group's looks", () => {
    const ok = <ButtonGroup size="lg" variant="outline" />;
    // @ts-expect-error a group of links isn't a control row
    const link = <ButtonGroup variant="link" />;
    // @ts-expect-error a destructive group would recolour every child's ring
    const destructive = <ButtonGroup variant="destructive" />;
    expect([ok, link, destructive]).toHaveLength(3);
  });
});
