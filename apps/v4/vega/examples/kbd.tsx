import { Kbd, KbdGroup } from "../ui/kbd";

const shortcuts = [
  { keys: ["Space"], action: "Play or pause" },
  { keys: ["←", "→"], action: "Back or forward 10 seconds" },
  { keys: ["F"], action: "Full screen" },
  { keys: ["⌘", "K"], action: "Search" },
];

export default function KbdDemo() {
  return (
    <div data-part-demo="">
      <dl data-shortcut-list="">
        {shortcuts.map((shortcut) => (
          <div key={shortcut.action}>
            <dt>{shortcut.action}</dt>
            <dd>
              <KbdGroup>
                {shortcut.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </KbdGroup>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        Jump between sections with <Kbd variant="quiet">1</Kbd> to <Kbd variant="quiet">4</Kbd>.
      </p>
    </div>
  );
}
