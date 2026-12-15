import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { format } from "oxfmt"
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

function importedSymbol(path, binding) {
  const target = relativeModule(path, binding.node.moduleSpecifier.text)
  assert(
    target,
    `Missing local module ${binding.node.moduleSpecifier.text} in ${path}`
  )
  return { path: target, name: binding.name }
}

function registryObject(path, name) {
  const { source, declarations, imported } = readModule(path)
  const statement = declarations.get(name)
  const registry = statement?.declarationList.declarations.find(
    (item) => item.name.getText() === name
  )?.initializer
  assert(
    registry && ts.isObjectLiteralExpression(registry),
    `${path} must define ${name} as an object`
  )
  return { registry, source, declarations, imported }
}

export function exampleRegistries(path, name, found = new Map()) {
  const module = registryObject(path, name)
  for (const prop of module.registry.properties) {
    if (ts.isPropertyAssignment(prop)) {
      found.set(path, module)
      continue
    }
    assert(
      ts.isSpreadAssignment(prop) && ts.isIdentifier(prop.expression),
      `Unsupported registration in ${path}: ${prop.getText()}`
    )
    const binding = module.imported.get(prop.expression.text)
    assert(binding, "Unresolved registration " + prop.expression.text)
    const child = importedSymbol(path, binding)
    exampleRegistries(child.path, child.name, found)
  }
  return found
}

export function previewEntries(directory) {
  const path = resolve(directory, "component-demos.tsx")
  const { registry, imported } = registryObject(path, "componentDemos")
  const entries = new Map()
  for (const property of registry.properties) {
    assert(
      ts.isPropertyAssignment(property) &&
        ts.isIdentifier(property.initializer),
      `Expected a named preview in componentDemos: ${property.getText()}`
    )
    const slug = property.name.text
    const name = property.initializer.text
    assert(!entries.has(slug), "Duplicate native preview for " + slug)
    const binding = imported.get(name)
    const target = binding ? importedSymbol(path, binding) : { path, name }
    const declaration = readModule(target.path).declarations.get(target.name)
    assert(
      declaration && ts.isFunctionDeclaration(declaration),
      "Missing native preview " + name
    )
    entries.set(slug, target)
  }
  return entries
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

export async function excerpt(path, names, entry = false) {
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
    const node = declarations.get(name)
    assert(node, "Missing " + name + " in " + path)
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
  const formatted = await format("example.tsx", code, {
    printWidth: 80,
    semi: false,
    trailingComma: "es5",
  })
  assert.equal(
    formatted.errors.length,
    0,
    formatted.errors.map((error) => error.message).join("\n")
  )
  return { code: formatted.code.trimEnd(), dependencies }
}
