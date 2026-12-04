"use client";

import { List } from "@phosphor-icons/react/dist/ssr/List";
import { SquaresFour } from "@phosphor-icons/react/dist/ssr/SquaresFour";
import { createLocalStorage, createPreference } from "@ui-sdk/core";
import { Preferences, usePreference } from "../ui/preferences";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "../ui/segmented-control";

const episodeView = createPreference({
  values: ["list", "grid"],
  defaultValue: "list",
  attribute: "data-episode-view",
  storage: createLocalStorage("vega-episode-view"),
});

const episodes = [
  { number: "01", title: "Pilot", runtime: "52m", aired: "Mar 3" },
  { number: "02", title: "The Signal", runtime: "47m", aired: "Mar 10" },
  { number: "03", title: "Static", runtime: "49m", aired: "Mar 17" },
  { number: "04", title: "Night Shift", runtime: "51m", aired: "Mar 24" },
];

export default function PreferencesDemo() {
  const { value } = usePreference(episodeView);

  return (
    <Preferences preferences={[episodeView]}>
      <section data-slot="stack" data-episode-board="" aria-labelledby="episodes-heading">
        <div data-slot="row">
          <h3 id="episodes-heading" className="type-heading">
            Episodes
          </h3>
          <SegmentedControl
            aria-label="Episode layout"
            value={value}
            onValueChange={(next) => {
              if (next) episodeView.set(next);
            }}
          >
            <SegmentedControlIndicator />
            <SegmentedControlItem value="list" aria-label="List view">
              <List />
            </SegmentedControlItem>
            <SegmentedControlItem value="grid" aria-label="Grid view">
              <SquaresFour />
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
        <ol data-slot="episodes">
          {episodes.map((episode) => (
            <li key={episode.number}>
              <span data-slot="episode-number" aria-hidden="true">
                {episode.number}
              </span>
              <span data-slot="episode-still" />
              <span data-slot="episode-text">
                <span data-slot="episode-title">{episode.title}</span>
                <span data-slot="episode-meta">
                  {episode.runtime} – {episode.aired}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </Preferences>
  );
}
