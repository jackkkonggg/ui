import { Resizable, ResizableHandle, ResizablePanel } from "../ui/resizable";

export default function ResizableDemo() {
  return (
    <Resizable style={{ width: "min(34rem, 100%)" }}>
      <ResizablePanel defaultSize={35} minSize={20}>
        <span className="type-mono-label">Up next</span>
        <ul>
          <li>Half Loop</li>
          <li>In Perpetuity</li>
          <li>The You You Are</li>
        </ul>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize queue" />
      <ResizablePanel defaultSize={65} minSize={40}>
        <Resizable orientation="vertical">
          <ResizablePanel defaultSize={60} minSize={30}>
            <span className="type-mono-label">Now playing</span>
            <p>Severance · S1 E2</p>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize chat" />
          <ResizablePanel defaultSize={40} minSize={30}>
            <span className="type-mono-label">Watch party chat</span>
            <p>3 friends watching</p>
          </ResizablePanel>
        </Resizable>
      </ResizablePanel>
    </Resizable>
  );
}
