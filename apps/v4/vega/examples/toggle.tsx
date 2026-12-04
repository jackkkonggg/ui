"use client";

import { BookmarkSimple } from "@phosphor-icons/react/dist/ssr/BookmarkSimple";
import { Heart } from "@phosphor-icons/react/dist/ssr/Heart";
import { Toggle, ToggleGroup, ToggleIcon } from "../ui/toggle";
import { SwapIcon } from "../ui/swap-icon";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export default function ToggleDemo() {
  return (
    <div data-slot="stack">
      <div data-slot="row">
        <Toggle>
          {(state) => (
            <>
              <ToggleIcon>
                <SwapIcon active={state.pressed} icon={<Heart />} activeIcon={<Heart weight="fill" />} />
              </ToggleIcon>
              Favourite
            </>
          )}
        </Toggle>
        <Toggle iconOnly aria-label="Add to watchlist" defaultPressed>
          {(state) => (
            <ToggleIcon>
              <SwapIcon active={state.pressed} icon={<BookmarkSimple />} activeIcon={<BookmarkSimple weight="fill" />} />
            </ToggleIcon>
          )}
        </Toggle>
      </div>
      <ToggleGroup aria-label="Subtitle size" defaultValue={["medium"]} deselectable={false}>
        {sizes.map((size) => (
          <Toggle key={size.value} value={size.value}>
            {size.label}
          </Toggle>
        ))}
      </ToggleGroup>
    </div>
  );
}
