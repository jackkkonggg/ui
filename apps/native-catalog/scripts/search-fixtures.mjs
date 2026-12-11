import assert from "node:assert/strict"
import ts from "typescript"

// Capture only the label/choice/shortcut data. Native controls own their interaction.
export function searchFixtures(read, icons) {
  const file = (name) =>
    ts.createSourceFile(
      name + ".tsx",
      read("examples/ui-sdk/" + name + ".tsx"),
      ts.ScriptTarget.Latest,
      true
    )
  function nodes(n, test) {
    const result = []
    function visit(node) {
      if (test(node)) result.push(node)
      ts.forEachChild(node, visit)
    }
    visit(n)
    return result
  }
  const open = (n) => (ts.isJsxElement(n) ? n.openingElement : n)
  const of = (n, tag) =>
    nodes(
      n,
      (e) =>
        (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e)) &&
        open(e).tagName.getText() === tag
    )
  function attr(n, name) {
    const a =
      n && open(n).attributes.properties.find((p) => p.name?.text === name)
    return a
      ? (a.initializer?.text ?? a.initializer?.expression?.getText() ?? true)
      : undefined
  }
  const text = (n) =>
    n &&
    nodes(n, ts.isJsxText)
      .map((t) => t.text.trim())
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .replaceAll("&amp;", "&")
      .replaceAll("&apos;", "'")
  const declared = (name, key) => {
    const init = nodes(file(name), ts.isVariableDeclaration).find(
      (d) => d.name.getText() === key
    ).initializer
    function literal(x) {
      if (ts.isAsExpression(x)) return literal(x.expression)
      if (ts.isArrayLiteralExpression(x)) return x.elements.map(literal)
      if (ts.isObjectLiteralExpression(x))
        return Object.fromEntries(
          x.properties.map((p) => [p.name.getText(), literal(p.initializer)])
        )
      if (ts.isStringLiteral(x)) return x.text
      if (x.kind === ts.SyntaxKind.TrueKeyword) return true
      if (x.kind === ts.SyntaxKind.FalseKeyword) return false
      throw new Error(x.getText())
    }
    return literal(init)
  }
  const queries = {
    frameworks: declared("combobox-basic", "frameworks"),
    countries: declared("combobox-custom", "countries"),
    zones: declared("combobox-groups", "timezones"),
  }
  const commands = {},
    questions = {}
  for (const family of ["command", "questionnaire"]) {
    const article = read("content/docs/components/ui-sdk/" + family + ".mdx")
    for (const m of [
      ...article.matchAll(/<ComponentPreview\b[^>]*?name="([^"]+)"/gs),
    ].slice(family === "questionnaire" ? 0 : 1)) {
      const name = m[1],
        source = file(name),
        kind = name.slice(family.length + 1)
      if (family === "command") {
        const aliases = Object.fromEntries(
          nodes(source, ts.isImportSpecifier).map((p) => [
            p.name.text,
            (p.propertyName ?? p.name).text.replace(/Icon$/, ""),
          ])
        )
        commands[kind] = of(source, "CommandGroup").flatMap((group) =>
          of(group, "CommandItem").map((item) => {
            const glyph = item.children.find(
              (n) =>
                ts.isJsxSelfClosingElement(n) &&
                n.tagName.getText().endsWith("Icon")
            )
            const icon = glyph ? aliases[glyph.tagName.getText()] : undefined
            if (icon) icons.add(icon)
            return {
              group: attr(group, "heading"),
              label: text(of(item, "span")[0]) ?? text(item),
              icon,
              shortcut: text(of(item, "CommandShortcut")[0]),
            }
          })
        )
      } else {
        const root = of(source, "Questionnaire")[0],
          items = of(root, "QuestionnaireItem")
        const toast = source.text.match(/\btoast\("([^"]+)",\s*\{/)
        assert(toast, kind)
        questions[kind] = {
          initial: attr(root, "defaultItem") ?? attr(items[0], "name"),
          shortcuts: attr(root, "shortcuts"),
          progress:
            of(root, "QuestionnaireProgress").length > 0 ||
            kind === "validation",
          submit: text(of(root, "QuestionnaireSubmit")[0]),
          toast: toast[1],
          items:
            kind === "demo"
              ? declared(name, "questionnaireItems")
              : items.map((item) => {
                  const input = of(item, "QuestionnaireInput")[0]
                  return {
                    name: attr(item, "name"),
                    title: text(of(item, "QuestionnaireTitle")[0]),
                    description: text(of(item, "QuestionnaireDescription")[0]),
                    required: !!attr(item, "required"),
                    multiple: !!attr(item, "multiple"),
                    choices: of(item, "QuestionnaireChoice").map((choice) => ({
                      value: attr(choice, "value"),
                      label: text(choice),
                      checked: attr(choice, "defaultChecked"),
                    })),
                    input: input
                      ? {
                          label: attr(input, "aria-label"),
                          placeholder: attr(input, "placeholder"),
                          initial: attr(input, "defaultValue"),
                        }
                      : undefined,
                  }
                }),
        }
      }
    }
  }
  return { queries, commands, questions }
}
