import { Fragment } from "react"
import { TerminalWindow } from "@phosphor-icons/react/dist/ssr/TerminalWindow"
import { CopyText } from "@/components/docs-copy-page"
import { highlightCode } from "@/vega/ui/vega/parts/highlight"

export async function DocsCode({ value, language = "tsx", label }: { value: string; language?: string; label?: string }) {
  const lines = await highlightCode(value, language)
  return (
    <div className="docs-code">
      <div className="docs-code-header">
        <span>{language === "bash" && <TerminalWindow aria-hidden />}{label ?? (language === "tsx" ? "TSX" : language)}</span>
        <CopyText value={value} label={language === "bash" ? "Copy command" : "Copy code"} />
      </div>
      <pre tabIndex={0} aria-label={label ?? language}><code>{lines
        ? lines.map((line, index) => <Fragment key={index}>{index > 0 && "\n"}{line}</Fragment>)
        : value}</code></pre>
    </div>
  )
}
