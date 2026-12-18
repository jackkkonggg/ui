import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"

export async function doctor(root) {
  const revisions = []
  for (const [i, side] of ["before", "after"].entries()) {
    const app = path.join(root, side, "apps/v4")
    const read = (file) => fs.readFileSync(path.join(app, file))
    const id = read(".next/BUILD_ID").toString().trim()
    const manifest = "/_next/static/" + id + "/_buildManifest.js"
    const res = await fetch("http://127.0.0.1:" + (4310 + i) + manifest)
    assert.equal(res.status, 200, side + " server unavailable")
    assert.deepEqual(
      Buffer.from(await res.arrayBuffer()),
      read(".next/" + manifest.slice(7))
    )
    const hashes = (dir, suffix) =>
      Object.fromEntries(
        fs
          .readdirSync(path.join(app, dir), { recursive: true })
          .filter((f) => f.endsWith(suffix))
          .map((f) => [
            f,
            createHash("sha256")
              .update(read(path.join(dir, f)))
              .digest("hex"),
          ])
      )
    revisions.push({
      id,
      sha: fs.readFileSync(path.join(root, side + ".sha"), "utf8").trim(),
      css: hashes(".next/static", ".css"),
      registry: hashes("public/r/vega", ".json"),
    })
  }
  const [a, b] = revisions
  assert.notEqual(a.id, b.id, "Identical build IDs")
  assert.notEqual(a.sha, b.sha, "Identical revisions. Use CONTROL=1 for A/A")
  const diff = (key) =>
    [...new Set([...Object.keys(a[key]), ...Object.keys(b[key])])].filter(
      (name) => a[key][name] !== b[key][name]
    )
  assert(Object.keys(a.css).length && Object.keys(a.registry).length)
  return { revisions, css: diff("css"), registry: diff("registry") }
}
if (import.meta.main)
  console.log(JSON.stringify(await doctor(process.argv[2]), null, 2))
