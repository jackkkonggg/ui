import { createAgent } from "@ui-sdk/react/agent";
import { checkServer, mount } from "@ui-sdk/core/testing";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { CodeBlock, CodeBlockContent, CodeBlockLine } from "../vega/ui/vega/parts/code-block";
import type { CodeBlockDensity } from "../vega/ui/code-block";
import { CodeBlockCopyButton } from "../vega/ui/vega/parts/code-block-copy-button";
import { codeBlockCopyButton } from "../vega/ui/vega/parts/primitives/code-block-copy-button";

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("copy button primitive", () => {
  test("copies its value, shows it copied, then resets", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onCopy = vi.fn();
    const view = mount(codeBlockCopyButton, { value: "pnpm dev", onCopy }, "<root></root>");
    try {
      expect(view.root.getAttribute("aria-label")).toBe("Copy");
      await view.click(view.root);
      expect(writeText).toHaveBeenCalledWith("pnpm dev");
      expect(onCopy).toHaveBeenCalledWith("pnpm dev");
      expect(view.state.copied).toBe(true);
      expect(view.root.hasAttribute("data-copied")).toBe(true);
      expect(view.root.getAttribute("aria-label")).toBe("Copy");

      await vi.advanceTimersByTimeAsync(2000);
      expect(view.state.copied).toBe(false);
      expect(view.root.hasAttribute("data-copied")).toBe(false);
    } finally {
      view.unmount();
    }
  });

  test("a refused clipboard leaves it as it was", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const onCopy = vi.fn();
    const view = mount(codeBlockCopyButton, { value: "secret", onCopy }, "<root></root>");
    try {
      await view.click(view.root);
      expect(view.state.copied).toBe(false);
      expect(onCopy).not.toHaveBeenCalled();
    } finally {
      view.unmount();
    }
  });

  test("renders on the server as a named button", () => {
    const html = checkServer(codeBlockCopyButton, { value: "x" }, "<root></root>");
    expect(html).toContain('data-slot="code-block-copy-button"');
    expect(html).toContain('aria-label="Copy"');
    expect(html).toContain('type="button"');
    expect(html).toContain('data-variant="ghost"');
    expect(html).toContain('data-size="sm"');
    expect(html).toMatch(/ data-icon-only(="")?[ >]/);
  });
});

describe("code block parts", () => {
  test("an agent can copy", async () => {
    const agent = createAgent();
    render(<CodeBlockCopyButton value="make check" />);
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    const entry = agent.snapshot().find((component) => component.component === "code-block-copy-button");
    expect(entry).toMatchObject({ actions: expect.arrayContaining(["copy"]) });
    let result: Awaited<ReturnType<typeof agent.act>> | undefined;
    await act(async () => {
      result = await agent.act({ steps: [{ ref: entry!.ref, action: "copy" }] });
    });
    expect(result?.ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("make check");
  });

  test("the copy button is a button named Copy", async () => {
    render(<CodeBlockCopyButton value="ls" />);
    const button = screen.getByRole("button", { name: "Copy" });
    expect(button.getAttribute("data-icon-only")).toBe("");
    await act(async () => {
      fireEvent.click(button);
    });
    expect(writeText).toHaveBeenCalledWith("ls");
    expect(button.hasAttribute("data-copied")).toBe(true);
  });

  test("line numbers split a string into lines, and blank lines survive a copy", () => {
    const html = renderToString(
      <CodeBlock size="sm" variant="destructive">
        <CodeBlockContent lineNumbers startLine={10}>{"one\n\nthree\n"}</CodeBlockContent>
      </CodeBlock>,
    );
    expect(html).toContain('data-slot="code-block" data-variant="destructive" data-size="sm"');
    expect(html).toContain("counter-reset:line 9");
    expect(html.match(/data-slot="code-block-line"/g)).toHaveLength(3);
    expect(html).toContain('<span data-slot="code-block-line-content">\n</span>');
  });

  test("density writes data-density, and the deprecated size keeps data-size", () => {
    expect(renderToString(<CodeBlock />)).toBe('<div data-slot="code-block"></div>');
    expect(renderToString(<CodeBlock density="sm" />)).toBe('<div data-slot="code-block" data-density="sm"></div>');
    expect(renderToString(<CodeBlock density="md" />)).toBe('<div data-slot="code-block" data-density="md"></div>');
    expect(renderToString(<CodeBlock size="default" />)).toBe('<div data-slot="code-block"></div>');
    expect(renderToString(<CodeBlock density="md" size="sm" />)).toBe('<div data-slot="code-block" data-density="md"></div>');
    expect(renderToString(<CodeBlock density="sm" data-density="md" />)).toBe('<div data-slot="code-block" data-density="md"></div>');
  });

  test("a block mounts with its density", () => {
    render(<CodeBlock density="sm" variant="destructive" data-testid="block" />);
    const block = screen.getByTestId("block");
    expect(block.getAttribute("data-density")).toBe("sm");
    expect(block.getAttribute("data-variant")).toBe("destructive");
  });

  test("density types", () => {
    const sm: CodeBlockDensity = "sm";
    void (<CodeBlock density={sm} />);
    // @ts-expect-error A code block has no xs density.
    void (<CodeBlock density="xs" />);
  });

  test("the content scrolls by keyboard and reads left to right", () => {
    render(
      <CodeBlockContent aria-label="Output" wrap>
        <CodeBlockLine variant="added">+1</CodeBlockLine>
      </CodeBlockContent>,
    );
    const pre = screen.getByLabelText("Output");
    expect(pre.tabIndex).toBe(0);
    expect(pre.getAttribute("dir")).toBe("ltr");
    expect(pre.hasAttribute("data-wrap")).toBe(true);
    expect(pre.querySelector('[data-slot="code-block-line"]')?.getAttribute("data-variant")).toBe("added");
  });
});
