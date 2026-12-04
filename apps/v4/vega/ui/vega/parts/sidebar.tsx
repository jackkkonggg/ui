"use client";

import {
  createParts,
  mergeProps,
  renderElement,
  usePart,
  usePrimitive,
  type PartProps,
  type PrimitiveHandle,
} from "@ui-sdk/react/primitive";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { cloneElement, createContext, use, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { sidebar, type SidebarOptions } from "./primitives/sidebar";
import { lookAttrs, type ButtonLookProps } from "./variants";

const parts = createParts(sidebar, {
  panel: "aside",
  inset: "main",
  trigger: "button",
  "menu-button": "button",
});

const SidebarContext = createContext<PrimitiveHandle<typeof sidebar> | null>(null);

/**
 * Holds whether the sidebar is open, and lays the panel and the inset out side by side.
 * `defaultOpen`, or `open` with `onOpenChange`, like every ui-sdk value.
 */
export function SidebarProvider({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: SidebarOptions & Omit<PartProps<"div", { open: boolean }>, "defaultValue">) {
  const handle = usePrimitive(sidebar, { open, defaultOpen, onOpenChange });
  return <SidebarContext value={handle}>{usePart(handle, "root", {}, props, "div")}</SidebarContext>;
}

/** Whether the sidebar is open, with its `setOpen` and `toggle`, inside the provider. */
export function useSidebar() {
  const handle = use(SidebarContext);
  if (!handle) throw new Error("useSidebar must be used inside a SidebarProvider");
  const open = useSyncExternalStore(
    handle.instance.subscribe,
    () => handle.instance.get().open,
    () => handle.state.open,
  );
  return { open, setOpen: handle.api.setOpen, toggle: handle.api.toggle };
}

/** The sidebar itself, an `aside`. Name it with `aria-label`. */
export const Sidebar = parts.Panel;

/** The page's `main` beside the sidebar. */
export const SidebarInset = parts.Inset;

export type SidebarTriggerProps = Omit<ComponentProps<typeof parts.Trigger>, "variant" | "size"> & ButtonLookProps;

/**
 * A button that opens and collapses the sidebar, naming itself for each. Small and ghost
 * unless `variant` or `size` says otherwise; `iconOnly` squares it.
 */
export function SidebarTrigger({ variant, size, iconOnly, ...props }: SidebarTriggerProps) {
  const raw = props as { "data-variant"?: string; "data-size"?: string };
  return (
    <parts.Trigger
      {...lookAttrs({ iconOnly })}
      {...props}
      variant={raw["data-variant"] ?? variant}
      size={raw["data-size"] ?? size}
    />
  );
}

export function SidebarHeader({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "sidebar-header", ...props }, render);
}

export function SidebarContent({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "sidebar-content", ...props }, render);
}

export function SidebarFooter({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "sidebar-footer", ...props }, render);
}

export function SidebarGroup({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "sidebar-group", ...props }, render);
}

export function SidebarGroupLabel({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "sidebar-group-label", ...props }, render);
}

export function SidebarMenu({ render, ...props }: PartProps<"ul">) {
  return renderElement("ul", { "data-slot": "sidebar-menu", ...props }, render);
}

export function SidebarMenuItem({ render, ...props }: PartProps<"li">) {
  return renderElement("li", { "data-slot": "sidebar-menu-item", ...props }, render);
}

type MenuButtonProps = ComponentProps<typeof parts.MenuButton> & {
  /** Names the row beside the rail while the sidebar is collapsed. */
  tooltip?: ReactNode;
};

type MenuButtonState = { open: boolean; active: boolean };

/**
 * A row of the menu: an icon, then its label in a span. A button by default; for a link,
 * pass `render={<a href="…" />}`, and `aria-current="page"` on the current one.
 */
export function SidebarMenuButton({ tooltip, render, ...props }: MenuButtonProps) {
  const element = (own: Record<string, unknown>, state: MenuButtonState) => {
    if (typeof render === "function") return render(own, state);
    if (render) return cloneElement(render, mergeProps(own, render.props));
    return <button type="button" {...own} />;
  };
  return (
    <parts.MenuButton
      {...props}
      render={(own, state: MenuButtonState) =>
        tooltip ? (
          <Tooltip type="label" disabled={state.open}>
            <TooltipTrigger render={element(own, state)} />
            <TooltipContent side="right">{tooltip}</TooltipContent>
          </Tooltip>
        ) : (
          element(own, state)
        )
      }
    />
  );
}
