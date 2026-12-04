"use client";

import { ArrowsOut } from "@phosphor-icons/react/dist/ssr/ArrowsOut";
import { ClosedCaptioning } from "@phosphor-icons/react/dist/ssr/ClosedCaptioning";
import { PictureInPicture } from "@phosphor-icons/react/dist/ssr/PictureInPicture";
import { Rewind } from "@phosphor-icons/react/dist/ssr/Rewind";
import { FastForward } from "@phosphor-icons/react/dist/ssr/FastForward";
import { SpeakerHigh } from "@phosphor-icons/react/dist/ssr/SpeakerHigh";
import { SpeakerSlash } from "@phosphor-icons/react/dist/ssr/SpeakerSlash";
import { Toggle, ToggleIcon } from "../ui/toggle";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "../ui/toolbar";
import { SwapIcon } from "../ui/swap-icon";

export default function ToolbarDemo() {
  return (
    <Toolbar aria-label="Playback">
      <ToolbarGroup aria-label="Seek">
        <ToolbarButton aria-label="Back 10 seconds">
          <Rewind aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton aria-label="Forward 10 seconds">
          <FastForward aria-hidden="true" />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <Toggle aria-label="Mute">
        {(state) => (
          <ToggleIcon>
            <SwapIcon active={state.pressed} icon={<SpeakerHigh />} activeIcon={<SpeakerSlash />} />
          </ToggleIcon>
        )}
      </Toggle>
      <Toggle aria-label="Subtitles" defaultPressed>
        {(state) => (
          <ToggleIcon>
            <SwapIcon active={state.pressed} icon={<ClosedCaptioning />} activeIcon={<ClosedCaptioning weight="fill" />} />
          </ToggleIcon>
        )}
      </Toggle>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Picture in picture">
        <PictureInPicture aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton aria-label="Full screen">
        <ArrowsOut aria-hidden="true" />
      </ToolbarButton>
    </Toolbar>
  );
}
