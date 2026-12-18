#!/bin/bash
set -eu
cd "${1:?build directory}"
pids=()
trap 'kill "${pids[@]}" 2>/dev/null || true' EXIT
for side in before after; do
  port=$((4310+${#pids[@]}))
  (cd "$side/apps/v4" && exec node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$port") >"$side.server.log" 2>&1 &
  pids+=($!)
done
wait
