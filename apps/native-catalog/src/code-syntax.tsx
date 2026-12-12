import { memo } from "react"
import { usePalette } from "@jackkkonggg/vega-native"
import { colors } from "@jackkkonggg/vega-tokens"
import { Text } from "react-native"

import { codeSpans, type HighlightedCode } from "./code-runs"

export const CodeSyntax = memo(function CodeSyntax({
  code,
  runs,
  palette,
}: HighlightedCode) {
  const theme = usePalette() === colors.dark ? 1 : 0
  return Array.from(codeSpans({ code, runs, palette }), (span) =>
    span.colors ? (
      <Text key={span.offset} style={{ color: span.colors[theme] }}>
        {span.text}
      </Text>
    ) : (
      span.text
    )
  )
})
