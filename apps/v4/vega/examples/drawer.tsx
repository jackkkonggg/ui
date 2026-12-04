import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "../ui/drawer";
import { Switch, SwitchThumb } from "../ui/switch";

export default function DrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger>Playback settings</DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent>
        <div data-slot="grip" aria-hidden />
        <div data-slot="stack">
          <DrawerTitle>Playback</DrawerTitle>
          <DrawerDescription>Applies to everything you watch on this device.</DrawerDescription>
        </div>
        <div data-slot="stack">
          <label data-slot="label">
            Autoplay next episode
            <Switch defaultChecked>
              <SwitchThumb />
            </Switch>
          </label>
          <label data-slot="label">
            Skip intros
            <Switch>
              <SwitchThumb />
            </Switch>
          </label>
        </div>
        <DrawerClose variant="solid" size="lg">
          Done
        </DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}
