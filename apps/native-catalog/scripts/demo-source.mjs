import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { format } from "prettier"
import ts from "typescript"

const factory = ts.factory
const printer = ts.createPrinter()
const modules = new Map()

function walk(node, callback) {
  callback(node)
  ts.forEachChild(node, (child) => walk(child, callback))
}

function namesIn(node) {
  const result = new Set()
  walk(node, (child) => {
    if (!ts.isIdentifier(child)) return
    if (
      child.parent &&
      (ts.isJsxAttribute(child.parent) ||
        ts.isPropertyAssignment(child.parent) ||
        ts.isPropertyAccessExpression(child.parent)) &&
      child.parent.name === child
    )
      return
    result.add(child.text)
  })
  return result
}

function readModule(path) {
  if (modules.has(path)) return modules.get(path)
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )
  const declarations = new Map()
  const imported = new Map()
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const bindings = node.importClause?.namedBindings
      if (bindings && ts.isNamedImports(bindings)) {
        for (const entry of bindings.elements) {
          imported.set(entry.name.text, {
            node,
            name: entry.propertyName?.text ?? entry.name.text,
          })
        }
      }
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations)
        declarations.set(decl.name.getText(), node)
    } else if (node.name) declarations.set(node.name.text, node)
  }
  const result = { source, declarations, imported }
  modules.set(path, result)
  return result
}

function relativeModule(path, moduleName) {
  if (!moduleName.startsWith(".")) return
  const base = resolve(dirname(path), moduleName)
  return [base + ".tsx", base + ".ts", base].find(existsSync)
}

function resolveFunction(path, name) {
  const { imported, declarations } = readModule(path)
  const binding = imported.get(name)
  if (binding) {
    const target = relativeModule(path, binding.node.moduleSpecifier.text)
    if (target) return resolveFunction(target, binding.name)
  }
  const node = declarations.get(name)
  if (node && ts.isFunctionDeclaration(node)) return { path, name, node }
}

export function previewEntries(directory) {
  const path = resolve(directory, "component-demos.tsx")
  const { source } = readModule(path)
  const entries = new Map()
  function add(slug, name, entry = path) {
    assert(!entries.has(slug), "Duplicate native preview for " + slug)
    const target = resolveFunction(entry, name)
    assert(target, "Missing native preview " + name)
    entries.set(slug, target)
  }
  for (const node of source.statements) {
    if (ts.isForOfStatement(node) && ts.isAsExpression(node.expression)) {
      for (const row of node.expression.expression.elements) {
        const [component, slugs] = row.elements
        for (const slug of slugs.text.split(" ")) add(slug, component.text)
      }
    }
    if (
      !ts.isExpressionStatement(node) ||
      !ts.isBinaryExpression(node.expression)
    )
      continue
    const { left, right } = node.expression
    if (left.expression?.getText() !== "componentDemos") continue
    const slug = ts.isPropertyAccessExpression(left)
      ? left.name.text
      : left.argumentExpression.text
    const component = ts.isArrowFunction(right) ? right.body.tagName : right
    add(slug, component.text)
  }
  add("select", "SelectDemo", resolve(directory, "pilot-pages.tsx"))
  return entries
}

