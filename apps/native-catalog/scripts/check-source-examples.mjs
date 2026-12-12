import assert from "node:assert/strict"
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import ts from "typescript"

export function checkSourceExamples(directory, components, files) {
  const sandbox = mkdtempSync(join(tmpdir(), "vega-native-source-"))
  const entries = []
  try {
    symlinkSync(
      resolve(directory, "../node_modules"),
      join(sandbox, "node_modules"),
      "dir"
    )
    for (const [slug, { files: documents, usage }] of Object.entries(
      components
    )) {
      const root = join(sandbox, slug)
      for (const key of documents) {
        const { path, code } = files[key]
        const file = join(root, path)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, code)
      }
      const example = join(root, "Usage.tsx")
      writeFileSync(example, usage.code)
      entries.push(join(root, files[documents[0]].path), example)
    }
    const program = ts.createProgram(entries, {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      resolveJsonModule: true,
      types: ["node", "react"],
      typeRoots: [
        resolve(directory, "../node_modules/@types"),
        resolve(directory, "../../../node_modules/@types"),
      ],
    })
    const diagnostics = ts.getPreEmitDiagnostics(program)
    assert(
      !diagnostics.length,
      ts.formatDiagnostics(diagnostics, {
        getCurrentDirectory: () => sandbox,
        getCanonicalFileName: (file) => file,
        getNewLine: () => "\n",
      })
    )
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
}
