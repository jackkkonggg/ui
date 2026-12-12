export type Snippet = { code: string; runs: string }
export type Palette = Record<string, string[]>
export type HighlightedCode = Snippet & { palette: Palette }
export type SourceFile = HighlightedCode & { path: string }

export function* codeSpans({ code, runs, palette }: HighlightedCode) {
  let offset = 0
  for (const match of runs.matchAll(/(\d+)([a-z])|\n/g)) {
    if (match[0] === "\n") {
      if (code[offset] !== "\n") throw new Error("Misaligned syntax line")
      yield { offset, text: "\n", colors: null }
      offset++
    } else {
      const end = offset + Number(match[1])
      const colors = palette[match[2]]
      if (!colors || end > code.length) throw new Error("Invalid syntax span")
      yield { offset, text: code.slice(offset, end), colors }
      offset = end
    }
  }
  if (offset !== code.length) throw new Error("Incomplete syntax coverage")
}

export function previewLines({ code, runs, palette }: HighlightedCode) {
  const styles = runs.split("\n", 3)
  return code.split("\n", 3).map((line, i) => ({
    code: line,
    runs: styles[i],
    palette,
  }))
}
