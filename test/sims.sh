#!/bin/sh
# จำลองหลายคู่พร้อมกัน (4 โปรเซส)
cd "$(dirname "$0")/.."; for c in "4 5" "5 4" "9 0" "12 13"; do node test/sim.js $c ${1:-14} & done; wait
