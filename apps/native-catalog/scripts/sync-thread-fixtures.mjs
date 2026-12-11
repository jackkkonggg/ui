import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"

import { syncJson } from "./catalog-artifact.mjs"

const web = new URL("../../v4/", import.meta.url)
const read = (path) => readFileSync(new URL(path, web), "utf8")
function tag(n) {
  return ts.isJsxElement(n)
    ? n.openingElement.tagName.getText()
    : ts.isJsxSelfClosingElement(n)
      ? n.tagName.getText()
      : ""
}
function descendants(n, target) {
  const result = []
  function walk(child) {
    if (tag(child) === target) result.push(child)
    ts.forEachChild(child, walk)
  }
  if (n) ts.forEachChild(n, walk)
  return result
}
function attr(n, name) {
  const part =
    n &&
    (n.openingElement ?? n).attributes?.properties.find(
      (p) => p.name?.text === name
    )
  return part?.initializer?.text
}
function content(n) {
  if (!n) return ""
  if (ts.isJsxText(n))
    return n.text
      .replaceAll("&apos;", "'")
      .replaceAll("&amp;", "&")
      .replace(/\s+/g, " ")
  if (ts.isJsxExpression(n))
    return n.expression && ts.isStringLiteralLike(n.expression)
      ? n.expression.text
      : ""
  return (n.children ?? []).map(content).join("").trim()
}
function inGroup(n) {
  for (let parent = n.parent; parent; parent = parent.parent)
    if (tag(parent) === "BubbleGroup") return true
  return false
}
function bubbles(n, longText) {
  return descendants(n, "Bubble").map((b) => {
    const body = descendants(b, "BubbleContent")[0],
      contentNode = descendants(body, "Collapsible")[0]
    const reactions = descendants(b, "BubbleReactions")[0]
    return {
      text: contentNode ? longText : content(body),
      variant: attr(b, "variant") ?? "default",
      end: attr(b, "align") === "end",
      group: inGroup(b),
      reactions: descendants(reactions, "span").map(content).join(" "),
      reactionAlign: attr(reactions, "align"),
      side: attr(reactions, "side"),
      collapsible: !!contentNode,
    }
  })
}
const result = { bubbles: {}, markers: {}, messages: {}, attachments: {} }
for (const family of ["bubble", "marker", "message", "attachment"]) {
  const mdx = read("content/docs/components/ui-sdk/" + family + ".mdx")
  const examples = [
    ...mdx.matchAll(/<ComponentPreview\b[^>]*?name="([^"]+)"/gs),
  ].slice(1)
  for (const [, id] of examples) {
    const raw = read("examples/ui-sdk/" + id + ".tsx")
    const ast = ts.createSourceFile(
      id,
      raw,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    )
    if (family === "bubble")
      result.bubbles[id] = bubbles(
        ast,
        raw.match(/const text = `([\s\S]*?)`/)?.[1]
      )
    if (family === "marker")
      result.markers[id] = descendants(ast, "Marker").map((m) => ({
        text: content(descendants(m, "MarkerContent")[0]),
        variant: attr(m, "variant") ?? "default",
        icon: descendants(m, "MarkerIcon")[0]
          ?.children.find(tag)
          ?.tagName?.text?.replace(/Icon$/, ""),
        vertical: attr(m, "className") === "flex-col",
      }))
    if (family === "message")
      result.messages[id] = descendants(ast, "Message").map((m) => ({
        end: attr(m, "align") === "end",
        avatar: attr(descendants(m, "AvatarImage")[0], "src"),
        reserve: !!descendants(m, "MessageAvatar").length,
        header: content(descendants(m, "MessageHeader")[0]),
        footer: content(descendants(m, "MessageFooter")[0]),
        bubbles: bubbles(m),
        image: attr(descendants(m, "img")[0], "alt"),
        file: content(descendants(m, "AttachmentTitle")[0]),
        detail: content(descendants(m, "AttachmentDescription")[0]),
      }))
    if (family === "attachment") {
      const values = ast.statements
        .filter(ts.isVariableStatement)
        .flatMap((s) => [...s.declarationList.declarations])
      const init = values.find((d) =>
        ["files", "items", "images"].includes(d.name.text)
      )?.initializer
      const array =
        init && (ts.isSatisfiesExpression(init) ? init.expression : init)
      if (array && ts.isArrayLiteralExpression(array))
        result.attachments[id] = array.elements.map((el) =>
          Object.fromEntries(
            el.properties.map((p) => [p.name.text, p.initializer.text])
          )
        )
    }
  }
}
for (const group of Object.values(result))
  for (const [key, rows] of Object.entries(group)) assert(rows.length, key)
syncJson(new URL("../src/demos/thread-fixtures.json", import.meta.url), result)
