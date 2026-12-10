import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const recipe = "apps/v4/registry/styles/style-vega.css"
const retired =
  /^apps\/v4\/registry\/styles\/style-(luma|lyra|maia|mira|nova|rhea|sera)\.css$/

function git(args, { statuses = [0], env = {} } = {}) {
  const result = spawnSync("git", ["--no-optional-locks", ...args], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, GIT_NO_LAZY_FETCH: "1", LC_ALL: "C", ...env },
  })
  if (result.error) throw result.error
  if (!statuses.includes(result.status)) {
    throw new Error(
      result.stderr.trim() || `git ${args[0]} failed (${result.status})`
    )
  }
  return result
}

function resolveCommit(ref) {
  return git([
    "rev-parse",
    "--verify",
    "--end-of-options",
    `${ref}^{commit}`,
  ]).stdout.trim()
}

function mergePreview(fork, upstream) {
  const objects = git([
    "rev-parse",
    "--path-format=absolute",
    "--git-path",
    "objects",
  ]).stdout.trimEnd()
  const temporary = mkdtempSync(join(tmpdir(), "vega-merge-objects-"))
  try {
    mkdirSync(join(temporary, "info"))
    writeFileSync(
      join(temporary, "info/alternates"),
      JSON.stringify(objects) + "\n"
    )
    return git(
      [
        "merge-tree",
        "--write-tree",
        "--name-only",
        "--messages",
        fork,
        upstream,
      ],
      {
        statuses: [0, 1],
        env: { GIT_OBJECT_DIRECTORY: temporary },
      }
    )
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}

function review([upstreamRef = "upstream/main", forkRef = "HEAD", ...extra]) {
  if (extra.length)
    throw new Error(
      "Usage: node scripts/upstream-review.mjs [upstream-ref [fork-ref]]"
    )
  const upstream = resolveCommit(upstreamRef)
  const fork = resolveCommit(forkRef)
  const base = git(["merge-base", fork, upstream]).stdout.trim()
  const count = Number(
    git(["rev-list", "--count", `${fork}..${upstream}`]).stdout
  )
  console.log(
    `Fork ${fork}\nUpstream ${upstream}\nMerge base ${base}\n${count} incoming commit${count === 1 ? "" : "s"}`
  )
  if (
    git(["status", "--porcelain=v1", "--untracked-files=normal", "-z"]).stdout
  ) {
    console.log(
      "The checkout has uncommitted changes. This preview uses only the two named commits."
    )
  }
  if (!count) return 0

  if (
    git(["diff", "--quiet", base, upstream, "--", `:(top,literal)${recipe}`], {
      statuses: [0, 1],
    }).status
  ) {
    console.log(
      `Upstream changed ${recipe}. Compare its changed selectors with vega-overrides.css even if Git merges them cleanly.`
    )
  }
  const result = mergePreview(fork, upstream)
  const [tree, ...lines] = result.stdout.split("\n")
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(tree)) {
    throw new Error(
      result.stderr.trim() || "git merge-tree did not produce a tree"
    )
  }
  if (!result.status) {
    console.log("Git predicts a clean merge.")
    return 0
  }

  const boundary = lines.indexOf("")
  const paths = lines.slice(0, boundary)
  console.log(`${paths.length} conflicted paths`)
  for (const path of paths) {
    console.log(
      `  ${path}${retired.test(path) ? " (retired style; review deletion)" : ""}`
    )
  }
  console.log(
    lines
      .slice(boundary + 1)
      .join("\n")
      .trimEnd()
  )
  return 1
}

try {
  process.exitCode = review(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
