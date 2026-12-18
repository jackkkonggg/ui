import fs from "node:fs"
import path from "node:path"
import { gunzipSync } from "node:zlib"

const [root, ...runs] = process.argv.slice(2)
if (!runs.length)
  throw Error("Pass an evidence directory and run names, with retries last")
const cases = new Map()
const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
const changes = (file) => {
  const load = (side) =>
    JSON.parse(
      gunzipSync(
        fs.readFileSync(path.join(root, file + "." + side + ".json.gz"))
      )
    )
  const a = load("before"),
    b = load("after")
  const fields = [
    "tag",
    "slot",
    "geometry",
    "focus-visible",
    "focus-within",
    "tabIndex",
    "value",
    "checked",
    "selectionStart",
    "selectionEnd",
    "attributes",
    "text",
    "styles",
    "pseudo",
  ]
  const diff = []
  const compare = (key, x, y) => {
    if (JSON.stringify(x) !== JSON.stringify(y))
      diff.push({ key, before: x, after: y })
  }
  for (const k of ["events", "motion", "scroll", "focus"])
    compare(k, a[k], b[k])
  compare("length", a.nodes.length, b.nodes.length)
  for (let i = 0; i < Math.min(a.nodes.length, b.nodes.length); i++) {
    const x = a.nodes[i],
      y = b.nodes[i]
    if (JSON.stringify(x) === JSON.stringify(y)) continue
    const id = i + "." + (x[1] || x[0]) + "."
    fields.forEach((key, j) => {
      if (key === "styles")
        a.properties.forEach((prop, k) => compare(id + prop, x[j][k], y[j][k]))
      else compare(id + key, x[j], y[j])
    })
  }
  return diff
}
for (const run of runs) {
  const { names, ...meta } = JSON.parse(read(run + "/manifest.json"))
  const results = read(run + "/results.jsonl")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line))
  if (
    names.length !== results.length ||
    names.some((n) => !results.some((r) => r.name === n))
  )
    throw Error("Incomplete run " + run)
  for (const r of results) {
    const key = JSON.stringify([meta, r.name])
    const previous = cases.get(key)
    const attempts = previous
      ? [...previous.attempts, { run: previous.run, failed: previous.failed }]
      : []
    cases.set(key, { run, attempts, ...r })
  }
}
const list = [...cases.values()]
let states = 0,
  exact = 0
for (const r of list)
  for (const row of r.rows) {
    states++
    const file = r.run + "/" + r.name.replaceAll("/", "_") + "." + row.state
    if (row.styles) row.changes = changes(file)
    if (!row.styles && !row.pixels && !row.missing) exact++
    else row.file = file
  }
const summary = {
  runs,
  cases: list.length,
  states,
  exact,
  unstable: list.filter((r) => !r.failed && r.attempts.some((a) => a.failed))
    .length,
  flagged: list.filter((r) => r.failed).length,
  withBlockedRequests: list.filter((r) => r.blocked.flat().length).length,
}
console.log(JSON.stringify({ summary, results: list }, null, 2))
if (summary.flagged || summary.unstable) process.exitCode = 1
