import { Button } from "./controls"
import { Panel, Text, usePalette } from "./foundations"
import { ScrollFadeView } from "./scroll-fade"

export function CodeBlock({
  code,
  language,
  onCopy,
}: {
  code: string
  language?: string
  onCopy?: (code: string) => void
}) {
  const p = usePalette()
  return (
    <Panel style={{ gap: 8, backgroundColor: p.muted }}>
      {language && <Text type="metadata">{language}</Text>}
      <ScrollFadeView horizontal>
        <Text selectable type="metadata">
          {code}
        </Text>
      </ScrollFadeView>
      {onCopy && <Button onClick={() => onCopy(code)}>Copy code</Button>}
    </Panel>
  )
}
