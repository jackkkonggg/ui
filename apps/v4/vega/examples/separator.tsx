import { Separator } from "../ui/separator";

export default function SeparatorDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(22rem, 100%)" }}>
      <div data-slot="stack">
        <strong className="type-heading">Arrival</strong>
        <div data-slot="row">
          <span className="type-caption">2016</span>
          <Separator orientation="vertical" />
          <span className="type-caption">1h 56m</span>
          <Separator orientation="vertical" />
          <span className="type-caption">PG-13</span>
        </div>
      </div>
      <Separator />
      <p className="type-body-sm">
        A linguist is recruited to decode the language of visitors who arrive in twelve ships.
      </p>
    </div>
  );
}
