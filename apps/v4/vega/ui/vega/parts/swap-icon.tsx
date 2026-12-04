import { cloneElement, type ReactElement, type SVGProps } from "react";

type IconElement = ReactElement<SVGProps<SVGSVGElement> & { "data-icon"?: string }>;

/**
 * Two icons stacked in one cell that crossfade when `active` changes, so both the
 * outgoing and incoming icon animate (see motion.css). Inside a pending ui-sdk Button
 * the swap follows `data-pending` instead, with no prop.
 */
export function SwapIcon({ active, icon, activeIcon }: { active?: boolean; icon: IconElement; activeIcon: IconElement }) {
  return (
    <span data-slot="swap-icon" data-active={active ? "" : undefined} aria-hidden="true">
      {cloneElement(icon, { "data-icon": "idle", "aria-hidden": true })}
      {cloneElement(activeIcon, { "data-icon": "active", "aria-hidden": true })}
    </span>
  );
}
