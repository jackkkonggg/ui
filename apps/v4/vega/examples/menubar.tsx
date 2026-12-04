"use client";

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../ui/menu";
import { Menubar } from "../ui/menubar";

const speeds = ["0.75×", "1×", "1.25×", "1.5×"];

export default function MenubarDemo() {
  return (
    <Menubar>
      <Menu>
        <MenuTrigger>Playback</MenuTrigger>
        <MenuContent>
          <MenuItem value="play" shortcut="space">
            Play
          </MenuItem>
          <MenuItem value="restart">Restart episode</MenuItem>
          <MenuItem value="next" shortcut="shift+n">
            Next episode
          </MenuItem>
          <MenuSeparator />
          <MenuCheckboxItem value="autoplay" defaultChecked>
            Autoplay
            <MenuItemIndicator keepMounted />
          </MenuCheckboxItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Audio</MenuTrigger>
        <MenuContent>
          <MenuRadioGroup defaultValue="1×">
            <MenuGroupLabel>Speed</MenuGroupLabel>
            {speeds.map((speed) => (
              <MenuRadioItem key={speed} value={speed}>
                {speed}
                <MenuItemIndicator keepMounted />
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem value="subtitles" defaultChecked>
            Subtitles
            <MenuItemIndicator keepMounted />
          </MenuCheckboxItem>
          <MenuCheckboxItem value="stats">
            Stats for nerds
            <MenuItemIndicator keepMounted />
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuItem value="fullscreen" shortcut="f">
            Full screen
          </MenuItem>
        </MenuContent>
      </Menu>
    </Menubar>
  );
}
