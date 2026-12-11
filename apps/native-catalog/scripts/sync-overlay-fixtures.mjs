import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"

import { syncJson } from "./catalog-artifact.mjs"
import { searchFixtures } from "./search-fixtures.mjs"

const web = new URL("../../v4/", import.meta.url)
const target = new URL("../src/demos/", import.meta.url)
const read = (path) => readFileSync(new URL(path, web), "utf8")
const rows = {}
const icons = new Set(["Bluetooth", "PlusCircle"])
const join = (text) => text.join(" ").replace(/\s+/g, " ").trim()
function extract(name, family) {
  const code = read("examples/ui-sdk/" + name + ".tsx")
  const file = ts.createSourceFile(
    name + ".tsx",
    code,
    ts.ScriptTarget.Latest,
    true
  )
  const iconNames = {}
  for (const statement of file.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      !statement.moduleSpecifier.text.includes("phosphor")
    )
      continue
    for (const symbol of statement.importClause.namedBindings.elements) {
      const glyph = (symbol.propertyName ?? symbol.name).text.replace(
        /Icon$/,
        ""
      )
      iconNames[symbol.name.text] = glyph
    }
  }
  const elements = (n) =>
    (n.children ?? []).filter(
      (el) =>
        ts.isJsxElement(el) ||
        ts.isJsxSelfClosingElement(el) ||
        ts.isJsxFragment(el)
    )
  const opening = (n) => (ts.isJsxElement(n) ? n.openingElement : n)
  const tag = (n) => opening(n)?.tagName?.getText(file) ?? ""
  const type = (n) => tag(n).replace(/^(DropdownMenu|ContextMenu|Menubar)/, "")
  const descendants = (n) => [n, ...elements(n).flatMap(descendants)]
  const attr = (n, key) => {
    const a = opening(n).attributes?.properties.find(
      (p) => p.name?.text === key
    )
    return a
      ? a.initializer
        ? ts.isStringLiteral(a.initializer)
          ? a.initializer.text
          : a.initializer.expression?.getText(file)
        : true
      : undefined
  }
  const text = (n) =>
    join((n.children ?? []).filter(ts.isJsxText).map((c) => c.text))
      .replaceAll("&amp;", "&")
      .replaceAll("&apos;", "'")
  const state = {}
  for (const m of code.matchAll(
    /const \[(\w+), \w+\] = React\.useState\((true|false|"[^"]+"|\{[^}]*\})\)/g
  )) {
    const [, key, raw] = m
    if (raw.startsWith("{"))
      for (const prop of raw.matchAll(/(\w+): (true|false)/g))
        state[key + "." + prop[1]] = prop[2] === "true"
    else state[key] = JSON.parse(raw)
  }
  let divider = 0
  function parse(content) {
    const items = []
    let group
    function walk(nodes, radio) {
      for (const n of nodes) {
        const t = type(n)
        if (t === "Label") {
          group = text(n)
          continue
        }
        if (t === "Separator") {
          group = "#" + ++divider
          continue
        }
        if (t === "RadioGroup") {
          walk(elements(n), attr(n, "value"))
          continue
        }
        if (t === "Group" || ts.isJsxFragment(n)) {
          walk(elements(n), radio)
          continue
        }
        if (t === "Sub") {
          const d = descendants(n),
            trigger = d.find((e) => type(e) === "SubTrigger")
          const children = d.find((e) => type(e) === "SubContent")
          items.push({ ...row(trigger), children: parse(children) })
          continue
        }
        if (!["Item", "RadioItem", "CheckboxItem"].includes(t))
          throw new Error(name + " unexpected " + tag(n))
        const item = row(n)
        if (t === "RadioItem") {
          item.radio = radio
          item.checked = state[radio] === attr(n, "value")
        }
        if (t === "CheckboxItem") {
          const checked = attr(n, "checked") ?? attr(n, "defaultChecked")
          if (typeof checked === "string") item.binding = checked.split(" ")[0]
          item.checked = checked === true || state[item.binding] === true
        }
        items.push(item)
      }
    }
    function row(n) {
      const label = text(n)
      assert(label, name + " blank menu label")
      const glyph = elements(n)
        .map((el) => iconNames[tag(el)])
        .find(Boolean)
      if (glyph) icons.add(glyph)
      const shortcut = elements(n).find((el) => type(el) === "Shortcut")
      return {
        label,
        group,
        icon: glyph,
        shortcut: shortcut ? text(shortcut) : undefined,
        disabled: attr(n, "disabled") || undefined,
        destructive: attr(n, "variant") === "destructive" || undefined,
        inset: attr(n, "inset") || undefined,
      }
    }
    walk(elements(content))
    return items
  }
  const matches = []
  const rootTag =
    family === "menubar"
      ? "MenubarMenu"
      : family === "context-menu"
        ? "ContextMenu"
        : "DropdownMenu"
  function visit(n) {
    if (ts.isJsxElement(n) && tag(n) === rootTag) {
      matches.push(n)
      return
    }
    ts.forEachChild(n, visit)
  }
  visit(file)
  return matches.map((root) => {
    const trigger = elements(root).find((el) => type(el) === "Trigger"),
      content = elements(root).find((el) => type(el) === "Content")
    const width = /\bw-(\d+)/.exec(attr(content, "className") ?? "")?.[1]
    const label =
      family === "context-menu"
        ? text(elements(trigger)[0])
        : (attr(trigger, "aria-label") ?? text(trigger))
    assert(label, name + " blank trigger")
    return {
      label,
      side: attr(content, "side"),
      align: attr(content, "align"),
      width: width ? Number(width) * 4 : undefined,
      items: parse(content),
    }
  })
}
for (const family of ["dropdown-menu", "context-menu", "menubar"]) {
  const doc = read("content/docs/components/ui-sdk/" + family + ".mdx")
  for (const match of [
    ...doc.matchAll(/<ComponentPreview\b[^>]*?name="([^"]+)"/gs),
  ].slice(1)) {
    rows[match[1]] = extract(match[1], family)
  }
}
const search = searchFixtures(read, icons)
const shared = JSON.parse(readFileSync(new URL("glyphs.json", target), "utf8"))
const glyphs = {}
for (const icon of [...icons].sort()) {
  if (icon in shared) continue
  const defs = read(
    "node_modules/@phosphor-icons/react/dist/defs/" + icon + ".es.js"
  )
    .split('"regular"')[1]
    .split("\n  ]")[0]
  glyphs[icon] = [...defs.matchAll(/d: "([^"]+)"/g)].map((m) => m[1])
  assert(glyphs[icon].length, icon)
}
for (const [name, data] of [
  ["overlay-menus.json", rows],
  ["search-fixtures.json", search],
  ["overlay-glyphs.json", glyphs],
]) {
  syncJson(new URL(name, target), data)
}
console.log(
  "Verified " +
    Object.keys(rows).length +
    " native menu fixtures against the web articles."
)
