import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { SkipBack } from "@phosphor-icons/react/dist/ssr/SkipBack";
import { SkipForward } from "@phosphor-icons/react/dist/ssr/SkipForward";
import { Button } from "../ui/button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../ui/button-group";
import { Input } from "../ui/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../ui/menu";

export default function ButtonGroupDemo() {
  return (
    <div data-part-demo="" data-demo-stack="">
      <ButtonGroup aria-label="Episodes">
        <Button iconOnly aria-label="Previous episode">
          <SkipBack />
        </Button>
        <Button>Episode 4</Button>
        <Button iconOnly aria-label="Next episode">
          <SkipForward />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Search">
        <ButtonGroupText>
          <MagnifyingGlass />
        </ButtonGroupText>
        <Input aria-label="Search the library" placeholder="Search the library" />
        <Button>Search</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Download">
        <Button variant="solid">Download</Button>
        <ButtonGroupSeparator />
        <Menu>
          <MenuTrigger iconOnly aria-label="Download options" variant="solid">
            <CaretDown />
          </MenuTrigger>
          <MenuContent>
            <MenuItem value="hd">HD, 1.4 GB</MenuItem>
            <MenuItem value="sd">Standard, 600 MB</MenuItem>
          </MenuContent>
        </Menu>
      </ButtonGroup>
    </div>
  );
}
