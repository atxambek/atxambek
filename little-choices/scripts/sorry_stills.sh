#!/usr/bin/env bash
# SORRY phase 1: style frames + contact sheet
set -e
cd "$(dirname "$0")/.."
mkdir -p out/sorry/style-frames
for pair in sorry-S05:315 sorry-A2split:160 sorry-NYE:150 sorry-S08:150 sorry-S13:160 sorry-S17:180; do
  id=${pair%%:*}; fr=${pair##*:}
  npx remotion still "$id" "out/sorry/style-frames/${id#sorry-}.png" --frame="$fr" --log=error
done
cd out/sorry/style-frames
ffmpeg -loglevel error -y -i S05.png -i A2split.png -i NYE.png -i S08.png -i S13.png -i S17.png \
  -filter_complex "[0][1][2][3][4][5]xstack=inputs=6:layout=0_0|w0_0|0_h0|w0_h0|0_h0+h0|w0_h0+h0,scale=1920:-1" ../contact_sheet.png
ls -la
