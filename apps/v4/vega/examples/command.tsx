import { ClockCounterClockwise } from "@phosphor-icons/react/dist/ssr/ClockCounterClockwise";
import { Compass } from "@phosphor-icons/react/dist/ssr/Compass";
import { Gear } from "@phosphor-icons/react/dist/ssr/Gear";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { Television } from "@phosphor-icons/react/dist/ssr/Television";
import { User } from "@phosphor-icons/react/dist/ssr/User";
import { Users } from "@phosphor-icons/react/dist/ssr/Users";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "../ui/command";

const browse = [
  { value: "continue", label: "Continue watching", icon: ClockCounterClockwise },
  { value: "discover", label: "Discover", icon: Compass },
  { value: "live", label: "Live TV", icon: Television },
  { value: "watch-party", label: "Start a watch party", icon: Users, disabled: true },
];

const account = [
  { value: "profile", label: "Profile", icon: User, shortcut: "mod+p" },
  { value: "settings", label: "Settings", icon: Gear, shortcut: "mod+," },
];

export default function CommandDemo() {
  return (
    <Command style={{ width: "min(24rem, 100%)" }}>
      <div data-slot="row">
        <MagnifyingGlass aria-hidden="true" />
        <CommandInput aria-label="Search Vega" placeholder="Search titles, pages and settings…" />
      </div>
      <CommandEmpty>Nothing matches that search.</CommandEmpty>
      <CommandList>
        <CommandGroup>
          <CommandGroupLabel>Browse</CommandGroupLabel>
          {browse.map((item) => (
            <CommandItem key={item.value} value={item.value} disabled={item.disabled}>
              <CommandItemIcon>
                <item.icon />
              </CommandItemIcon>
              <span>{item.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup>
          <CommandGroupLabel>Account</CommandGroupLabel>
          {account.map((item) => (
            <CommandItem key={item.value} value={item.value} shortcut={item.shortcut}>
              <CommandItemIcon>
                <item.icon />
              </CommandItemIcon>
              <span>{item.label}</span>
              <CommandShortcut />
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
