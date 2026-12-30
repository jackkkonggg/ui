import { execFileSync } from "node:child_process"
import { lstatSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { expect, it } from "vitest"

const source =
  /\.(?:[cm]?[jt]sx?|css|s[ac]ss|swift|[mh]|mm|strings|xcstrings|kt|mdx?|jsonc?|html?|svg|txt|astro|vue|svelte|ya?ml|snap|sh|webmanifest)$/i
// Literal characters, Unicode and CSS escapes, then HTML character references.
const forbidden =
  /[\u2022\u00b7]|\\(?:u(?:2022|00b7|\{0*(?:2022|b7)\})|xb7|0*(?:2022|b7)(?![\da-f]))|&(?:(?:bull|bullet|middot|centerdot);|#0*(?:8226|183)(?!\d)|#x0*(?:2022|b7)(?![\da-f]))/i

it("rejects bullets and middle dots with or without spaces", () => {
  for (const text of [
    "Ready \u2022 Today",
    "A\u00b7B",
    'placeholder="\u2022\u2022\u2022"',
    "\\u2022",
    "\\u{2022}",
    "\\u00b7",
    "\\xB7",
    'content: "\\002022"',
    "\\b7 ",
    "&bull;",
    "&bullet;",
    "&middot;",
    "&CenterDot;",
    "&#08226;",
    "&#x2022;",
    "&#183;",
    "&#x00b7;",
  ]) {
    expect(text).toMatch(forbidden)
  }
  expect("v2.1.3, last seen 3 min ago | &#1830;").not.toMatch(forbidden)
})

it("keeps authored UI text, docs and generated examples free of bullets and middle dots", () => {
  const root = resolve(import.meta.dirname, "../../..")
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }
  ).split("\0")
  const violations: string[] = []
  for (const file of files) {
    if (
      !source.test(file) ||
      file === "apps/v4/registry/vega-separators.test.ts"
    )
      continue
    const path = resolve(root, file)
    if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) continue
    let content = readFileSync(path, "utf8")
    if (!forbidden.test(content)) continue
    // Preserve the middle dots in the verbatim create-gatsby prompt.
    if (file === "apps/v4/content/docs/installation/gatsby.mdx") {
      content = content.replace(
        /^```txt showLineNumbers\n✔ What would you like to call your site\?\n[^`]*\n```$/m,
        (prompt) => prompt.replaceAll("\u00b7", "")
      )
    }
    for (const [index, line] of content.split("\n").entries()) {
      if (forbidden.test(line)) violations.push(file + ":" + (index + 1))
    }
  }
  expect(
    violations,
    "Use spacing, a thin rule or a comma between facts."
  ).toEqual([])
})
