import { announce, definePrimitive } from "@ui-sdk/core";

export type CodeBlockCopyButtonOptions = {
  value?: string;
  onCopy?: (value: string) => void;
};

const COPIED_FOR = 2000;

/** Copies `value` to the clipboard, shows a check for two seconds and says "Copied". */
export const codeBlockCopyButton = definePrimitive({
  name: "code-block-copy-button",
  options: { value: "string", onCopy: "callback" },
  state: (_options: CodeBlockCopyButtonOptions) => ({ copied: false }),
  api: (context) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    context.onDestroy(() => clearTimeout(timer));

    return {
      async copy() {
        const { value = "", onCopy } = context.options();
        await navigator.clipboard.writeText(value);
        clearTimeout(timer);
        context.store.set({ copied: true });
        announce("Copied");
        onCopy?.(value);
        timer = setTimeout(() => context.store.set({ copied: false }), COPIED_FOR);
      },
    };
  },
  slots: (slot) => ({
    root: slot<Record<never, never>, { copied: boolean }>({
      state: (state) => ({ copied: state.copied }),
      attrs: (state) => ({
        type: "button",
        "aria-label": "Copy",
        "data-variant": "ghost",
        "data-size": "sm",
        "data-icon-only": "",
        "data-copied": state.copied ? "" : undefined,
      }),
      // A refused clipboard leaves the button as it was; there's nothing to undo.
      press: ({ api }) => api.copy().catch(() => {}),
    }),
  }),
  agent: { actions: ["copy"] },
});
