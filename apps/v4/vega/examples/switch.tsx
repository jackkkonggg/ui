import { Switch, SwitchThumb } from "../ui/switch";

export default function SwitchDemo() {
  return (
    <div data-slot="stack">
      <label data-slot="label">
        <Switch defaultChecked>
          <SwitchThumb />
        </Switch>
        Autoplay next episode
      </label>
      <label data-slot="label">
        <Switch>
          <SwitchThumb />
        </Switch>
        Autoplay previews while browsing
      </label>
      <label data-slot="label">
        <Switch disabled>
          <SwitchThumb />
        </Switch>
        Download on mobile data
      </label>
      {(["sm", "md", "lg"] as const).map((size) => (
        <label data-slot="label" key={size}>
          <Switch size={size} defaultChecked>
            <SwitchThumb />
          </Switch>
          Switch ({size})
        </label>
      ))}
    </div>
  );
}
