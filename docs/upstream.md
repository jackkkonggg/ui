# Merge shadcn/ui into Vega

Vega follows shadcn/ui through full merges. The second parent of each sync records the exact upstream commit we integrated. The next sync starts from that ancestry. A review of selected upstream backports, as Prism has also used, would need a separate record of the last commit reviewed.

## 1. Pin both tips and preview the merge

Run from the fork root with Node 24 and a Git version that supports `merge-tree --write-tree`. Check the remotes with `git remote -v`. `origin` should point to `jackkkonggg/ui`. On a new clone, add the upstream remote once with `git remote add upstream https://github.com/shadcn-ui/ui.git`.

```sh
git fetch origin refs/heads/main:refs/remotes/origin/main
git fetch upstream refs/heads/main:refs/remotes/upstream/main
fork_tip=$(git rev-parse refs/remotes/origin/main)
upstream_tip=$(git rev-parse refs/remotes/upstream/main)
base=$(git merge-base "$fork_tip" "$upstream_tip")
node scripts/upstream-review.mjs "$upstream_tip" "$fork_tip"
```

The preview reads the named commits, lists incoming commits by count and shows the conflicts Git predicts. Exit 0 means a clean merge or zero incoming commits, exit 1 means manual resolution, and exit 2 means the preview failed. With no arguments it compares `upstream/main` to `HEAD`. Uncommitted changes are excluded. To preview a candidate branch before publication, pass its commit as the second argument. If the upstream commit is already an ancestor, this sync is complete.

Inspect the incoming changes, including files Git can merge automatically.

```sh
git log --oneline "$base..$upstream_tip"
git diff --name-status "$base" "$upstream_tip"
git diff "$base" "$upstream_tip" -- apps/v4/registry/styles/style-vega.css
```

For example, upstream commit range `a3ba5d449..c666d3cf9` changed how `.cn-input-group` draws focus and invalid rings when a popover contains another input. Vega replaces this recipe. Locate the replacement with `git grep -n -F -e '.cn-input-group {' "$fork_tip" -- apps/v4/registry/styles/vega-overrides.css` and exercise a nested input before deciding how to carry the change over.

## 2. Merge in a clean worktree

```sh
sync_name="upstream-$(git rev-parse --short "$upstream_tip")"
git worktree add -b "sync/$sync_name" "../ui-$sync_name" "$fork_tip"
cd "../ui-$sync_name"
git merge --no-ff --no-commit "$upstream_tip"
git diff --name-only --diff-filter=U
```

If Git stops on conflicts, inspect the changed files on both sides. For a particular path, use `git diff "$base" "$upstream_tip" -- "$path"` for shadcn's change and `git diff "$base" "$fork_tip" -- "$path"` for Vega's. Use `git ls-files -u` to see the three index stages. Resolve and stage each reviewed path.

| Area | What to review |
| --- | --- |
| Shared components and docs | Keep upstream behavior fixes and API changes that fit Vega. Check them against ui-sdk slot names, keyboard behavior, Phosphor icons and Vega examples. Exercise changed interactions in the docs. |
| Style recipes | Keep upstream recipes in `apps/v4/registry/styles/style-vega.css`. Compare each changed upstream selector with `vega-overrides.css` beside it. Vega replaces the whole matching rule, so an upstream fix to that selector needs a deliberate port even after a clean merge. An empty override suppresses a rule. Preserve Vega's Onest and IBM Plex Mono typography and 4/6/8px corner scale. |
| Retired styles | Review upstream changes to the removed Luma, Lyra, Maia, Mira, Nova, Rhea and Sera styles for fixes that also apply to Vega. Use `git rm -- "$path"` for a reviewed modify/delete conflict when the style should stay retired. Review any newly introduced styles and icon dependencies individually. |
| Registry and generated files | Compare changes to the upstream builder with `apps/v4/scripts/build-vega-registry.mts`. Resolve the source registry and generators first. Rebuild the styled previews, installable JSON and registry indexes from those sources, then stage the reviewed outputs. Check new and deleted files with `git status --short`. |
| Apple catalog | The root `pnpm test` checks the native catalog and settings model against the web sources. If upstream changes the component MDX or example paths, adapt `apps/native-catalog/scripts/web-catalog.mjs`. Register native previews in `src/component-demos.tsx` under that app. After a web change, run `pnpm --filter @vega/native-catalog sync:catalog` to refresh references, review the generated diff and exercise the affected controls on the iPhone simulator and Mac. |
| Dependencies | Resolve each affected package manifest. If the lockfile conflicts, reconcile it with the repository's pinned pnpm using `pnpm install --lockfile-only`, inspect its diff and stage it. |

## 3. Verify and record the sync

```sh
pnpm install --frozen-lockfile
pnpm registry:build
node --test scripts/upstream-review.test.mjs
pnpm test
pnpm typecheck
pnpm build
git status --short
git diff --name-only --diff-filter=U
git diff --cached --check
```

Review and stage the generated changes before committing. The unresolved-path list must be empty. Open the docs for the components affected by the sync, exercise their changed states and check a generated installable item alongside its preview. Record the upstream range, manual resolutions, deferred changes and verification results in the sync PR.

```sh
git commit -m "Merge shadcn/ui $(git rev-parse --short "$upstream_tip") into Vega"
test "$(git rev-parse HEAD^1)" = "$fork_tip"
test "$(git rev-parse HEAD^2)" = "$upstream_tip"
```

Land the sync with a merge commit or a fast-forward so that `origin/main` retains the upstream parent. A squash or rebase would lose this bookkeeping.

## Recovery

Before committing, `git merge --abort` restores the clean sync worktree. After publication, `git revert -m 1 <sync-merge-sha>` reverts the sync relative to Vega's first parent. Upstream's commits remain ancestors. Reapply the corrected changes or revert the revert when ready.
