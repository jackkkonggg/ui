import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../ui/collapsible";

const episodes = [
  { title: "Good News About Hell", runtime: "57m" },
  { title: "Half Loop", runtime: "54m" },
  { title: "In Perpetuity", runtime: "50m" },
];

export default function CollapsibleDemo() {
  return (
    <Collapsible style={{ width: "min(22rem, 100%)" }}>
      <CollapsibleTrigger>
        <span>
          <span>Severance · Season 1</span>
          <span data-slot="hint">3 episodes downloaded</span>
        </span>
      </CollapsibleTrigger>
      <CollapsiblePanel>
        {episodes.map((episode) => (
          <div data-slot="row" key={episode.title}>
            <span>{episode.title}</span>
            <span>{episode.runtime}</span>
          </div>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  );
}