// Shared preview functions route using literal slug comparisons and switch cases.
function specialize(node, slug) {
  if (
    !node.parameters?.some((param) =>
      /\b(slug|picker)\b/.test(param.name.getText())
    )
  )
    return node
  const props = { slug, picker: slug === "date-picker" }
  function condition(expr) {
    if (ts.isIdentifier(expr) && expr.text === "picker") return props.picker
    if (
      ts.isBinaryExpression(expr) &&
      expr.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
      ts.isIdentifier(expr.left) &&
      expr.left.text === "slug" &&
      ts.isStringLiteral(expr.right)
    )
      return props.slug === expr.right.text
  }
  const transformed = ts.transform(node.body, [
    (context) => {
      function visit(child) {
        if (ts.isBlock(child)) {
          const statements = []
          for (const original of child.statements) {
            const reduced = visit(original)
            const addition = Array.isArray(reduced)
              ? reduced
              : reduced
                ? [reduced]
                : []
            statements.push(...addition)
            if (addition.some(ts.isReturnStatement)) break
          }
          return factory.updateBlock(child, statements)
        }
        if (
          ts.isSwitchStatement(child) &&
          child.expression.getText() === "slug"
        ) {
          const clauses = child.caseBlock.clauses
          let index = clauses.findIndex(
            (c) => ts.isCaseClause(c) && c.expression.text === slug
          )
          if (index < 0) index = clauses.findIndex(ts.isDefaultClause)
          if (index < 0) return []
          while (
            !clauses[index].statements.length &&
            index < clauses.length - 1
          )
            index++
          return clauses[index].statements
            .filter((s) => !ts.isBreakStatement(s))
            .flatMap(visit)
        }
        if (ts.isIfStatement(child) || ts.isConditionalExpression(child)) {
          const branch = condition(
            ts.isIfStatement(child) ? child.expression : child.condition
          )
          if (branch !== undefined) {
            const selected = ts.isIfStatement(child)
              ? branch
                ? child.thenStatement
                : child.elseStatement
              : branch
                ? child.whenTrue
                : child.whenFalse
            return selected ? visit(selected) : undefined
          }
        }
        if (ts.isBinaryExpression(child)) {
          const value = condition(child)
          if (value !== undefined)
            return value ? factory.createTrue() : factory.createFalse()
        }
        if (ts.isReturnStatement(child) && !child.expression)
          return factory.createReturnStatement(
            factory.createIdentifier("undefined")
          )
        if (ts.isJsxAttribute(child) && child.name.getText() === "slug")
          return undefined
        if (ts.isIdentifier(child) && child.text === "slug")
          return factory.createStringLiteral(slug)
        if (ts.isIdentifier(child) && child.text === "picker")
          return props.picker ? factory.createTrue() : factory.createFalse()
        return ts.visitEachChild(child, visit, context)
      }
      return (root) => ts.visitNode(root, visit)
    },
  ])
  const body = transformed.transformed[0]
  const statements = []
  for (const statement of body.statements) {
    const branch = ts.isBlock(statement) ? statement.statements : [statement]
    statements.push(...branch)
    if (branch.some(ts.isReturnStatement)) break
  }
  // A shared dispatcher can initialize controls for several independent previews.
  const kept = []
  const used = new Set()
  for (const statement of statements.reverse()) {
    let remaining = statement
    if (ts.isVariableStatement(statement)) {
      const selected = [...statement.declarationList.declarations]
        .reverse()
        .filter((declaration) => {
          if (![...namesIn(declaration.name)].some((name) => used.has(name)))
            return false
          if (declaration.initializer)
            for (const name of namesIn(declaration.initializer)) used.add(name)
          return true
        })
        .reverse()
      if (!selected.length) continue
      remaining = factory.updateVariableStatement(
        statement,
        statement.modifiers,
        factory.updateVariableDeclarationList(
          statement.declarationList,
          selected
        )
      )
    }
    for (const name of namesIn(remaining)) used.add(name)
    kept.unshift(remaining)
  }
  const result = factory.updateFunctionDeclaration(
    node,
    node.modifiers,
    node.asteriskToken,
    node.name,
    node.typeParameters,
    [],
    node.type,
    factory.createBlock(kept, true)
  )
  transformed.dispose()
  return result
}

function forwarded(node) {
  const statements = node.body?.statements
  if (statements?.length !== 1 || !ts.isReturnStatement(statements[0])) return
  let expr = statements[0].expression
  while (expr && ts.isParenthesizedExpression(expr)) expr = expr.expression
  if (
    expr &&
    ts.isJsxSelfClosingElement(expr) &&
    ts.isIdentifier(expr.tagName) &&
    !expr.attributes.properties.length
  )
    return expr.tagName.text
}

