import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "../ui/scroll-area";

const episodes = Array.from({ length: 24 }, (_, index) => ({
  number: index + 1,
  title: `Episode ${index + 1}`,
  runtime: `${42 + ((index * 7) % 18)}m`,
}));

export default function ScrollAreaDemo() {
  return (
    <ScrollArea style={{ width: "min(20rem, 100%)", height: "16rem" }}>
      <ScrollAreaViewport role="region" aria-label="Episodes">
        <ScrollAreaContent>
          <span className="type-mono-label">Season 1</span>
          <ul data-episode-list>
            {episodes.map((episode) => (
              <li key={episode.number}>
                <span>{episode.title}</span>
                <span>{episode.runtime}</span>
              </li>
            ))}
          </ul>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <div data-slot="top-fade" />
      <div data-slot="bottom-fade" />
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  );
}
