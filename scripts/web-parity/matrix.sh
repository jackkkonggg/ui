#!/bin/bash
set -eu
cd "$(dirname "$0")"
out=${1:?absolute evidence directory}
export FILTER='^(carousel-(demo|size|orientation)|field-demo|button-demo|switch-demo|dialog-demo|select-demo|input-group-demo|tabs-demo)$'
failed=0
run_case(){
 local id=$1
 shift
 env "$@" node run.mjs "$out/$id" >"$out/$id.log" || failed=1
}
for width in 320 375 390 639 640 641 767 768 769 1023 1024 1025 1279 1280 1281 1440 1535 1536 1537 1920;do
 run_case "width-$width" WIDTH="$width"
done
for zoom in 0.8 1.25 1.5 2;do
 run_case "zoom-$zoom" ZOOM="$zoom"
done
run_case light THEME=light
run_case retina DPR=2
run_case rtl RTL=1
run_case contrast CONTRAST=1
run_case reduced REDUCE=1 MODE=flows
exit "$failed"
