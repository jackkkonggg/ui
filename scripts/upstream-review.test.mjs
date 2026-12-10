import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const cli = fileURLToPath(new URL("./upstream-review.mjs", import.meta.url))
const recipe = "apps/v4/registry/styles/style-vega.css"
const retired = "apps/v4/registry/styles/style-luma.css"
const component = "apps/v4/registry/bases/ui-sdk/ui/select.tsx"

function repository(t) {
  const cwd = mkdtempSync(join(tmpdir(), "vega-upstream-test-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = {
    ...process.env,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "/dev/null",
  }
  const run = (command, args) =>
    spawnSync(command, args, { cwd, env, encoding: "utf8" })
  function git(...args) {
    const result = run("git", args)
    assert.equal(result.status, 0, result.stderr)
    return result.stdout.trim()
  }
  function write(path, contents) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true })
    writeFileSync(join(cwd, path), contents + "\n")
  }
  function commit(subject) {
    git("add", "-A")
    git("commit", "-qm", subject)
  }
  function state() {
    return {
      refs: git("show-ref", "--head"),
      status: git("--no-optional-locks", "status", "--porcelain=v1"),
      index: readFileSync(join(cwd, ".git/index")),
      objects: readdirSync(join(cwd, ".git/objects"), {
        recursive: true,
      }).sort(),
    }
  }
  git("init", "-qb", "fork")
  git("config", "user.name", "Vega Test")
  git("config", "user.email", "vega@example.invalid")
  for (const path of [recipe, retired, component]) write(path, "base")
  commit("base")
  git("branch", "upstream/main")
  return {
    git,
    write,
    commit,
    state,
    review: (...args) => run(process.execPath, [cli, ...args]),
  }
}

test("preflights committed tips and flags cleanly merged recipes for review", (t) => {
  const { git, write, commit, state, review } = repository(t)
  assert.match(review().stdout, /0 incoming commits/)
  git("switch", "upstream/main")
  write(recipe, "new upstream recipe")
  commit("upstream recipe")
  git("switch", "fork")
  write("uncommitted.txt", "work in progress")

  const before = state()
  const result = review()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /1 incoming commit/)
  assert.match(result.stdout, /uncommitted/i)
  assert.match(result.stdout, /vega-overrides\.css/)
  assert.deepEqual(state(), before)
})

test("reports retired styles and shared component conflicts without touching the checkout", (t) => {
  const { git, write, commit, state, review } = repository(t)
  git("rm", retired)
  write(component, "fork")
  commit("fork source")
  git("switch", "upstream/main")
  write(retired, "upstream")
  write(component, "upstream")
  commit("upstream source")
  write(recipe, "staged")
  git("add", recipe)
  write(recipe, "unstaged")

  const before = state()
  const result = review("upstream/main", "fork")
  assert.equal(result.status, 1, result.stderr)
  assert.ok(result.stdout.includes(component))
  assert.ok(result.stdout.includes(retired))
  assert.match(result.stdout, /retired style/i)
  assert.match(result.stdout, /CONFLICT \(modify\/delete\)/)
  assert.match(result.stdout, /2 conflicted paths/)
  assert.deepEqual(state(), before)
})

test("an invalid tip is a Git error distinct from a merge conflict", (t) => {
  const result = repository(t).review("--help-not-a-ref")
  assert.equal(result.status, 2)
  assert.match(result.stderr, /revision|commit/i)
})
