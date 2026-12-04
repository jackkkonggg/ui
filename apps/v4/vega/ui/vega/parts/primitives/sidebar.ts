import { createChange, definePrimitive, openAttrs, type ChangeDetails } from "@ui-sdk/core";

export type SidebarOptions = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: ChangeDetails<"press" | "imperative">) => void;
};

/**
 * An app's sidebar, open or collapsed to a rail. `open` is controlled like any ui-sdk value:
 * `defaultOpen`, or `open` with `onOpenChange`, whose details can cancel the change.
 */
export const sidebar = definePrimitive({
  name: "sidebar",
  options: { open: "boolean", defaultOpen: "boolean", onOpenChange: "callback" },
  state: (options: SidebarOptions) => ({ open: options.open ?? options.defaultOpen ?? true }),
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api: (context) => {
    const change = createChange(context);
    return {
      setOpen: (open: boolean, event?: Event) =>
        change("open", open, { reason: event ? "press" : "imperative", event }),
      toggle: (event?: Event) =>
        change("open", !context.store.get().open, { reason: event ? "press" : "imperative", event }),
    };
  },
  slots: (slot) => ({
    root: slot<Record<never, never>, { open: boolean }>({
      state: (state) => ({ open: state.open }),
      attrs: (state) => openAttrs(state.open),
    }),
    panel: slot<Record<never, never>, { open: boolean }>({
      state: (state) => ({ open: state.open }),
      attrs: (state, part) => ({ id: `${part.id}-panel`, ...openAttrs(state.open) }),
    }),
    inset: slot({}),
    trigger: slot<{ variant?: string; size?: string }, { open: boolean }>({
      props: { variant: "string", size: "string" },
      state: (state) => ({ open: state.open }),
      attrs: (state, part) => ({
        type: "button",
        "aria-label": state.open ? "Collapse sidebar" : "Expand sidebar",
        "aria-controls": `${part.id}-panel`,
        "data-variant": part.props.variant ?? "ghost",
        "data-size": part.props.size ?? "sm",
      }),
      press: ({ api }, event) => api.toggle(event),
    }),
    "menu-button": slot<{ active?: boolean }, { open: boolean; active: boolean }>({
      props: { active: "boolean" },
      state: (state, part) => ({ open: state.open, active: Boolean(part.props.active) }),
      attrs: (_state, part) => ({ "data-active": part.props.active ? "" : undefined }),
    }),
  }),
  agent: { actions: ["setOpen", "toggle"] },
});
