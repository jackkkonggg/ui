"use client";

import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import { Share } from "@phosphor-icons/react/dist/ssr/Share";
import { Trash } from "@phosphor-icons/react/dist/ssr/Trash";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "../ui/menu";

export default function MenuDemo() {
  return (
    <Menu>
      <MenuTrigger>More</MenuTrigger>
      <MenuContent>
        <MenuItem value="play" shortcut="p">
          <MenuItemIcon>
            <Play />
          </MenuItemIcon>
          Play from start
        </MenuItem>
        <MenuItem value="download">
          <MenuItemIcon>
            <DownloadSimple />
          </MenuItemIcon>
          Download
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger>
            <MenuItemIcon>
              <Share />
            </MenuItemIcon>
            Share
          </MenuSubTrigger>
          <MenuSubContent>
            <MenuItem value="copy-link">Copy link</MenuItem>
            <MenuItem value="watch-party">Start a watch party</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Playback</MenuGroupLabel>
          <MenuCheckboxItem value="subtitles" defaultChecked>
            Subtitles
            <MenuItemIndicator keepMounted />
          </MenuCheckboxItem>
          <MenuCheckboxItem value="autoplay">
            Autoplay next episode
            <MenuItemIndicator keepMounted />
          </MenuCheckboxItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem value="remove" destructive>
          <MenuItemIcon>
            <Trash />
          </MenuItemIcon>
          Remove from Continue Watching
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
