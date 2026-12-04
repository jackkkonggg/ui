"use client";

import { FileCode } from "@phosphor-icons/react/dist/ssr/FileCode";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "../ui/code-block";
import { useHighlightedCode } from "../ui/highlight";

const code = `import { Button } from "../ui/button"

export function Play({ onPlay }: { onPlay: () => Promise<void> }) {
  return (
    <Button variant="solid" onClick={onPlay} pendingAnnouncement="Starting">
      Play
    </Button>
  )
}`;

export default function CodeBlockDemo() {
  const lines = useHighlightedCode(code, "tsx");

  return (
    <CodeBlock data-part-demo="wide">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCode />
          play.tsx
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers aria-label="play.tsx">
        {lines.map((line, index) => (
          <CodeBlockLine key={index} variant={index === 4 ? "highlighted" : "default"}>
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
