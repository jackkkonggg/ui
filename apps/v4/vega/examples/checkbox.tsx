import { Checkbox, CheckboxGroup, CheckboxIndicator } from "../ui/checkbox";
import { CheckboxMark } from "../ui/checkbox-mark";

const episodes = [
  { value: "e1", label: "1. Pilot" },
  { value: "e2", label: "2. The Signal" },
  { value: "e3", label: "3. Static" },
  { value: "e4", label: "4. Night Shift" },
];

export default function CheckboxDemo() {
  return (
    <div data-slot="stack">
      <span id="download-episodes" className="type-mono-label">
        Download for offline
      </span>
      <CheckboxGroup
        aria-labelledby="download-episodes"
        defaultValue={["e1", "e3"]}
        allValues={episodes.map((episode) => episode.value)}
      >
        <label data-slot="label">
          <Checkbox parent>
            <CheckboxIndicator>
              <CheckboxMark />
            </CheckboxIndicator>
          </Checkbox>
          All of season 1
        </label>
        <div data-slot="stack" style={{ paddingInlineStart: "1.5rem" }}>
          {episodes.map((episode) => (
            <label data-slot="label" key={episode.value}>
              <Checkbox value={episode.value}>
                <CheckboxIndicator>
                  <CheckboxMark />
                </CheckboxIndicator>
              </Checkbox>
              {episode.label}
            </label>
          ))}
        </div>
      </CheckboxGroup>
      <span id="caption-size" className="type-mono-label">
        Sizes
      </span>
      <div data-slot="stack" role="group" aria-labelledby="caption-size">
        {(["sm", "md", "lg"] as const).map((size) => (
          <label data-slot="label" key={size}>
            <Checkbox size={size} defaultChecked>
              <CheckboxIndicator>
                <CheckboxMark />
              </CheckboxIndicator>
            </Checkbox>
            Subtitles ({size})
          </label>
        ))}
      </div>
    </div>
  );
}
