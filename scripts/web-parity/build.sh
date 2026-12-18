#!/bin/bash
set -euo pipefail
root=${1:?provide a fresh absolute output directory}
mkdir -p "$root"
export NEXT_TELEMETRY_DISABLED=1
build_revision(){
  local dir="$root/$1"
  mkdir "$dir"
  git rev-parse "$2" > "$root/$1.sha"
  git archive "$2" | tar -x -C "$dir"
  cd "$dir"
  pnpm install --frozen-lockfile --prefer-offline
  pnpm build
}
(build_revision before "${2:-11bf1f7f1}") > "$root/before.log" 2>&1 &
pid=$!
(build_revision after "${3:-HEAD}") > "$root/after.log" 2>&1 || { wait "$pid"; exit 1; }
wait "$pid"
