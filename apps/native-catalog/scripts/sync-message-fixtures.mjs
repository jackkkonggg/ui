import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"

import { syncJson } from "./catalog-artifact.mjs"

const names = [
  "anchoring",
  "group-chat",
  "previous-context",
  "streaming",
  "opening-position",
  "load-history",
  "animation",
  "commands",
  "visibility",
  "scrollable",
]
function literal(node) {
  if (ts.isSatisfiesExpression(node)) return literal(node.expression)
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.map((p) => [p.name.text, literal(p.initializer)])
    )
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  throw Error("Unsupported fixture " + node.getText())
}
function extract(name) {
  const text = readFileSync(
    new URL(
      "../../v4/examples/ui-sdk/message-scroller-" + name + ".tsx",
      import.meta.url
    ),
    "utf8"
  )
  const source = ts.createSourceFile(
    name + ".tsx",
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const declarations = source.statements
    .filter(ts.isVariableStatement)
    .flatMap((v) => [...v.declarationList.declarations])
  function find(key) {
    return declarations.find((item) => item.name.text === key)?.initializer
  }
  const strings = (tag) =>
    text
      .match(new RegExp("<" + tag + ">([\\s\\S]*?)</" + tag + ">"))?.[1]
      ?.trim()
      .replace(/\s+/g, " ")
  const note = [
    ...text.matchAll(
      /<div className="[^"]*px-0\.5 text-center text-xs[^"]*">([\s\S]*?)<\/div>/g
    ),
  ]
    .at(-1)[1]
    .trim()
    .replace(/\s+/g, " ")
  let messages = []
  const chain = find("chat")
  if (chain) {
    function readChat(node) {
      if (
        !ts.isCallExpression(node) ||
        !ts.isPropertyAccessExpression(node.expression)
      )
        return
      readChat(node.expression.expression)
      const role = node.expression.name.text
      if (role === "user" || role === "assistant")
        messages.push({
          id: node.arguments[1]
            ? literal(node.arguments[1]).id
            : name + "-" + (messages.length + 1),
          role,
          text: literal(node.arguments[0]),
        })
    }
    readChat(chain)
  } else if (name === "anchoring") messages = literal(find("scriptedMessages"))
  else if (name === "group-chat")
    messages = [
      ...literal(find("initialItems")),
      literal(find("rockyMarker")),
      literal(find("rockyMessage")),
    ]
  else if (name === "opening-position") messages = literal(find("messages"))
  else if (name === "scrollable") {
    const templates = [
      ...text.matchAll(
        /`(Review scroll checkpoint |Checkpoint )\$\{index \+ 1\}([^`]*)`/g
      ),
    ]
    assert.equal(templates.length, 2)
    messages = Array.from({ length: 12 }, (_, i) => {
      const t = templates[i % 2]
      return {
        id: name + "-" + (i + 1),
        role: i % 2 ? "assistant" : "user",
        text: t[1] + (i + 1) + t[2].replaceAll("\\n", "\n"),
      }
    })
  }
  assert(
    messages.length && strings("CardTitle") && strings("CardDescription"),
    name
  )
  return {
    title: strings("CardTitle"),
    description: strings("CardDescription"),
    emptyTitle: strings("EmptyTitle") ?? "",
    emptyDescription: strings("EmptyDescription") ?? "",
    note,
    messages,
  }
}
const data = Object.fromEntries(names.map((name) => [name, extract(name)]))
syncJson(new URL("../src/demos/scroller-fixtures.json", import.meta.url), data)
console.log(names.length + " web message-scroller fixtures")