export function relevantImport(node, names) {
  const clause = node.importClause
  if (!clause) return
  const bindings = clause.namedBindings
  const name =
    clause.name && names.has(clause.name.text) ? clause.name : undefined
  let used
  if (
    bindings &&
    ts.isNamespaceImport(bindings) &&
    names.has(bindings.name.text)
  )
    used = bindings
  if (bindings && ts.isNamedImports(bindings)) {
    const elements = bindings.elements.filter((e) => names.has(e.name.text))
    if (elements.length) used = factory.updateNamedImports(bindings, elements)
  }
  if (name || used)
    return factory.updateImportDeclaration(
      node,
      node.modifiers,
      factory.updateImportClause(clause, clause.isTypeOnly, name, used),
      node.moduleSpecifier,
      node.attributes
    )
}

export function importedDependency(path, statement) {
  const child = relativeModule(path, statement.moduleSpecifier.text)
  if (!child) return
  const bindings = statement.importClause.namedBindings
  if (bindings && ts.isNamedImports(bindings))
    return [
      child,
      bindings.elements.map((e) => e.propertyName?.text ?? e.name.text),
    ]
  if (child.endsWith(".json")) return [child, []]
}

export async function excerpt(path, names, slug, entry = false) {
  const { source, declarations } = readModule(path)
  const pending = [...names]
  const selected = new Map()
  const used = new Set()
  const initializers = new Map()
  for (const statement of source.statements) {
    if (!ts.isForOfStatement(statement) && !ts.isExpressionStatement(statement))
      continue
    walk(statement, (child) => {
      if (
        !ts.isBinaryExpression(child) ||
        child.operatorToken.kind !== ts.SyntaxKind.EqualsToken
      )
        return
      const target = child.left.expression
      if (target && ts.isIdentifier(target) && declarations.has(target.text)) {
        const writes = initializers.get(target.text) ?? new Set()
        writes.add(statement)
        initializers.set(target.text, writes)
      }
    })
  }
  const setup = new Set()
  while (pending.length) {
    const name = pending.pop()
    if (selected.has(name)) continue
    const original = declarations.get(name)
    assert(original, "Missing " + name + " in " + path)
    const node =
      slug && ts.isFunctionDeclaration(original)
        ? specialize(original, slug)
        : original
    selected.set(name, node)
    const names = namesIn(node)
    for (const statement of initializers.get(name) ?? []) {
      setup.add(statement)
      for (const id of namesIn(statement)) names.add(id)
    }
    for (const id of names) {
      used.add(id)
      if (declarations.has(id) && !selected.has(id)) pending.push(id)
    }
  }
  const statements = []
  const dependencies = []
  for (const original of source.statements) {
    if (setup.has(original)) {
      statements.push(original)
      continue
    }
    if (ts.isImportDeclaration(original)) {
      const statement = relevantImport(original, used)
      if (!statement) continue
      statements.push(statement)
      const dependency = importedDependency(path, statement)
      if (dependency) dependencies.push(dependency)
      continue
    }
    const name = ts.isVariableStatement(original)
      ? original.declarationList.declarations[0].name.getText()
      : original.name?.text
    const node = selected.get(name)
    if (node) {
      if (
        entry &&
        names[0] === name &&
        ts.isFunctionDeclaration(node) &&
        !node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ) {
        statements.push(
          factory.updateFunctionDeclaration(
            node,
            [factory.createModifier(ts.SyntaxKind.ExportKeyword)],
            node.asteriskToken,
            node.name,
            node.typeParameters,
            node.parameters,
            node.type,
            node.body
          )
        )
      } else statements.push(node)
    }
  }
  const imports = statements.filter(ts.isImportDeclaration)
  const definitions = statements.filter((node) => !ts.isImportDeclaration(node))
  const print = (node) =>
    printer.printNode(ts.EmitHint.Unspecified, node, source)
  const code = [imports.map(print).join("\n"), ...definitions.map(print)].join(
    "\n\n"
  )
  return {
    code: (
      await format(code, {
        parser: "typescript",
        semi: false,
        trailingComma: "es5",
      })
    ).trimEnd(),
    dependencies,
  }
}

export function previewTarget(initial, slug) {
  let target = initial
  const seen = new Set()
  while (true) {
    assert(!seen.has(target.node), "Circular preview dispatcher for " + slug)
    seen.add(target.node)
    const name = forwarded(specialize(target.node, slug))
    const next = name && resolveFunction(target.path, name)
    if (!next) return target
    target = next
  }
}
