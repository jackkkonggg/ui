import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"

import { web } from "./web-catalog.mjs"

const requireWeb = createRequire(new URL("package.json", web))
const { createHighlighter } = await import(
  pathToFileURL(requireWeb.resolve("shiki"))
)
export const highlighter = await createHighlighter({
  themes: ["github-light", "github-dark"],
  langs: ["typescript", "tsx", "css", "python", "json", "shellscript"],
})
export function tokens(input, language) {
  return highlighter
    .codeToTokens(input, {
      lang: language,
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    })
    .tokens.map((line) =>
      line.map((token) => [
        token.content,
        token.htmlStyle?.["--shiki-light"],
        token.htmlStyle?.["--shiki-dark"],
      ])
    )
}

export const palette = {}
const keys = new Map()

// A run pairs a UTF-16 length with a palette key. Newlines let the preview
// read just its first three rows even when the file has thousands of tokens.
export function highlight(code, language = "tsx") {
  const runs = tokens(code, language)
    .map((line) => {
      let result = "",
        previous = "",
        length = 0
      for (const [text, light, dark] of line) {
        assert(light && dark)
        const pair = light + "/" + dark
        if (!keys.has(pair)) {
          const key = "abcdefghijklmnopqrstuvwxyz"[keys.size]
          assert(key, "Too many syntax colors")
          keys.set(pair, key)
          palette[key] = [light, dark]
        }
        const key = keys.get(pair)
        if (text.trim() && key !== previous) {
          if (length) result += length + previous
          length = 0
          previous = key
        }
        if (!previous) previous = key
        length += text.length
      }
      return length ? result + length + previous : ""
    })
    .join("\n")
  return { code, runs }
}
